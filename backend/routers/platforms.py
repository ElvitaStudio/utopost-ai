from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Platform
from schemas import PlatformCreate, PlatformOut

router = APIRouter(prefix="/platforms", tags=["platforms"])


@router.get("/", response_model=list[PlatformOut])
async def list_platforms(project_id: int | None = None, db: AsyncSession = Depends(get_db)):
    query = select(Platform)
    if project_id:
        query = query.where(Platform.project_id == project_id)
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/", response_model=PlatformOut, status_code=201)
async def create_platform(payload: PlatformCreate, db: AsyncSession = Depends(get_db)):
    platform = Platform(**payload.model_dump())
    db.add(platform)
    await db.commit()
    await db.refresh(platform)
    return platform


@router.get("/{platform_id}", response_model=PlatformOut)
async def get_platform(platform_id: int, db: AsyncSession = Depends(get_db)):
    platform = await db.get(Platform, platform_id)
    if not platform:
        raise HTTPException(404, "Platform not found")
    return platform


@router.delete("/{platform_id}", status_code=204)
async def delete_platform(platform_id: int, db: AsyncSession = Depends(get_db)):
    platform = await db.get(Platform, platform_id)
    if not platform:
        raise HTTPException(404, "Platform not found")
    await db.delete(platform)
    await db.commit()
