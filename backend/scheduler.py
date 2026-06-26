import logging
from datetime import datetime, timedelta

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy import select

from ai_engine import generate_content_plan, generate_post, parse_plan_to_items
from database import AsyncSessionLocal
from models import Approval, ApprovalAction, ContentPlan, Platform, Post, PostStatus, Project
from publisher import send_approval_request, send_telegram_message

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def generate_weekly_plans() -> None:
    """Run every Monday 07:00 — generate content plans for all active projects."""
    logger.info("Generating weekly content plans...")
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Project))
        projects = result.scalars().all()

        for project in projects:
            try:
                raw_plan = await generate_content_plan(
                    project.name,
                    project.niche or "general",
                    project.tone,
                )
                plan = ContentPlan(
                    project_id=project.id,
                    week_start=datetime.utcnow(),
                    raw_plan=raw_plan,
                )
                db.add(plan)
                await db.flush()

                items = await parse_plan_to_items(raw_plan)
                platforms_result = await db.execute(
                    select(Platform).where(
                        Platform.project_id == project.id,
                        Platform.is_active == True,  # noqa: E712
                    )
                )
                platforms = platforms_result.scalars().all()

                for item in items:
                    scheduled_at = datetime.utcnow() + timedelta(days=item.get("date_offset", 0))
                    for platform in platforms:
                        try:
                            post_text = await generate_post(
                                topic=item.get("topic", ""),
                                platform=platform.platform_type.value,
                                tone=project.tone,
                                niche=project.niche or "general",
                                keywords=item.get("keywords", []),
                            )
                            post = Post(
                                content_plan_id=plan.id,
                                platform_id=platform.id,
                                text=post_text,
                                scheduled_at=scheduled_at,
                                status=PostStatus.DRAFT,
                            )
                            db.add(post)
                        except Exception as exc:
                            logger.error("Post generation failed for project %d: %s", project.id, exc)

                await db.commit()
                logger.info("Plan generated for project %d", project.id)

            except Exception as exc:
                logger.error("Weekly plan failed for project %d: %s", project.id, exc)
                await db.rollback()


async def publish_scheduled_posts() -> None:
    """Run every minute — publish posts whose schedule time has come."""
    now = datetime.utcnow()
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(Post).where(
                Post.scheduled_at <= now,
                Post.status.in_([PostStatus.DRAFT, PostStatus.APPROVED]),
            )
        )
        posts = result.scalars().all()

        for post in posts:
            platform = await db.get(Platform, post.platform_id)
            if platform is None:
                continue

            content_plan = await db.get(ContentPlan, post.content_plan_id)
            project = await db.get(Project, content_plan.project_id) if content_plan else None

            if project and project.approval_mode == "preview" and post.status == PostStatus.DRAFT:
                await _send_for_approval(db, post, platform, project)
                continue

            if post.status not in (PostStatus.DRAFT, PostStatus.APPROVED):
                continue

            await _publish_post(db, post, platform)


async def _send_for_approval(db, post: Post, platform: Platform, project: Project) -> None:
    """Send post to owner's Telegram for approval."""
    from models import User
    user_result = await db.execute(select(User).where(User.id == project.owner_id))
    user = user_result.scalar_one_or_none()
    if not user or not user.telegram_id:
        logger.warning("No telegram_id for project owner %d, auto-publishing", project.owner_id)
        await _publish_post(db, post, platform)
        return

    try:
        msg_id = await send_approval_request(
            chat_id=user.telegram_id,
            post_id=post.id,
            post_text=post.text,
        )
        approval = Approval(post_id=post.id, telegram_message_id=msg_id)
        db.add(approval)
        post.status = PostStatus.PENDING_APPROVAL
        await db.commit()
    except Exception as exc:
        logger.error("Approval send failed for post %d: %s", post.id, exc)


async def _publish_post(db, post: Post, platform: Platform) -> None:
    """Publish post to the configured platform."""
    try:
        if platform.platform_type.value == "telegram":
            await send_telegram_message(
                chat_id=platform.chat_id,
                text=post.text,
                bot_token=platform.bot_token,
                photo_url=post.media_url,
            )
        else:
            logger.warning("Platform %s publishing not yet implemented", platform.platform_type)
            return

        post.status = PostStatus.PUBLISHED
        post.published_at = datetime.utcnow()
        await db.commit()
        logger.info("Post %d published to %s", post.id, platform.platform_type)
    except Exception as exc:
        post.retry_count += 1
        post.error_message = str(exc)
        if post.retry_count >= 3:
            post.status = PostStatus.FAILED
        await db.commit()
        logger.error("Publish failed for post %d (attempt %d): %s", post.id, post.retry_count, exc)


def setup_scheduler() -> None:
    scheduler.add_job(
        generate_weekly_plans,
        CronTrigger(day_of_week="mon", hour=7, minute=0),
        id="weekly_plans",
        replace_existing=True,
    )
    scheduler.add_job(
        publish_scheduled_posts,
        "interval",
        minutes=1,
        id="publish_posts",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("Scheduler started")
