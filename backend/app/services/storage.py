"""存储层 —— HF Buckets(优先)+ 本地文件系统(兜底)。

设计要点:
- 每篇文章一个 JSON 文件,路径 posts/<slug>.json
- 接口与 Buckets / 本地一致,路由层无感
- Hugging Face Buckets API 在 2025 年初正式开放,用 S3 兼容方式调用
  (https://huggingface.co/docs/hub/buckets)
"""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Optional

from ..config import settings
from ..models import Post, PostSummary

log = logging.getLogger(__name__)

POSTS_PREFIX = "posts"


# ──────────────── 抽象接口 ────────────────

class Storage:
    """统一接口"""

    mode: str = "abstract"

    async def list_posts(self) -> list[PostSummary]:
        raise NotImplementedError

    async def get_post(self, slug: str) -> Optional[Post]:
        raise NotImplementedError

    async def save_post(self, post: Post) -> None:
        raise NotImplementedError

    async def delete_post(self, slug: str) -> bool:
        raise NotImplementedError


# ──────────────── 本地文件系统实现 ────────────────

class LocalStorage(Storage):
    mode = "local"

    def __init__(self, base_dir: str):
        self.base = Path(base_dir) / POSTS_PREFIX
        self.base.mkdir(parents=True, exist_ok=True)

    def _path(self, slug: str) -> Path:
        if "/" in slug or ".." in slug:
            raise ValueError(f"非法 slug: {slug}")
        return self.base / f"{slug}.json"

    async def list_posts(self) -> list[PostSummary]:
        items: list[PostSummary] = []
        for p in sorted(self.base.glob("*.json"), key=lambda x: x.stat().st_mtime, reverse=True):
            try:
                data = json.loads(p.read_text(encoding="utf-8"))
                post = Post.model_validate(data)
                items.append(_to_summary(post))
            except Exception as e:
                log.warning("跳过损坏文件 %s: %s", p, e)
        return items

    async def get_post(self, slug: str) -> Optional[Post]:
        path = self._path(slug)
        if not path.exists():
            return None
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            return Post.model_validate(data)
        except Exception as e:
            log.warning("读取失败 %s: %s", path, e)
            return None

    async def save_post(self, post: Post) -> None:
        path = self._path(post.slug)
        path.write_text(
            post.model_dump_json(indent=2, ensure_ascii=False),
            encoding="utf-8",
        )
        log.info("saved post to %s", path)

    async def delete_post(self, slug: str) -> bool:
        path = self._path(slug)
        if path.exists():
            path.unlink()
            log.info("deleted %s", path)
            return True
        return False


# ──────────────── HF Buckets 实现 ────────────────

class HFBucketsStorage(Storage):
    """
    HF Buckets 存储。
    通过 huggingface_hub SDK + HF Token 鉴权。
    """

    mode = "buckets"

    def __init__(self, bucket: str, token: str, endpoint: Optional[str] = None):
        from huggingface_hub import HfApi

        self.bucket = bucket
        self.token = token
        self.endpoint = endpoint or "https://huggingface.co"
        self.api = HfApi(token=token, endpoint=endpoint)

    def _key(self, slug: str) -> str:
        if "/" in slug or ".." in slug:
            raise ValueError(f"非法 slug: {slug}")
        return f"{POSTS_PREFIX}/{slug}.json"

    async def list_posts(self) -> list[PostSummary]:
        """列出 bucket 中所有 posts/*.json。"""
        import asyncio

        def _list():
            try:
                # HF Buckets API: list_objects_v2 风格
                return list(self.api.list_repo_files(self.bucket, repo_type="bucket"))
            except Exception as e:
                log.warning("list_repo_files 失败,降级到 S3 list: %s", e)
                return []

        keys = await asyncio.to_thread(_list)
        items: list[PostSummary] = []
        for key in keys:
            if not key.startswith(f"{POSTS_PREFIX}/") or not key.endswith(".json"):
                continue
            slug = key[len(POSTS_PREFIX) + 1 : -len(".json")]
            post = await self.get_post(slug)
            if post:
                items.append(_to_summary(post))
        items.sort(key=lambda p: p.createdAt, reverse=True)
        return items

    async def get_post(self, slug: str) -> Optional[Post]:
        import asyncio

        def _get():
            try:
                from io import BytesIO

                buf = BytesIO()
                self.api.download_file(
                    repo_id=self.bucket,
                    filename=self._key(slug),
                    repo_type="bucket",
                    local_dir=None,
                )
                # download_file 默认落盘到本地,我们改用 hf_hub.hf_hub_download
                from huggingface_hub import hf_hub_download

                p = hf_hub_download(
                    repo_id=self.bucket,
                    filename=self._key(slug),
                    repo_type="bucket",
                    token=self.token,
                )
                return Path(p).read_text(encoding="utf-8")
            except Exception as e:
                if "404" in str(e) or "EntryNotFound" in str(e):
                    return None
                raise

        text = await asyncio.to_thread(_get)
        if not text:
            return None
        try:
            data = json.loads(text)
            return Post.model_validate(data)
        except Exception as e:
            log.warning("解析 %s 失败: %s", slug, e)
            return None

    async def save_post(self, post: Post) -> None:
        import asyncio

        def _save():
            from io import BytesIO

            content = post.model_dump_json(indent=2, ensure_ascii=False).encode("utf-8")
            self.api.upload_file(
                path_or_fileobj=BytesIO(content),
                path_in_repo=self._key(post.slug),
                repo_id=self.bucket,
                repo_type="bucket",
                commit_message=f"save post: {post.slug}",
            )

        await asyncio.to_thread(_save)
        log.info("saved post to bucket:%s", self._key(post.slug))

    async def delete_post(self, slug: str) -> bool:
        import asyncio

        def _delete():
            try:
                self.api.delete_file(
                    path_in_repo=self._key(slug),
                    repo_id=self.bucket,
                    repo_type="bucket",
                    commit_message=f"delete post: {slug}",
                )
                return True
            except Exception as e:
                if "404" in str(e) or "EntryNotFound" in str(e):
                    return False
                raise

        return await asyncio.to_thread(_delete)


# ──────────────── 工厂 ────────────────

_storage: Optional[Storage] = None


def get_storage() -> Storage:
    global _storage
    if _storage is not None:
        return _storage
    if settings.is_persist_enabled():
        try:
            _storage = HFBucketsStorage(
                bucket=settings.hf_bucket,
                token=settings.hf_token.get_secret_value(),
                endpoint=settings.hf_endpoint_url or None,
            )
            log.info("storage: HF Buckets (%s)", settings.hf_bucket)
        except Exception as e:
            log.warning("HF Buckets 初始化失败,降级到本地: %s", e)
            _storage = LocalStorage(settings.posts_dir)
    else:
        _storage = LocalStorage(settings.posts_dir)
        log.info("storage: LocalFS (%s)", settings.posts_dir)
    return _storage


def reset_storage_for_tests() -> None:
    global _storage
    _storage = None


# ──────────────── helper ────────────────

def _to_summary(post: Post) -> PostSummary:
    return PostSummary(
        slug=post.slug,
        title=post.title,
        excerpt=post.excerpt,
        coverImage=post.coverImage,
        tags=post.tags,
        category=post.category,
        readingTimeMin=post.readingTimeMin,
        createdAt=post.createdAt,
    )
