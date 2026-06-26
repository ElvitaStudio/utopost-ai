import logging
from datetime import datetime

import httpx
from aiogram import Router
from aiogram.filters import CommandStart
from aiogram.types import CallbackQuery, Message

from config import settings

logger = logging.getLogger(__name__)
router = Router()

BACKEND = settings.backend_url


async def _resolve_approval_by_post(post_id: int) -> int | None:
    """Find the pending approval id for a given post."""
    async with httpx.AsyncClient() as http:
        resp = await http.get(f"{BACKEND}/approvals/", params={"post_id": post_id})
        if resp.status_code != 200:
            return None
        approvals = resp.json()
        pending = [a for a in approvals if a.get("action") is None]
        return pending[0]["id"] if pending else None


async def _post_approval_action(approval_id: int, action: str, telegram_id: str) -> bool:
    async with httpx.AsyncClient() as http:
        resp = await http.post(
            f"{BACKEND}/approvals/{approval_id}/action",
            json={"action": action, "reviewer_telegram_id": telegram_id},
        )
        return resp.status_code == 200


@router.message(CommandStart())
async def cmd_start(message: Message) -> None:
    await message.answer(
        "👋 Привет! Я бот AutoPost AI.\n\n"
        "Я буду присылать тебе посты на проверку перед публикацией.\n"
        "Используй кнопки под постами для управления."
    )


@router.callback_query(lambda c: c.data and c.data.startswith("approve:"))
async def cb_approve(callback: CallbackQuery) -> None:
    post_id = int(callback.data.split(":")[1])
    approval_id = await _resolve_approval_by_post(post_id)
    if not approval_id:
        await callback.answer("⚠️ Апрув не найден", show_alert=True)
        return

    ok = await _post_approval_action(
        approval_id, "approved", str(callback.from_user.id)
    )
    if ok:
        await callback.message.edit_text(
            callback.message.text + "\n\n✅ <b>Одобрено и поставлено в очередь публикации</b>",
            parse_mode="HTML",
        )
        await callback.answer("✅ Одобрено!")
    else:
        await callback.answer("❌ Ошибка обновления статуса", show_alert=True)


@router.callback_query(lambda c: c.data and c.data.startswith("rewrite:"))
async def cb_rewrite(callback: CallbackQuery) -> None:
    post_id = int(callback.data.split(":")[1])
    approval_id = await _resolve_approval_by_post(post_id)
    if not approval_id:
        await callback.answer("⚠️ Апрув не найден", show_alert=True)
        return

    await callback.answer("✏️ Перегенерирую пост...")
    ok = await _post_approval_action(
        approval_id, "rewrite", str(callback.from_user.id)
    )
    if ok:
        await callback.message.edit_text(
            callback.message.text + "\n\n✏️ <b>Запрос на переписывание отправлен</b>",
            parse_mode="HTML",
        )
    else:
        await callback.message.answer("❌ Не удалось перегенерировать пост")


@router.callback_query(lambda c: c.data and c.data.startswith("reject:"))
async def cb_reject(callback: CallbackQuery) -> None:
    post_id = int(callback.data.split(":")[1])
    approval_id = await _resolve_approval_by_post(post_id)
    if not approval_id:
        await callback.answer("⚠️ Апрув не найден", show_alert=True)
        return

    ok = await _post_approval_action(
        approval_id, "rejected", str(callback.from_user.id)
    )
    if ok:
        await callback.message.edit_text(
            callback.message.text + "\n\n❌ <b>Отклонено</b>",
            parse_mode="HTML",
        )
        await callback.answer("❌ Отклонено")
    else:
        await callback.answer("❌ Ошибка обновления статуса", show_alert=True)
