from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Approval, ApprovalAction, ContentPlan, Platform, Post, PostStatus, Project
from publisher import send_telegram_message
from schemas import ApprovalActionRequest, ApprovalOut
from ai_engine import generate_post

router = APIRouter(prefix="/approvals", tags=["approvals"])


@router.get("/", response_model=list[ApprovalOut])
async def list_approvals(post_id: int | None = None, db: AsyncSession = Depends(get_db)):
    query = select(Approval)
    if post_id:
        query = query.where(Approval.post_id == post_id)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{approval_id}", response_model=ApprovalOut)
async def get_approval(approval_id: int, db: AsyncSession = Depends(get_db)):
    approval = await db.get(Approval, approval_id)
    if not approval:
        raise HTTPException(404, "Approval not found")
    return approval


@router.post("/{approval_id}/action", response_model=ApprovalOut)
async def process_approval(
    approval_id: int,
    payload: ApprovalActionRequest,
    db: AsyncSession = Depends(get_db),
):
    approval = await db.get(Approval, approval_id)
    if not approval:
        raise HTTPException(404, "Approval not found")
    if approval.action is not None:
        raise HTTPException(409, "Approval already resolved")

    approval.action = payload.action
    approval.reviewer_telegram_id = payload.reviewer_telegram_id
    approval.resolved_at = datetime.utcnow()

    post = await db.get(Post, approval.post_id)
    if not post:
        raise HTTPException(404, "Post not found")

    if payload.action == ApprovalAction.APPROVED:
        post.status = PostStatus.APPROVED

    elif payload.action == ApprovalAction.REJECTED:
        post.status = PostStatus.REJECTED

    elif payload.action == ApprovalAction.REWRITE:
        platform = await db.get(Platform, post.platform_id)
        content_plan = await db.get(ContentPlan, post.content_plan_id)
        project = await db.get(Project, content_plan.project_id) if content_plan else None

        try:
            new_text = await generate_post(
                topic="[rewrite] " + post.text[:100],
                platform=platform.platform_type.value if platform else "telegram",
                tone=project.tone if project else "professional",
                niche=project.niche if project else "general",
                keywords=[],
            )
            post.text = new_text
            post.status = PostStatus.PENDING_APPROVAL
            post.retry_count += 1
        except Exception as exc:
            raise HTTPException(500, f"Rewrite failed: {exc}") from exc

    await db.commit()
    await db.refresh(approval)
    return approval
