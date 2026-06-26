"""文章 CRUD 路由 —— GET 列表/详情,PUT/DELETE 仅作者。"""

from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from ..core.auth import is_admin_requested, require_admin
from ..models import Post, PostSummary
from ..services.storage import get_storage

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["posts"])


@router.get("/posts", response_model=list[PostSummary])
async def list_posts(
    tag: Optional[str] = Query(default=None, description="按标签筛选"),
    category: Optional[str] = Query(default=None, description="按分类筛选"),
    search: Optional[str] = Query(default=None, description="标题/摘要/标签模糊搜索"),
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
):
    """列出所有文章摘要(按 createdAt 倒序)。"""
    storage = get_storage()
    items = await storage.list_posts()

    if tag:
        items = [p for p in items if tag in p.tags]
    if category:
        items = [p for p in items if p.category == category]
    if search:
        q = search.lower()
        items = [
            p for p in items
            if q in p.title.lower()
            or q in p.excerpt.lower()
            or any(q in t.lower() for t in p.tags)
        ]

    return items[offset : offset + limit]


@router.get("/posts/{slug}", response_model=Post)
async def get_post(slug: str):
    """获取单篇文章完整内容。"""
    storage = get_storage()
    post = await storage.get_post(slug)
    if not post:
        raise HTTPException(status_code=404, detail=f"post not found: {slug}")
    return post


@router.put("/posts/{slug}", response_model=Post, dependencies=[])
async def update_post(slug: str, post: Post):
    """更新/创建文章 —— 需要 X-Admin-Token header。"""
    require_admin()  # 失败抛 403/503

    if post.slug != slug:
        raise HTTPException(
            status_code=400,
            detail=f"slug mismatch: path={slug} body={post.slug}",
        )

    storage = get_storage()
    await storage.save_post(post)
    return post


@router.delete("/posts/{slug}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(slug: str):
    """删除文章 —— 需要 X-Admin-Token header。回收站机制 v2 再加。"""
    require_admin()

    storage = get_storage()
    deleted = await storage.delete_post(slug)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"post not found: {slug}")
    return None
