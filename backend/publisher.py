import base64
import hashlib
import hmac
import logging
import time
import urllib.parse
import uuid

import httpx

from config import settings

logger = logging.getLogger(__name__)

TELEGRAM_API = "https://api.telegram.org/bot{token}/{method}"
GRAPH_API = "https://graph.facebook.com/v19.0"


# ── Telegram ──────────────────────────────────────────────────────────────────

async def send_telegram_message(
    chat_id: str,
    text: str,
    bot_token: str | None = None,
    photo_url: str | None = None,
) -> dict:
    """Send a message or photo to a Telegram chat."""
    token = bot_token or settings.telegram_bot_token
    if not token:
        raise ValueError("No Telegram bot token configured")

    async with httpx.AsyncClient(timeout=30) as http:
        if photo_url:
            url = TELEGRAM_API.format(token=token, method="sendPhoto")
            payload = {"chat_id": chat_id, "photo": photo_url, "caption": text}
        else:
            url = TELEGRAM_API.format(token=token, method="sendMessage")
            payload = {"chat_id": chat_id, "text": text, "parse_mode": "HTML"}

        response = await http.post(url, json=payload)
        response.raise_for_status()
        return response.json()


async def send_approval_request(
    chat_id: str,
    post_id: int,
    post_text: str,
    bot_token: str | None = None,
) -> str:
    """Send post preview with inline approve/rewrite/reject buttons. Returns message_id."""
    token = bot_token or settings.telegram_bot_token
    if not token:
        raise ValueError("No Telegram bot token configured")

    keyboard = {
        "inline_keyboard": [
            [
                {"text": "✅ Опубликовать", "callback_data": f"approve:{post_id}"},
                {"text": "✏️ Переписать", "callback_data": f"rewrite:{post_id}"},
                {"text": "❌ Отклонить", "callback_data": f"reject:{post_id}"},
            ]
        ]
    }

    preview = f"<b>📋 Превью поста #{post_id}</b>\n\n{post_text}"

    async with httpx.AsyncClient(timeout=30) as http:
        url = TELEGRAM_API.format(token=token, method="sendMessage")
        response = await http.post(
            url,
            json={
                "chat_id": chat_id,
                "text": preview,
                "parse_mode": "HTML",
                "reply_markup": keyboard,
            },
        )
        response.raise_for_status()
        data = response.json()
        return str(data["result"]["message_id"])


# ── WordPress ─────────────────────────────────────────────────────────────────

class WordPressPublisher:
    """Publish posts to a WordPress site via WP REST API v2."""

    def __init__(
        self,
        wp_url: str | None = None,
        username: str | None = None,
        app_password: str | None = None,
    ) -> None:
        self.base_url = (wp_url or settings.wp_url).rstrip("/")
        username = username or settings.wp_username
        app_password = app_password or settings.wp_app_password

        if not self.base_url or not username or not app_password:
            raise ValueError("WordPress credentials not configured (WP_URL, WP_USERNAME, WP_APP_PASSWORD)")

        token = base64.b64encode(f"{username}:{app_password}".encode()).decode()
        self._headers = {
            "Authorization": f"Basic {token}",
            "Content-Type": "application/json",
        }

    async def upload_media(self, image_url: str, filename: str = "cover.jpg") -> int:
        """Download image from URL and upload it to WP media library. Returns media ID."""
        async with httpx.AsyncClient(timeout=60) as http:
            img_response = await http.get(image_url)
            img_response.raise_for_status()
            image_bytes = img_response.content

            media_url = f"{self.base_url}/wp-json/wp/v2/media"
            upload_headers = {
                **self._headers,
                "Content-Type": "image/jpeg",
                "Content-Disposition": f'attachment; filename="{filename}"',
            }
            del upload_headers["Content-Type"]  # let httpx set from content

            response = await http.post(
                media_url,
                content=image_bytes,
                headers={
                    "Authorization": self._headers["Authorization"],
                    "Content-Disposition": f'attachment; filename="{filename}"',
                    "Content-Type": "image/jpeg",
                },
            )
            response.raise_for_status()
            return response.json()["id"]

    async def publish(
        self,
        title: str,
        content: str,
        excerpt: str = "",
        slug: str = "",
        seo_meta: dict | None = None,
        image_url: str | None = None,
        status: str = "publish",
    ) -> dict:
        """
        Create a WordPress post.

        seo_meta keys (Yoast / RankMath compatible):
            _yoast_wpseo_title, _yoast_wpseo_metadesc
            rank_math_title, rank_math_description
        """
        featured_media_id: int | None = None
        if image_url:
            try:
                featured_media_id = await self.upload_media(image_url)
            except Exception as exc:
                logger.warning("WP media upload failed, publishing without image: %s", exc)

        payload: dict = {
            "title": title,
            "content": content,
            "excerpt": excerpt,
            "status": status,
        }
        if slug:
            payload["slug"] = slug
        if featured_media_id:
            payload["featured_media"] = featured_media_id
        if seo_meta:
            payload["meta"] = seo_meta

        async with httpx.AsyncClient(timeout=30) as http:
            response = await http.post(
                f"{self.base_url}/wp-json/wp/v2/posts",
                json=payload,
                headers=self._headers,
            )
            response.raise_for_status()
            data = response.json()
            logger.info("WP post published: id=%s url=%s", data.get("id"), data.get("link"))
            return data


