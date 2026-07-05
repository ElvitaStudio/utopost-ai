import asyncio
import logging
from datetime import datetime

import aiosqlite
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command
from aiogram.types import CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message

BOT_TOKEN = "8837548355:AAHwSWgDqoqAIIDi3s1aFPArqrsOzSsbKSM"
ADMIN_ID = 191320017
DB_PATH = "../backend/autopost.db"

logging.basicConfig(level=logging.INFO)

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

STATUS_EMOJI = {
    "published": "✅",
    "pending_approval": "⏳",
    "draft": "📄",
    "failed": "❌",
    "approved": "👍",
}

PLATFORM_EMOJI = {
    "telegram": "📢",
    "instagram": "📸",
    "wordpress": "🌐",
    "linkedin": "💼",
    "twitter": "🐦",
}


def main_menu() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(text="📊 Статистика", callback_data="stats"),
            InlineKeyboardButton(text="👥 Пользователи", callback_data="users"),
        ],
        [
            InlineKeyboardButton(text="📝 Посты", callback_data="posts"),
            InlineKeyboardButton(text="🗂 Проекты", callback_data="projects"),
        ],
    ])


def back_button() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="◀️ Назад", callback_data="menu")]
    ])


def is_admin(user_id: int) -> bool:
    return user_id == ADMIN_ID


async def get_stats() -> str:
    async with aiosqlite.connect(DB_PATH) as db:
        async with db.execute("SELECT COUNT(*) FROM users") as cur:
            users_count = (await cur.fetchone())[0]
        async with db.execute("SELECT COUNT(*) FROM projects") as cur:
            projects_count = (await cur.fetchone())[0]
        async with db.execute("SELECT COUNT(*) FROM posts") as cur:
            posts_total = (await cur.fetchone())[0]
        async with db.execute("SELECT COUNT(*) FROM posts WHERE status='published'") as cur:
            published = (await cur.fetchone())[0]
        async with db.execute("SELECT COUNT(*) FROM posts WHERE status='pending_approval'") as cur:
            pending = (await cur.fetchone())[0]
        async with db.execute("SELECT COUNT(*) FROM posts WHERE status='failed'") as cur:
            failed = (await cur.fetchone())[0]

    return (
        "📊 <b>Статистика AutoPost AI</b>\n\n"
        f"👥 Пользователей: <b>{users_count}</b>\n"
        f"🗂 Проектов: <b>{projects_count}</b>\n"
        f"📝 Постов всего: <b>{posts_total}</b>\n"
        f"✅ Опубликовано: <b>{published}</b>\n"
        f"⏳ Ожидают: <b>{pending}</b>\n"
        f"❌ Ошибок: <b>{failed}</b>"
    )


async def get_users() -> str:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT email, plan, created_at FROM users ORDER BY created_at DESC LIMIT 10"
        ) as cur:
            rows = await cur.fetchall()

    if not rows:
        return "👥 <b>Пользователи</b>\n\nНет пользователей."

    lines = ["👥 <b>Пользователи</b> (последние 10)\n"]
    for row in rows:
        created = _fmt_date(row["created_at"])
        lines.append(f"👤 <code>{row['email']}</code>\n   Тариф: {row['plan']} | Зарегистрирован: {created}")
    return "\n".join(lines)


async def get_posts() -> str:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            """
            SELECT po.platform, po.status, po.created_at
            FROM posts po
            ORDER BY po.created_at DESC
            LIMIT 20
            """
        ) as cur:
            rows = await cur.fetchall()

    if not rows:
        return "📝 <b>Посты</b>\n\nНет постов."

    lines = ["📝 <b>Посты</b> (последние 20)\n"]
    for row in rows:
        p_emoji = PLATFORM_EMOJI.get(row["platform"], "📌")
        s_emoji = STATUS_EMOJI.get(row["status"], "❓")
        created = _fmt_date(row["created_at"])
        lines.append(f"{p_emoji} {row['platform'].capitalize()} | {s_emoji} {row['status']} | {created}")
    return "\n".join(lines)


async def get_projects() -> str:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            """
            SELECT pr.name, u.email,
                   (SELECT COUNT(*) FROM platforms pl WHERE pl.project_id = pr.id) AS platform_count
            FROM projects pr
            JOIN users u ON u.id = pr.user_id
            ORDER BY pr.created_at DESC
            """
        ) as cur:
            rows = await cur.fetchall()

    if not rows:
        return "🗂 <b>Проекты</b>\n\nНет проектов."

    lines = ["🗂 <b>Проекты</b>\n"]
    for row in rows:
        lines.append(
            f"🗂 <b>{row['name']}</b>\n"
            f"   Владелец: <code>{row['email']}</code> | Платформ: {row['platform_count']}"
        )
    return "\n".join(lines)


def _fmt_date(raw: str | None) -> str:
    if not raw:
        return "—"
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        return dt.strftime("%d.%m.%Y")
    except Exception:
        return raw[:10]


# ── Handlers ──────────────────────────────────────────────────────────────────

@dp.message(Command("start", "admin"))
async def cmd_start(message: Message) -> None:
    if not is_admin(message.from_user.id):
        return
    await message.answer(
        "👋 <b>AutoPost AI — Admin Panel</b>\n\nВыберите раздел:",
        parse_mode="HTML",
        reply_markup=main_menu(),
    )


@dp.callback_query(F.data == "menu")
async def cb_menu(call: CallbackQuery) -> None:
    if not is_admin(call.from_user.id):
        return
    await call.message.edit_text(
        "👋 <b>AutoPost AI — Admin Panel</b>\n\nВыберите раздел:",
        parse_mode="HTML",
        reply_markup=main_menu(),
    )


@dp.callback_query(F.data == "stats")
async def cb_stats(call: CallbackQuery) -> None:
    if not is_admin(call.from_user.id):
        return
    text = await get_stats()
    await call.message.edit_text(text, parse_mode="HTML", reply_markup=back_button())


@dp.callback_query(F.data == "users")
async def cb_users(call: CallbackQuery) -> None:
    if not is_admin(call.from_user.id):
        return
    text = await get_users()
    await call.message.edit_text(text, parse_mode="HTML", reply_markup=back_button())


@dp.callback_query(F.data == "posts")
async def cb_posts(call: CallbackQuery) -> None:
    if not is_admin(call.from_user.id):
        return
    text = await get_posts()
    await call.message.edit_text(text, parse_mode="HTML", reply_markup=back_button())


@dp.callback_query(F.data == "projects")
async def cb_projects(call: CallbackQuery) -> None:
    if not is_admin(call.from_user.id):
        return
    text = await get_projects()
    await call.message.edit_text(text, parse_mode="HTML", reply_markup=back_button())


async def main() -> None:
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
