"""FastAPI app entry."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .config import settings
from .core.logging import setup_logging
from .models import HealthResponse
from .routes import generate, posts
from .services.storage import get_storage

log = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging(settings.log_level)
    log.info("starting %s v%s (env=%s)", settings.app_name, __version__, settings.env)
    # 触发 storage 初始化(失败降级)
    storage = get_storage()
    log.info("storage mode: %s", storage.mode)

    yield

    log.info("shutdown complete")


app = FastAPI(
    title="appStore-Blog AI Backend",
    version=__version__,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# CORS —— 严格白名单
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Token", "X-Session-Id"],
    max_age=600,
)

app.include_router(posts.router)
app.include_router(generate.router)


@app.get("/api/health", response_model=HealthResponse, tags=["health"])
async def health() -> HealthResponse:
    storage = get_storage()
    # 数一下文章数(本地便宜;buckets 会稍慢但仍可接受)
    try:
        items = await storage.list_posts()
        count = len(items)
    except Exception as e:
        log.warning("list_posts 失败: %s", e)
        count = 0

    return HealthResponse(
        ok=True,
        env=settings.env,
        mode=storage.mode,
        llm_enabled=settings.is_llm_enabled(),
        admin_protected=bool(settings.admin_token.get_secret_value()),
        post_count=count,
    )


@app.get("/", include_in_schema=False)
async def root() -> dict:
    return {
        "service": settings.app_name,
        "version": __version__,
        "docs": "/docs",
        "health": "/api/health",
        "endpoints": [
            "GET  /api/posts",
            "GET  /api/posts/{slug}",
            "PUT  /api/posts/{slug}    (X-Admin-Token)",
            "DELETE /api/posts/{slug}  (X-Admin-Token)",
            "POST /api/generate        (SSE stream)",
            "POST /api/generate/publish (X-Admin-Token)",
        ],
    }