# ── Instagram ─────────────────────────────────────────────────────────────────

class InstagramPublisher:
    """
    Publish photo + caption to Instagram via Meta Graph API.

    Two-step flow:
      1. POST /{ig_account_id}/media  → creation_id
      2. POST /{ig_account_id}/media_publish  → media_id
    """

    def __init__(
        self,
        access_token: str | None = None,
        ig_account_id: str | None = None,
    ) -> None:
        self.token = access_token or settings.meta_access_token
        self.account_id = ig_account_id or settings.meta_ig_account_id

        if not self.token or not self.account_id:
            raise ValueError(
                "Instagram credentials not configured (META_ACCESS_TOKEN, META_IG_ACCOUNT_ID)"
            )

    async def publish(self, image_url: str, caption: str) -> dict:
        """
        Publish a photo post to Instagram.

        image_url must be a publicly accessible HTTPS URL.
        Returns the Graph API response with media_id.
        """
        async with httpx.AsyncClient(timeout=60) as http:
            # Step 1 — create media container
            container_resp = await http.post(
                f"{GRAPH_API}/{self.account_id}/media",
                params={
                    "image_url": image_url,
                    "caption": caption,
                    "access_token": self.token,
                },
            )
            container_resp.raise_for_status()
            creation_id = container_resp.json()["id"]
            logger.info("IG container created: %s", creation_id)

            # Step 2 — publish container
            publish_resp = await http.post(
                f"{GRAPH_API}/{self.account_id}/media_publish",
                params={
                    "creation_id": creation_id,
                    "access_token": self.token,
                },
            )
            publish_resp.raise_for_status()
            data = publish_resp.json()
            logger.info("IG post published: media_id=%s", data.get("id"))
            return data

    async def publish_carousel(self, image_urls: list[str], caption: str) -> dict:
        """Publish a carousel (multi-image) post to Instagram."""
        if not image_urls:
            raise ValueError("At least one image URL required for carousel")

        async with httpx.AsyncClient(timeout=60) as http:
            # Step 1 — create child containers for each image
            child_ids: list[str] = []
            for url in image_urls:
                resp = await http.post(
                    f"{GRAPH_API}/{self.account_id}/media",
                    params={
                        "image_url": url,
                        "is_carousel_item": "true",
                        "access_token": self.token,
                    },
                )
                resp.raise_for_status()
                child_ids.append(resp.json()["id"])

            # Step 2 — create carousel container
            carousel_resp = await http.post(
                f"{GRAPH_API}/{self.account_id}/media",
                params={
                    "media_type": "CAROUSEL",
                    "children": ",".join(child_ids),
                    "caption": caption,
                    "access_token": self.token,
                },
            )
            carousel_resp.raise_for_status()
            creation_id = carousel_resp.json()["id"]

            # Step 3 — publish
            publish_resp = await http.post(
                f"{GRAPH_API}/{self.account_id}/media_publish",
                params={
                    "creation_id": creation_id,
                    "access_token": self.token,
                },
            )
            publish_resp.raise_for_status()
            data = publish_resp.json()
            logger.info("IG carousel published: media_id=%s", data.get("id"))
            return data


# ── LinkedIn ──────────────────────────────────────────────────────────────────

LINKEDIN_API = "https://api.linkedin.com/v2"


