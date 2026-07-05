from datetime import datetime

from pydantic import BaseModel, EmailStr

from models import ApprovalAction, PlatformType, PostStatus


# ── User ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str | None = None
    telegram_id: str | None = None


class UserOut(BaseModel):
    id: int
    email: str
    name: str | None
    plan: str
    telegram_id: str | None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Project ───────────────────────────────────────────────────────────────────

class ProjectCreate(BaseModel):
    name: str
    description: str | None = None
    niche: str | None = None
    tone: str = "professional"
    approval_mode: str = "auto"


class ProjectOut(BaseModel):
    id: int
    owner_id: int
    name: str
    description: str | None
    niche: str | None
    tone: str
    approval_mode: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Platform ──────────────────────────────────────────────────────────────────

class PlatformCreate(BaseModel):
    project_id: int
    platform_type: PlatformType
    chat_id: str
    bot_token: str | None = None


class PlatformOut(BaseModel):
    id: int
    project_id: int
    platform_type: PlatformType
    chat_id: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── ContentPlan ───────────────────────────────────────────────────────────────

class ContentPlanOut(BaseModel):
    id: int
    project_id: int
    week_start: datetime
    raw_plan: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Post ──────────────────────────────────────────────────────────────────────

class PostOut(BaseModel):
    id: int
    content_plan_id: int
    platform_id: int
    text: str
    media_url: str | None
    scheduled_at: datetime
    status: PostStatus
    retry_count: int
    published_at: datetime | None
    error_message: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Approval ──────────────────────────────────────────────────────────────────

class ApprovalOut(BaseModel):
    id: int
    post_id: int
    telegram_message_id: str | None
    action: ApprovalAction | None
    reviewer_telegram_id: str | None
    created_at: datetime
    resolved_at: datetime | None

    model_config = {"from_attributes": True}


class ApprovalActionRequest(BaseModel):
    action: ApprovalAction
    reviewer_telegram_id: str | None = None
