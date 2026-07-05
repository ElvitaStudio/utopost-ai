import logging

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from ecom.router import router as ecom_router
from routers import approvals, auth, content_plans, platforms, posts, projects
from scheduler import setup_scheduler

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    setup_scheduler()
    logger.info("AutoPost AI backend started on port 8020")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="AutoPost AI",
    version="1.0.0",
    description="SaaS platform for automated AI content generation and publishing",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(platforms.router)
app.include_router(content_plans.router)
app.include_router(posts.router)
app.include_router(approvals.router)
app.include_router(ecom_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "autopost-ai"}