class LinkedInPublisher:
    """
    Publish posts and articles to LinkedIn via API v2.

    Auth: Bearer token (LINKEDIN_ACCESS_TOKEN).
    Requires scopes: w_member_social, r_liteprofile.
    """

    def __init__(self, access_token: str | None = None) -> None:
        self.token = access_token or settings.linkedin_access_token
        if not self.token:
            raise ValueError("LinkedIn credentials not configured (LINKEDIN_ACCESS_TOKEN)")
        self._headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "X-Restli-Protocol-Version": "2.0.0",
        }

    async def _get_person_urn(self) -> str:
        """Fetch the authenticated member's URN (urn:li:person:{id})."""
        async with httpx.AsyncClient(timeout=15) as http:
            resp = await http.get(
                f"{LINKEDIN_API}/me",
                headers=self._headers,
            )
            resp.raise_for_status()
            member_id = resp.json()["id"]
            return f"urn:li:person:{member_id}"

    async def _register_and_upload_image(self, image_url: str) -> str:
        """
        Three-step LinkedIn image upload:
          1. Register upload → uploadUrl + asset URN
          2. PUT image bytes to uploadUrl
          3. Return asset URN for attaching to post
        """
        async with httpx.AsyncClient(timeout=60) as http:
            # Step 1 — register
            owner_urn = await self._get_person_urn()
            register_resp = await http.post(
                f"{LINKEDIN_API}/assets?action=registerUpload",
                headers=self._headers,
                json={
                    "registerUploadRequest": {
                        "recipes": ["urn:li:digitalmediaRecipe:feedshare-image"],
                        "owner": owner_urn,
                        "serviceRelationships": [
                            {
                                "relationshipType": "OWNER",
                                "identifier": "urn:li:userGeneratedContent",
                            }
                        ],
                    }
                },
            )
            register_resp.raise_for_status()
            reg_data = register_resp.json()
            upload_url = reg_data["value"]["uploadMechanism"][
                "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
            ]["uploadUrl"]
            asset_urn = reg_data["value"]["asset"]

            # Step 2 — download source image and PUT to LinkedIn
            img_resp = await http.get(image_url)
            img_resp.raise_for_status()

            put_resp = await http.put(
                upload_url,
                content=img_resp.content,
                headers={"Authorization": f"Bearer {self.token}"},
            )
            put_resp.raise_for_status()
            logger.info("LinkedIn image uploaded: %s", asset_urn)
            return asset_urn

    async def publish(self, text: str, image_url: str | None = None) -> dict:
        """
        Publish a text post (with optional image) via /v2/ugcPosts.

        LinkedIn rules applied:
        - No hashtags in body (pass them as tags separately if needed)
        - Max ~3000 chars recommended for engagement
        """
        owner_urn = await self._get_person_urn()

        # Build share content
        share_media_category = "NONE"
        media: list[dict] = []

        if image_url:
            try:
                asset_urn = await self._register_and_upload_image(image_url)
                share_media_category = "IMAGE"
                media = [
                    {
                        "status": "READY",
                        "description": {"text": ""},
                        "media": asset_urn,
                        "title": {"text": ""},
                    }
                ]
            except Exception as exc:
                logger.warning("LinkedIn image upload failed, posting text-only: %s", exc)

        payload = {
            "author": owner_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": {
                    "shareCommentary": {"text": text},
                    "shareMediaCategory": share_media_category,
                    **({"media": media} if media else {}),
                }
            },
            "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"},
        }

        async with httpx.AsyncClient(timeout=30) as http:
            resp = await http.post(
                f"{LINKEDIN_API}/ugcPosts",
                headers=self._headers,
                json=payload,
            )
            resp.raise_for_status()
            post_id = resp.headers.get("x-restli-id", resp.json().get("id", ""))
            logger.info("LinkedIn post published: %s", post_id)
            return {"id": post_id, "status": "published"}

    async def publish_article(
        self,
        title: str,
        content: str,
        cover_image_url: str | None = None,
    ) -> dict:
        """
        Publish a long-form article via /v2/articles.

        content should be plain text or basic HTML.
        LinkedIn Articles API requires the content split into sections;
        here we pass the full body as a single text block.
        """
        owner_urn = await self._get_person_urn()

        cover_image_urn: str | None = None
        if cover_image_url:
            try:
                cover_image_urn = await self._register_and_upload_image(cover_image_url)
            except Exception as exc:
                logger.warning("LinkedIn cover image upload failed: %s", exc)

        payload: dict = {
            "author": owner_urn,
            "lifecycleState": "PUBLISHED",
            "title": title,
            "content": {
                "contentEntities": [
                    {
                        "entityLocation": "",
                        "thumbnails": [],
                    }
                ],
                "description": content[:256],  # excerpt for feed preview
                "shareMediaCategory": "ARTICLE",
            },
            "distribution": {
                "linkedInDistributionTarget": {
                    "visibleToGuest": True,
                }
            },
            "subject": title,
            "body": content,
        }
        if cover_image_urn:
            payload["coverImageUrn"] = cover_image_urn

        async with httpx.AsyncClient(timeout=30) as http:
            resp = await http.post(
                f"{LINKEDIN_API}/articles",
                headers=self._headers,
                json=payload,
            )
            resp.raise_for_status()
            article_id = resp.headers.get("x-restli-id", resp.json().get("id", ""))
            logger.info("LinkedIn article published: %s", article_id)
            return {"id": article_id, "status": "published"}


# ── X (Twitter) ───────────────────────────────────────────────────────────────

X_API_BASE = "https://api.twitter.com/2"


