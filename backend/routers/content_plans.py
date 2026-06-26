from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ai_engine import generate_content_plan
from database import get_db
from models import ContentPlan, Project
from schemas import ContentPlanOut
from datetime import datetime

router = APIRouter(prefix="/content-plans", tags=["content-plans"])


@router.get("/", response_model=list[ContentPlanOut])
async def list_plans(project_id: int | None = None, db: AsyncSession = Depends(get_db)):
    query = select(ContentPlan)
    if project_id:
        query = query.where(ContentPlan.project_id == project_id)
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/generate/{project_id}", response_model=ContentPlanOut, status_code=201)
async def generate_plan(project_id: int, db: AsyncSession = Depends(get_db)):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(404, "Project not found")

    raw_plan = await generate_content_plan(
        project.name,
        project.niche or "general",
        project.tone,
    )
    plan = ContentPlan(
        project_id=project_id,
        week_start=datetime.utcnow(),
        raw_plan=raw_plan,
    )
    db.add(plan)
    await db.commit()
    await db.refresh(plan)
    return plan


@router.get("/{plan_id}", response_model=ContentPlanOut)
async def get_plan(plan_id: int, db: AsyncSession = Depends(get_db)):
    plan = await db.get(ContentPlan, plan_id)
    if not plan:
        raise HTTPException(404, "Content plan not found")
    return plan
