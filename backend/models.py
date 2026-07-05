from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import (
    Boolean, DateTime, ForeignKey, Integer, String, Text, Enum,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class PlanType(str, PyEnum):
    FREE = "free"
    STARTER = "starter"
    PRO = "pro"
    AGENCY = "agency"
    B2B = "b2b"


PLAN_LIMITS: dict[str, dict] = {
    "free":    {"projects": 1,   "posts_per_month": 10,  "platforms": 2,  "articles": False},
    "starter": {"projects": 3,   "posts_per_month": 30,  "platforms": 4,  "articles": False},
    "pro":     {"projects": 10,  "posts_per_month": -1,  "platforms": -1, "articles": False},
    "agency":  {"projects": -1,  "posts_per_month": -1,  "platforms": -1, "articles": True},
    "b2b":     {"projects": -1,  "posts_per_month": 60,  "platforms": 2,  "articles": True},
}
# B2B is locked to LinkedIn + X; enforced at the application layer.
B2B_ALLOWED_PLATFORMS = {"linkedin", "twitter"}


class PostStatus(str, PyEnum):
    DRAFT = "draft"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    PUBLISHED = "published"
    FAILED = "failed"


class ApprovalAction(str, PyEnum):
    APPROVED = "approved"
    REJECTED = "rejected"
    REWRITE = "rewrite"


class PlatformType(str, PyEnum):
    TELEGRAM = "telegram"
    INSTAGRAM = "instagram"
    TWITTER = "twitter"
    LINKEDIN = "linkedin"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    plan: Mapped[str] = mapped_column(String(32), default="free")
    telegram_id: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    projects: Mapped[list["Project"]] = relationship(back_populates="owner")


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    niche: Mapped[str | None] = mapped_column(String(255), nullable=True)
    tone: Mapped[str] = mapped_column(String(64), default="professional")
    approval_mode: Mapped[str] = mapped_column(String(32), default="auto")  # auto | preview
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    owner: Mapped["User"] = relationship(back_populates="projects")
    platforms: Mapped[list["Platform"]] = relationship(back_populates="project")
    content_plans: Mapped[list["ContentPlan"]] = relationship(back_populates="project")


class Platform(Base):
    __tablename__ = "platforms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), nullable=False)
    platform_type: Mapped[PlatformType] = mapped_column(Enum(PlatformType), nullable=False)
    chat_id: Mapped[str] = mapped_column(String(128), nullable=False)
    bot_token: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    project: Mapped["Project"] = relationship(back_populates="platforms")
    posts: Mapped[list["Post"]] = relationship(back_populates="platform")


class ContentPlan(Base):
    __tablename__ = "content_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), nullable=False)
    week_start: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    raw_plan: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    project: Mapped["Project"] = relationship(back_populates="content_plans")
    posts: Mapped[list["Post"]] = relationship(back_populates="content_plan")


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    content_plan_id: Mapped[int] = mapped_column(ForeignKey("content_plans.id"), nullable=False)
    platform_id: Mapped[int] = mapped_column(ForeignKey("platforms.id"), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    media_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    scheduled_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    status: Mapped[PostStatus] = mapped_column(Enum(PostStatus), default=PostStatus.DRAFT)
    retry_count: Mapped[int] = mapped_column(Integer, default=0)
    published_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    content_plan: Mapped["ContentPlan"] = relationship(back_populates="posts")
    platform: Mapped["Platform"] = relationship(back_populates="posts")
    approvals: Mapped[list["Approval"]] = relationship(back_populates="post")


class Approval(Base):
    __tablename__ = "approvals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    post_id: Mapped[int] = mapped_column(ForeignKey("posts.id"), nullable=False)
    telegram_message_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    action: Mapped[ApprovalAction | None] = mapped_column(Enum(ApprovalAction), nullable=True)
    reviewer_telegram_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    post: Mapped["Post"] = relationship(back_populates="approvals")


# ── E-commerce ────────────────────────────────────────────────────────────────

class EcomJobStatus(str, PyEnum):
    PENDING = "pending"
    PROCESSING = "processing"
    DONE = "done"
    FAILED = "failed"


class EcomPlatform(str, PyEnum):
    SHOPIFY = "shopify"
    PROM_UA = "prom_ua"
    ROZETKA = "rozetka"


class EcomJob(Base):
    __tablename__ = "ecom_jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    platform: Mapped[EcomPlatform] = mapped_column(Enum(EcomPlatform), nullable=False)
    status: Mapped[EcomJobStatus] = mapped_column(
        Enum(EcomJobStatus), default=EcomJobStatus.PENDING
    )
    total_items: Mapped[int] = mapped_column(Integer, default=0)
    processed_items: Mapped[int] = mapped_column(Integer, default=0)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    finished_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    items: Mapped[list["EcomItem"]] = relationship(back_populates="job")


class EcomItem(Base):
    __tablename__ = "ecom_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("ecom_jobs.id"), nullable=False)

    # Input
    original_name: Mapped[str] = mapped_column(String(512), nullable=False)
    attributes: Mapped[str | None] = mapped_column(Text, nullable=True)  # raw CSV attrs

    # Generated output
    gen_title: Mapped[str | None] = mapped_column(String(512), nullable=True)
    gen_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    gen_seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    gen_seo_description: Mapped[str | None] = mapped_column(String(512), nullable=True)
    gen_tags: Mapped[str | None] = mapped_column(Text, nullable=True)  # comma-separated

    status: Mapped[str] = mapped_column(String(32), default="pending")  # pending|done|failed
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    job: Mapped["EcomJob"] = relationship(back_populates="items")
