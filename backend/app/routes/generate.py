"""AI 生成路由 —— SSE 流式输出部分 JSON。"""

from __future__ import annotations

import asyncio
import json
import logging
from typing import AsyncIterator

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from ..core.auth import require_admin
from ..models import GenerateRequest, Post
from ..services.crawler import fetch_url
from ..services.llm import generate_once, stream_generate
from ..services.parser import parse_document
from ..services.storage import get_storage

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["generate"])


async def _gather_sources(req: GenerateRequest) -> tuple[str | None, list[str], list[str]]:
    """
    预处理用户素材:
    - URL → 抓取正文
    - files (URL/路径) → 下载并解析文档
    - 返回 (url_content, doc_chunks, image_descriptions)
    """
    url_content = None
    doc_chunks: list[str] = []
    image_descriptions: list[str] = []

    if req.url:
        try:
            url_content = await fetch_url(req.url)
        except Exception as e:
            log.warning("URL 抓取失败: %s", e)
            # 不致命,继续生成(模型可以基于其他素材或自身知识)

    for f in (req.files or [])[:10]:
        try:
            if f.lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".webp")):
                # 图片:暂不调用 vision 模型(避免多模态复杂性),
                # 用文件名作为描述,实际项目可改为直接传多模态模型
                image_descriptions.append(f"[图片 URL: {f}]")
                continue
            text = await parse_document(f)
            if text:
                doc_chunks.append(text)
        except Exception as e:
            log.warning("文档解析失败 %s: %s", f, e)

    return url_content, doc_chunks, image_descriptions


@router.post("/generate")
async def generate(req: GenerateRequest):
    """
    AI 生成博客(SSE 流式)。

    客户端(浏览器 EventSource 或 fetch reader)收到:
    data: <partial json>\n\n
    ...
    data: [DONE]\n\n

    注意:为简化,当前实现是先非流式调用模型拿到完整 JSON,
    然后切块流推。前端会看到完整 JSON 慢慢"打出"。
    v2 可以改成 streaming tool_calls + schema 约束。
    """
    if not req.text and not req.url and not req.files:
        raise HTTPException(
            status_code=400,
            detail="text / url / files 至少提供一个",
        )

    url_content, doc_chunks, image_descriptions = await _gather_sources(req)

    async def event_gen() -> AsyncIterator[str]:
        try:
            async for piece in stream_generate(
                text=req.text,
                url=req.url,
                doc_chunks=doc_chunks,
                image_descriptions=image_descriptions,
                language=req.language,
            ):
                yield f"data: {piece}\n\n"
                await asyncio.sleep(0)  # 让出事件循环
            yield "data: [DONE]\n\n"
        except Exception as e:
            log.exception("生成失败")
            err = json.dumps({"error": "generate_failed", "detail": str(e)}, ensure_ascii=False)
            yield f"data: {err}\n\n"

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # 禁用 nginx buffering
            "Connection": "keep-alive",
        },
    )


@router.post("/generate/publish", response_model=Post)
async def generate_and_publish(req: GenerateRequest):
    """
    AI 生成并直接发布 —— 需要 X-Admin-Token header。
    非流式,一次性返回完整 Post 并落盘。
    """
    require_admin()
    if not req.text and not req.url and not req.files:
        raise HTTPException(
            status_code=400,
            detail="text / url / files 至少提供一个",
        )

    url_content, doc_chunks, image_descriptions = await _gather_sources(req)
    post = await generate_once(
        text=req.text,
        url=req.url,
        doc_chunks=doc_chunks,
        image_descriptions=image_descriptions,
        language=req.language,
    )

    storage = get_storage()
    await storage.save_post(post)
    return post
