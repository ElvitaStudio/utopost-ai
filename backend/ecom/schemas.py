from datetime import datetime

from pydantic import BaseModel

from models import EcomJobStatus, EcomPlatform


class EcomJobCreate(BaseModel):
    platform: EcomPlatform


class EcomItemOut(BaseModel):
    id: int
    job_id: int
    original_name: str
    attributes: str | None
    gen_title: str | None
    gen_description: str | None
    gen_seo_title: str | None
    gen_seo_description: str | None
    gen_tags: str | None
    status: str
    error_message: str | None

    model_config = {"from_attributes": True}


class EcomJobOut(BaseModel):
    id: int
    platform: EcomPlatform
    status: EcomJobStatus
    total_items: int
    processed_items: int
    error_message: str | None
    created_at: datetime
    finished_at: datetime | None

    model_config = {"from_attributes": True}


class EcomJobDetailOut(EcomJobOut):
    items: list[EcomItemOut] = []
