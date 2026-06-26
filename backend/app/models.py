"""Pydantic 数据模型 —— 与前端 schemas.ts 对齐。"""

from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

# ─────────────────────────── Block ───────────────────────────
BlockType = Literal["h2", "h3", "text", "code", "image", "mermaid", "quote", "list"]


class BlockMeta(BaseModel):
    language: Optional[str] = None
    alt: Optional[str] = None
    ordered: Optional[bool] = None
    src: Optional[str] = None
    caption: Optional[str] = None


class Block(BaseModel):
    type: BlockType
    content: str
    meta: Optional[BlockMeta] = None


# ─────────────────────────── Post ───────────────────────────
Category = Literal["tech", "note", "review", "life"]


class PostSource(BaseModel):
    type: Literal["topic", "url", "image", "doc", "manual"]
    ref: str


class Post(BaseModel):
    slug: str = Field(..., pattern=r"^[a-z0-9][a-z0-9\-]*$", max_length=120)
    title: str = Field(..., min_length=1, max_length=200)
    excerpt: str = Field(..., max_length=500)
    coverImage: Optional[str] = None
    tags: list[str] = Field(default_factory=list)
    category: Category = "tech"
    readingTimeMin: int = Field(default=3, ge=1, le=120)
    createdAt: str  # ISO8601
    updatedAt: Optional[str] = None
    blocks: list[Block] = Field(default_factory=list)
    source: Optional[PostSource] = None
    author: Optional[str] = None


class PostSummary(BaseModel):
    slug: str
    title: str
    excerpt: str
    coverImage: Optional[str] = None
    tags: list[str] = Field(default_factory=list)
    category: Category
    readingTimeMin: int
    createdAt: str


# ─────────────────────────── Generate Request ───────────────────────────
Language = Literal["auto", "zh", "en"]


class GenerateRequest(BaseModel):
    text: Optional[str] = Field(default=None, max_length=4000)
    url: Optional[str] = None
    files: list[str] = Field(default_factory=list, max_length=10)
    language: Language = "auto"
    publish: bool = False  # True = 生成后直接落盘


# ─────────────────────────── Health ───────────────────────────
class HealthResponse(BaseModel):
    ok: bool
    env: str
    mode: str  # "buckets" | "local"
    llm_enabled: bool
    admin_protected: bool
    post_count: int


# ─────────────────────────── 错误 ───────────────────────────
class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
