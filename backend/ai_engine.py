import json
import logging
import re

import anthropic

from config import settings

logger = logging.getLogger(__name__)

client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

MODEL = "claude-sonnet-4-6"

_QC_PLACEHOLDERS = re.compile(
    r"\[.*?\]|<.*?>|TODO|PLACEHOLDER|YOUR_|INSERT_|EXAMPLE|LOREM IPSUM",
    re.IGNORECASE,
)
_MIN_WORDS = 10


def _qc_check(text: str) -> tuple[bool, str]:
    """Return (ok, reason). ok=True means text passes QC."""
    if _QC_PLACEHOLDERS.search(text):
        return False, "placeholder detected"
    words = text.split()
    if len(words) < _MIN_WORDS:
        return False, f"too short ({len(words)} words)"
    return True, ""


async def generate_content_plan(project_name: str, niche: str, tone: str) -> str:
    """Generate a 7-day content plan. Returns raw JSON string."""
    prompt = (
        f"You are a social media strategist. Create a 7-day content plan for a project called "
        f'"{project_name}" in the niche: {niche}. Tone: {tone}.\n\n'
        "Return ONLY a valid JSON array with 7 objects, one per day:\n"
        '[{"day": 1, "date_offset": 0, "topic": "...", "format": "...", "keywords": [...]}]\n'
        "No markdown, no explanation — pure JSON only."
    )

    message = await client.messages.create(
        model=MODEL,
        max_tokens=2048,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text


async def generate_post(
    topic: str,
    platform: str,
    tone: str,
    niche: str,
    keywords: list[str],
) -> str:
    """Generate a single post with QC retry (up to 3 attempts)."""
    platform_hints = {
        "telegram": "Use emojis sparingly. Max 4096 chars. No hashtag spam.",
        "instagram": "Engaging caption. 3-5 relevant hashtags at the end.",
        # LinkedIn and X have dedicated generators below; these are fallback hints
        "twitter": "Max 280 chars. Punchy and direct. 1-2 hashtags.",
        "linkedin": "Professional tone, ≤1300 chars. No hashtags inside body text. End with a clear CTA.",
    }
    hint = platform_hints.get(platform.lower(), "Clear and engaging.")

    prompt = (
        f"Write a {platform} post about: {topic}\n"
        f"Niche: {niche} | Tone: {tone}\n"
        f"Keywords to weave in naturally: {', '.join(keywords)}\n"
        f"Platform rules: {hint}\n\n"
        "Return ONLY the post text. No quotes, no labels."
    )

    for attempt in range(1, 4):
        message = await client.messages.create(
            model=MODEL,
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        )
        text = message.content[0].text.strip()
        ok, reason = _qc_check(text)
        if ok:
            return text
        logger.warning("QC failed attempt %d/%d: %s", attempt, 3, reason)
        prompt += f"\n\nPrevious attempt failed QC ({reason}). Try again, better."

    raise ValueError("Post generation failed QC after 3 attempts")


async def generate_linkedin_post(
    topic: str,
    niche: str,
    keywords: list[str],
) -> str:
    """
    Generate a professional LinkedIn post.

    Rules enforced via prompt:
    - ≤ 1300 characters (LinkedIn algorithm sweet spot)
    - No hashtags embedded in body text (LinkedIn penalises hashtag stuffing)
    - Hook in first line to expand "see more"
    - Ends with a single clear CTA or thought-provoking question
    """
    kw_str = ", ".join(keywords) if keywords else "N/A"
    prompt = (
        "You are a B2B LinkedIn copywriter. Write a professional LinkedIn post.\n\n"
        f"Topic: {topic}\n"
        f"Industry/Niche: {niche}\n"
        f"Keywords to weave naturally: {kw_str}\n\n"
        "Strict rules:\n"
        "- Start with a single punchy hook line (no 'I' at the very start)\n"
        "- Body: 3-5 short paragraphs with line breaks between them\n"
        "- Maximum 1300 characters total\n"
        "- NO hashtags anywhere in the text\n"
        "- End with ONE clear call-to-action or open question\n"
        "- Professional but human tone — no corporate jargon\n\n"
        "Return ONLY the post text. No quotes, no labels, no markdown."
    )

    for attempt in range(1, 4):
        message = await client.messages.create(
            model=MODEL,
            max_tokens=600,
            messages=[{"role": "user", "content": prompt}],
        )
        text = message.content[0].text.strip()
        if len(text) > 1300:
            logger.warning("LinkedIn post over 1300 chars (%d), retrying", len(text))
            prompt += "\n\nPrevious response exceeded 1300 characters. Be more concise."
            continue
        ok, reason = _qc_check(text)
        if ok:
            return text
        logger.warning("LinkedIn QC failed attempt %d: %s", attempt, reason)
        prompt += f"\n\nPrevious attempt failed QC ({reason}). Try again."

    raise ValueError("LinkedIn post generation failed QC after 3 attempts")


async def generate_x_post(
    topic: str,
    niche: str,
    keywords: list[str],
    as_thread: bool = False,
) -> str | list[str]:
    """
    Generate content for X (Twitter).

    Single tweet: returns str ≤ 280 chars.
    Thread (as_thread=True): returns list[str] of 3-7 tweets, each ≤ 280 chars.
    """
    kw_str = ", ".join(keywords) if keywords else "N/A"

    if not as_thread:
        prompt = (
            "You are a sharp X (Twitter) copywriter. Write ONE tweet.\n\n"
            f"Topic: {topic}\n"
            f"Niche: {niche}\n"
            f"Keywords: {kw_str}\n\n"
            "Rules:\n"
            "- Exactly ≤ 280 characters (count carefully)\n"
            "- Punchy, direct, no fluff\n"
            "- 0-2 relevant hashtags at the end only\n"
            "- Hook in the first 5 words\n\n"
            "Return ONLY the tweet text. No quotes, no labels."
        )
        for attempt in range(1, 4):
            message = await client.messages.create(
                model=MODEL,
                max_tokens=128,
                messages=[{"role": "user", "content": prompt}],
            )
            text = message.content[0].text.strip()
            if len(text) <= 280:
                return text
            logger.warning("X tweet over 280 chars (%d), attempt %d", len(text), attempt)
            prompt += f"\n\nThat was {len(text)} chars — must be ≤ 280. Shorten it."
        raise ValueError("X tweet generation failed: could not stay under 280 chars")

    # Thread mode
    prompt = (
        "You are a sharp X (Twitter) copywriter. Write a thread of 5 tweets.\n\n"
        f"Topic: {topic}\n"
        f"Niche: {niche}\n"
        f"Keywords: {kw_str}\n\n"
        "Rules:\n"
        "- Exactly 5 tweets\n"
        "- Each tweet ≤ 280 characters\n"
        "- Tweet 1: hook — make people want to read on\n"
        "- Tweets 2-4: one key insight per tweet\n"
        "- Tweet 5: CTA or takeaway\n"
        "- 0-2 hashtags only on the last tweet\n"
        "- Number them: '1/ text', '2/ text', etc.\n\n"
        "Return ONLY the 5 numbered tweets, each on its own line. No extra text."
    )

    for attempt in range(1, 4):
        message = await client.messages.create(
            model=MODEL,
            max_tokens=512,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = message.content[0].text.strip()
        # Parse "N/ text" lines
        tweets = [
            re.sub(r"^\d+/\s*", "", line.strip())
            for line in raw.splitlines()
            if re.match(r"^\d+/", line.strip())
        ]
        if len(tweets) < 3:
            # Fallback: split by blank lines
            tweets = [b.strip() for b in re.split(r"\n\s*\n", raw) if b.strip()]

        over = [t for t in tweets if len(t) > 280]
        if not over and len(tweets) >= 3:
            return tweets[:7]  # max 7

        logger.warning("X thread attempt %d: %d tweets, %d over limit", attempt, len(tweets), len(over))
        prompt += f"\n\nAttempt failed: {len(over)} tweet(s) exceeded 280 chars. Fix them."

    raise ValueError("X thread generation failed QC after 3 attempts")


async def generate_linkedin_article(
    topic: str,
    niche: str,
    audience: str = "B2B professionals",
) -> dict:
    """
    Generate a Thought Leadership article for LinkedIn.

    Returns dict with keys:
      title       — headline (≤ 100 chars)
      sections    — list of 5 dicts: {"heading": str, "body": str}
      conclusion  — closing paragraph with CTA
      full_text   — concatenated article for publishing
    """
    prompt = (
        "You are a B2B Thought Leadership writer. Write a full LinkedIn article.\n\n"
        f"Topic: {topic}\n"
        f"Industry/Niche: {niche}\n"
        f"Target audience: {audience}\n\n"
        "Structure (return ONLY valid JSON, no markdown fences):\n"
        "{\n"
        '  "title": "Compelling headline ≤ 100 chars",\n'
        '  "sections": [\n'
        '    {"heading": "Section 1 heading", "body": "200-300 word body"},\n'
        '    {"heading": "Section 2 heading", "body": "200-300 word body"},\n'
        '    {"heading": "Section 3 heading", "body": "200-300 word body"},\n'
        '    {"heading": "Section 4 heading", "body": "200-300 word body"},\n'
        '    {"heading": "Section 5 heading", "body": "200-300 word body"}\n'
        '  ],\n'
        '  "conclusion": "Closing paragraph with clear CTA, 80-120 words"\n'
        "}\n\n"
        "Rules:\n"
        "- Professional but approachable tone\n"
        "- Data-backed claims where possible (cite trends, not fabricated stats)\n"
        "- No hashtags\n"
        "- Each section addresses a distinct angle of the topic\n"
    )

    for attempt in range(1, 4):
        message = await client.messages.create(
            model=MODEL,
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = message.content[0].text.strip()
        cleaned = re.sub(r"```[a-z]*\n?", "", raw).strip()

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            logger.warning("Article JSON parse error attempt %d: %s", attempt, exc)
            prompt += "\n\nPrevious response was not valid JSON. Return ONLY the JSON object."
            continue

        required = {"title", "sections", "conclusion"}
        if not required.issubset(data.keys()):
            logger.warning("Article missing keys attempt %d", attempt)
            prompt += f"\n\nMissing keys: {required - data.keys()}. Include all of them."
            continue

        if len(data.get("sections", [])) < 5:
            logger.warning("Article has fewer than 5 sections, retrying")
            prompt += "\n\nNeed exactly 5 sections. Add the missing ones."
            continue

        # Build full_text for direct publishing
        parts = [data["title"], ""]
        for sec in data["sections"]:
            parts.append(f"## {sec['heading']}\n\n{sec['body']}")
        parts.append(f"\n---\n\n{data['conclusion']}")
        data["full_text"] = "\n\n".join(parts)
        return data

    raise ValueError("LinkedIn article generation failed after 3 attempts")


async def parse_plan_to_items(raw_plan: str) -> list[dict]:
    """Parse raw JSON plan to list of dicts. Falls back to empty list on error."""
    try:
        # Strip markdown code fences if model wrapped output
        cleaned = re.sub(r"```[a-z]*\n?", "", raw_plan).strip()
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        logger.error("Failed to parse content plan JSON: %s", exc)
        return []
