"""
Bulk AI description generator for e-commerce products.

Each platform has its own content requirements:
  - Shopify   : SEO-rich HTML description, meta title/desc, comma-separated tags
  - Prom.ua   : Ukrainian language, structured attributes, short bullet points
  - Rozetka   : Detailed HTML with <ul> benefits, strict title length (≤70 chars)
"""
import json
import logging
import re

import anthropic

from config import settings

logger = logging.getLogger(__name__)

client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
MODEL = "claude-sonnet-4-6"

_PLATFORM_PROMPTS: dict[str, str] = {
    "shopify": (
        "You are an expert Shopify copywriter. Write an SEO-optimised product listing in English.\n"
        "Rules:\n"
        "- title: compelling, keyword-rich, ≤80 chars\n"
        "- description: 150-300 words, HTML paragraphs (<p>), highlight benefits\n"
        "- seo_title: ≤60 chars, primary keyword first\n"
        "- seo_description: 140-160 chars, include CTA\n"
        "- tags: 5-8 comma-separated lowercase keywords\n"
    ),
    "prom_ua": (
        "Ти експерт з копірайтингу для маркетплейсу Prom.ua. Пиши українською мовою.\n"
        "Правила:\n"
        "- title: чіткий, ключові слова на початку, ≤80 символів\n"
        "- description: 100-250 слів, маркований список переваг (<ul><li>), потім короткий абзац\n"
        "- seo_title: ≤60 символів\n"
        "- seo_description: 140-160 символів\n"
        "- tags: 5-8 ключових слів через кому\n"
    ),
    "rozetka": (
        "Ти експерт з контенту для Rozetka.ua. Пиши українською або російською (на вибір).\n"
        "Правила:\n"
        "- title: ≤70 символів, назва + ключова характеристика\n"
        "- description: 200-400 слів, HTML з <p> та <ul> для переваг, технічні деталі\n"
        "- seo_title: ≤60 символів\n"
        "- seo_description: 150-160 символів\n"
        "- tags: 6-10 ключових слів через кому\n"
    ),
}

_JSON_SCHEMA = """{
  "title": "string",
  "description": "string (may contain HTML)",
  "seo_title": "string",
  "seo_description": "string",
  "tags": "string (comma-separated)"
}"""

_PLACEHOLDER_RE = re.compile(r"\[.*?\]|TODO|PLACEHOLDER|YOUR_|INSERT_", re.IGNORECASE)


def _qc(data: dict) -> bool:
    """Return True if generated data passes basic quality checks."""
    for key in ("title", "description", "seo_title", "seo_description"):
        value = data.get(key, "")
        if not value or len(value.split()) < 3:
            return False
        if _PLACEHOLDER_RE.search(value):
            return False
    return True


async def generate_product_description(
    name: str,
    attributes: str,
    platform: str,
) -> dict:
    """
    Generate product content for a single item.

    Returns dict with keys: title, description, seo_title, seo_description, tags.
    Raises ValueError after 3 failed QC attempts.
    """
    system_prompt = _PLATFORM_PROMPTS.get(platform, _PLATFORM_PROMPTS["shopify"])
    user_prompt = (
        f"Product name: {name}\n"
        f"Attributes / specifications:\n{attributes or 'N/A'}\n\n"
        f"Return ONLY valid JSON matching this schema (no markdown, no extra keys):\n{_JSON_SCHEMA}"
    )

    for attempt in range(1, 4):
        message = await client.messages.create(
            model=MODEL,
            max_tokens=1024,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )
        raw = message.content[0].text.strip()
        # Strip code fences if model wrapped output
        cleaned = re.sub(r"```[a-z]*\n?", "", raw).strip()

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            logger.warning("JSON parse error attempt %d: %s", attempt, exc)
            user_prompt += "\n\nPrevious response was not valid JSON. Fix it."
            continue

        if _qc(data):
            return data

        logger.warning("QC failed attempt %d for product '%s'", attempt, name)
        user_prompt += "\n\nPrevious response failed quality check. Improve content."

    raise ValueError(f"Failed to generate valid content for '{name}' after 3 attempts")


async def bulk_generate(
    items: list[tuple[int, str, str]],  # (item_id, name, attributes)
    platform: str,
    on_progress: "Callable[[int, dict | None, str | None], None] | None" = None,
) -> list[dict]:
    """
    Generate descriptions for a batch of products.

    Calls on_progress(item_id, result_or_None, error_or_None) after each item.
    Returns list of result dicts (same order, None on failure).
    """
    results = []
    for item_id, name, attributes in items:
        try:
            result = await generate_product_description(name, attributes, platform)
            results.append({"item_id": item_id, "data": result, "error": None})
            if on_progress:
                on_progress(item_id, result, None)
        except Exception as exc:
            error_msg = str(exc)
            logger.error("Generation failed for item %d ('%s'): %s", item_id, name, error_msg)
            results.append({"item_id": item_id, "data": None, "error": error_msg})
            if on_progress:
                on_progress(item_id, None, error_msg)
    return results