def _oauth1_header(
    method: str,
    url: str,
    api_key: str,
    api_secret: str,
    access_token: str,
    access_secret: str,
    extra_params: dict | None = None,
) -> str:
    """
    Build an OAuth 1.0a Authorization header.

    Implements the HMAC-SHA1 signature method required by Twitter API v1.1/v2
    endpoints that use OAuth 1.0a User Context auth.
    """
    timestamp = str(int(time.time()))
    nonce = uuid.uuid4().hex

    oauth_params = {
        "oauth_consumer_key": api_key,
        "oauth_nonce": nonce,
        "oauth_signature_method": "HMAC-SHA1",
        "oauth_timestamp": timestamp,
        "oauth_token": access_token,
        "oauth_version": "1.0",
    }

    # Combine all params for signature base string
    all_params = {**oauth_params, **(extra_params or {})}
    sorted_params = sorted(
        (urllib.parse.quote(k, safe=""), urllib.parse.quote(str(v), safe=""))
        for k, v in all_params.items()
    )
    params_string = "&".join(f"{k}={v}" for k, v in sorted_params)

    base_string = "&".join([
        method.upper(),
        urllib.parse.quote(url, safe=""),
        urllib.parse.quote(params_string, safe=""),
    ])

    signing_key = f"{urllib.parse.quote(api_secret, safe='')}&{urllib.parse.quote(access_secret, safe='')}"
    signature = base64.b64encode(
        hmac.new(signing_key.encode(), base_string.encode(), hashlib.sha1).digest()
    ).decode()

    oauth_params["oauth_signature"] = signature
    header_parts = ", ".join(
        f'{urllib.parse.quote(k, safe="")}="{urllib.parse.quote(str(v), safe="")}"'
        for k, v in sorted(oauth_params.items())
    )
    return f"OAuth {header_parts}"


class XPublisher:
    """
    Publish tweets and threads to X (Twitter) via API v2.

    Auth: OAuth 1.0a User Context (required for write operations on v2).
    """

    def __init__(
        self,
        api_key: str | None = None,
        api_secret: str | None = None,
        access_token: str | None = None,
        access_secret: str | None = None,
    ) -> None:
        self.api_key = api_key or settings.x_api_key
        self.api_secret = api_secret or settings.x_api_secret
        self.access_token = access_token or settings.x_access_token
        self.access_secret = access_secret or settings.x_access_secret

        missing = [
            k for k, v in {
                "X_API_KEY": self.api_key,
                "X_API_SECRET": self.api_secret,
                "X_ACCESS_TOKEN": self.access_token,
                "X_ACCESS_SECRET": self.access_secret,
            }.items()
            if not v
        ]
        if missing:
            raise ValueError(f"X credentials not configured: {', '.join(missing)}")

    def _auth_header(self, method: str, url: str) -> str:
        return _oauth1_header(
            method, url,
            self.api_key, self.api_secret,
            self.access_token, self.access_secret,
        )

    async def _post_tweet(self, text: str, reply_to_id: str | None = None) -> dict:
        """Send a single tweet. If reply_to_id is given, posts as a reply."""
        url = f"{X_API_BASE}/tweets"
        payload: dict = {"text": text}
        if reply_to_id:
            payload["reply"] = {"in_reply_to_tweet_id": reply_to_id}

        async with httpx.AsyncClient(timeout=30) as http:
            resp = await http.post(
                url,
                json=payload,
                headers={
                    "Authorization": self._auth_header("POST", url),
                    "Content-Type": "application/json",
                },
            )
            resp.raise_for_status()
            return resp.json()

    async def publish_tweet(self, text: str) -> dict:
        """
        Publish a single tweet (≤ 280 chars).

        Raises ValueError if text exceeds the character limit.
        """
        if len(text) > 280:
            raise ValueError(f"Tweet exceeds 280 chars ({len(text)}). Use publish_thread() instead.")
        data = await self._post_tweet(text)
        tweet_id = data["data"]["id"]
        logger.info("X tweet published: %s", tweet_id)
        return data

    async def publish_thread(self, tweets: list[str]) -> list[dict]:
        """
        Publish a thread (3-7 tweets), each replying to the previous.

        Each tweet must be ≤ 280 chars. Excess chars are silently truncated
        with an ellipsis to avoid crashing the whole thread.
        """
        if not 2 <= len(tweets) <= 7:
            raise ValueError(f"Thread must have 2-7 tweets, got {len(tweets)}")

        results: list[dict] = []
        previous_id: str | None = None

        for i, text in enumerate(tweets):
            # Truncate if over-limit (shouldn't happen with AI generation, but defensive)
            if len(text) > 280:
                text = text[:277] + "…"

            data = await self._post_tweet(text, reply_to_id=previous_id)
            tweet_id = data["data"]["id"]
            previous_id = tweet_id
            results.append(data)
            logger.info("X thread tweet %d/%d published: %s", i + 1, len(tweets), tweet_id)

        return results
