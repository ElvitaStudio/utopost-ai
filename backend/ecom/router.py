"""
E-commerce router.

POST /ecom/jobs         — upload CSV, create job, start background generation
GET  /ecom/jobs/{id}   — job status + progress
GET  /ecom/jobs/{id}/export — download result as CSV
"""
import asyncio
import csv
import io
import logging
from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from database import AsyncSessionLocal, get_db
from ecom.generator import bulk_generate
from ecom.schemas import EcomJobDetailOut, EcomJobOut
from models import EcomItem, EcomJob, EcomJobStatus, EcomPlatform

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ecom", tags=["ecom"])

_REQUIRED_COLUMNS = {"name"}
_EXPORT_FIELDS = [
    "id",
    "original_name",
    "attributes",
    "gen_title",
    "gen_description",
    "gen_seo_title",
    "gen_seo_description",
    "gen_tags",
    "status",
    "error_message",
]


def _parse_csv(content: bytes) -> list[dict]:
    """Parse CSV bytes → list of row dicts. Raises ValueError on bad format."""
    text = content.decode("utf-8-sig")  # handle BOM
    reader = csv.DictReader(io.StringIO(text))
    if reader.fieldnames is None:
        raise ValueError("CSV has no header row")
    headers = {h.strip().lower() for h in reader.fieldnames}
    if not _REQUIRED_COLUMNS.issubset(headers):
        raise ValueError(f"CSV must contain column(s): {_REQUIRED_COLUMNS}")
    rows = []
    for row in reader:
        normalised = {k.strip().lower(): v.strip() for k, v in row.items()}
        rows.append(normalised)
    return rows


async def _run_generation(job_id: int, platform: str) -> None:
    """Background task: generate descriptions for all items in a job."""
    async with AsyncSessionLocal() as db:
        job = await db.get(EcomJob, job_id)
        if not job:
            return

        job.status = EcomJobStatus.PROCESSING
        await db.commit()

        result = await db.execute(
            select(EcomItem).where(EcomItem.job_id == job_id)
        )
        items = result.scalars().all()
        batch = [(item.id, item.original_name, item.attributes or "") for item in items]

        results = await bulk_generate(batch, platform)

        for entry in results:
            item = await db.get(EcomItem, entry["item_id"])
            if item is None:
                continue
            if entry["data"]:
                data = entry["data"]
                item.gen_title = data.get("title")
                item.gen_description = data.get("description")
                item.gen_seo_title = data.get("seo_title")
                item.gen_seo_description = data.get("seo_description")
                item.gen_tags = data.get("tags")
                item.status = "done"
            else:
                item.error_message = entry["error"]
                item.status = "failed"

            job.processed_items += 1
            await db.commit()

        job.status = EcomJobStatus.DONE
        job.finished_at = datetime.utcnow()
        await db.commit()
        logger.info("Ecom job %d finished (%d items)", job_id, len(items))


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/jobs", response_model=EcomJobOut, status_code=201)
async def create_job(
    background_tasks: BackgroundTasks,
    platform: EcomPlatform = Form(...),
    file: UploadFile = File(..., description="CSV with at minimum a 'name' column"),
    db: AsyncSession = Depends(get_db),
):
    """
    Upload a CSV file and start a bulk description generation job.

    Required CSV column: `name`
    Optional columns: `attributes` (anything else is treated as attributes)

    Example CSV:
    ```
    name,attributes
    iPhone 15 Pro,color: black; storage: 256GB; display: 6.1"
    AirPods Pro,generation: 2; anc: yes
    ```
    """
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(400, "Only .csv files are accepted")

    content = await file.read()
    try:
        rows = _parse_csv(content)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc

    if not rows:
        raise HTTPException(400, "CSV file is empty")

    job = EcomJob(platform=platform, total_items=len(rows))
    db.add(job)
    await db.flush()

    for row in rows:
        name = row.pop("name", "")
        # Remaining columns joined as key: value pairs for attributes
        attrs = "; ".join(f"{k}: {v}" for k, v in row.items() if v)
        db.add(EcomItem(job_id=job.id, original_name=name, attributes=attrs or None))

    await db.commit()
    await db.refresh(job)

    background_tasks.add_task(_run_generation, job.id, platform.value)
    logger.info("Ecom job %d created (%d items, platform=%s)", job.id, len(rows), platform)
    return job


@router.get("/jobs/{job_id}", response_model=EcomJobDetailOut)
async def get_job(job_id: int, db: AsyncSession = Depends(get_db)):
    """Return job status, progress counter, and all generated items."""
    result = await db.execute(
        select(EcomJob)
        .where(EcomJob.id == job_id)
        .options(selectinload(EcomJob.items))
    )
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(404, "Job not found")
    return job


@router.get("/jobs/{job_id}/export")
async def export_job(job_id: int, db: AsyncSession = Depends(get_db)):
    """
    Download generated descriptions as a CSV file.

    Only available when job status is 'done'.
    """
    result = await db.execute(
        select(EcomJob)
        .where(EcomJob.id == job_id)
        .options(selectinload(EcomJob.items))
    )
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(404, "Job not found")
    if job.status != EcomJobStatus.DONE:
        raise HTTPException(409, f"Job is not finished yet (status: {job.status})")

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=_EXPORT_FIELDS, extrasaction="ignore")
    writer.writeheader()
    for item in job.items:
        writer.writerow({f: getattr(item, f, "") or "" for f in _EXPORT_FIELDS})

    output.seek(0)
    filename = f"ecom_job_{job_id}_{job.platform.value}.csv"
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
