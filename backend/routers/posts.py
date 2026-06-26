from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Post, PostStatus
from schemas import PostOut

router = APIRouter(prefix="/posts", tags=["posts"])


@router.get("/", response_model=list[PostOut])
async def list_posts(
    status: PostStatus | None = None,
    platform_id: int | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Post)
    if status:
        query = query.where(Post.status == status)
    if platform_id:
        query = query.where(Post.platform_id == platform_id)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{post_id}", response_model=PostOut)
async def get_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await db.get(Post, post_id)
    if not post:
        raise HTTPException(404, "Post not found")
    return post


@router.delete("/{post_id}", status_code=204)
async def delete_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await db.get(Post, post_id)
    if not post:
        raise HTTPException(404, "Post not found")
    await db.delete(post)
    await db.commit()
