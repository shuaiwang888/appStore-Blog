"""minimax 大模型调用封装 —— OpenAI 兼容 SDK + 结构化 Prompt。"""

from __future__ import annotations

import json
import logging
import re
from typing import AsyncIterator, Literal, Optional

from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionChunk

from ..config import settings
from ..models import Block, BlockMeta, BlockType, Post, PostSource

log = logging.getLogger(__name__)

# ──────────────────────── System Prompt ────────────────────────

SYSTEM_PROMPT = """你是一位技术博主,擅长把复杂的技术主题拆解成结构清晰、可读性强的博客文章。

# 你的输出

- **必须**输出严格合法的 JSON,不要输出任何 JSON 之外的文字、不要用 ```json 包裹。
- JSON schema 如下:
{
  "title": "<文章标题,30字以内>",
  "excerpt": "<1-2 句摘要,80-150 字>",
  "coverImage": "<封面图描述(用于 AI 生图 prompt),可以留空>",
  "tags": ["标签1", "标签2", "标签3-5 个"],
  "category": "<tech | note | review | life 之一>",
  "readingTimeMin": <估算阅读时长(分钟),3-15 之间>,
  "blocks": [
    { "type": "h2", "content": "二级标题" },
    { "type": "h3", "content": "三级标题" },
    { "type": "text", "content": "段落正文,自然分句" },
    { "type": "code", "content": "代码内容", "meta": { "language": "typescript" } },
    { "type": "mermaid", "content": "mermaid 图源码" },
    { "type": "list", "content": "项目1\\n项目2\\n项目3", "meta": { "ordered": false } },
    { "type": "quote", "content": "引用内容" },
    { "type": "image", "content": "", "meta": { "alt": "图说", "src": "占位 URL", "caption": "可选说明" } }
  ]
}

# 写作要求

1. **结构清晰**:用 h2/h3 划分章节,3-6 个章节为宜。
2. **代码示例**:涉及技术点时必须有 1-3 段可运行代码,用 ```mermaid 画 1 个架构/流程图。
3. **可读性**:段落不宜过长,关键术语加粗 (用 **term**)。
4. **输出语言**:{language_hint}
5. **Mermaid 图**:语法要正确(常见错误:箭头方向、子图语法),失败的风险高时改用代码示例替代。
6. **真实性**:不要编造具体数据/API 名/库名,不确定就用 "比如"、"例如" 带过。
7. **长度**:总字数 1500-3500 字之间。

# 素材

用户提供的素材可能包含:文本描述、URL 抓取的网页正文、图片(多模态理解)、文档解析的文本。
请基于素材的核心信息写,不要堆砌素材原文,要二次加工。"""


def _language_hint(lang: str) -> str:
    if lang == "zh":
        return "中文(简体)。术语可保留英文(如 React、API)。"
    if lang == "en":
        return "English. Use technical terms directly."
    return "auto-detect:跟随用户输入素材的主要语言。如果混合,以占比最多的语言为主,关键术语保留英文。"


# ──────────────────────── Prompt 拼接 ────────────────────────

def _build_user_message(text: Optional[str], url_content: Optional[str],
                        doc_chunks: list[str], image_descriptions: list[str],
                        language: str) -> str:
    parts = []
    if text:
        parts.append(f"## 用户主题/描述\n\n{text.strip()}")
    if url_content:
        parts.append(f"## 参考:URL 抓取的网页正文\n\n{url_content[:6000]}")
    for i, chunk in enumerate(doc_chunks):
        parts.append(f"## 参考:文档 #{i + 1}\n\n{chunk[:4000]}")
    for i, desc in enumerate(image_descriptions):
        parts.append(f"## 参考:图片 #{i + 1} 描述\n\n{desc}")
    if not parts:
        parts.append("(用户未提供素材,请基于你的知识写一篇通用的技术博客)")
    return "\n\n---\n\n".join(parts)


# ──────────────────────── LLM Client ────────────────────────

def _get_client() -> AsyncOpenAI:
    return AsyncOpenAI(
        api_key=settings.minimax_api_key.get_secret_value(),
        base_url=settings.minimax_base_url,
        timeout=settings.minimax_timeout_sec,
    )


def _detect_language(text: str) -> str:
    """简单启发式:中文字符 > 30% 视为 zh,否则 en。"""
    if not text:
        return "en"
    sample = text[:500]
    chinese = sum(1 for c in sample if "\u4e00" <= c <= "\u9fff")
    ratio = chinese / max(len(sample), 1)
    return "zh" if ratio > 0.15 else "en"


# ──────────────────────── JSON 解析容错 ────────────────────────

def _extract_json(text: str) -> dict:
    """从模型输出中提取 JSON(允许首尾杂讯、Markdown 包裹)。"""
    text = text.strip()
    # 去 ```json ... ``` 包裹
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if m:
        text = m.group(1)
    # 找第一个 { 到最后一个 }
    if not text.startswith("{"):
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            text = text[start : end + 1]
    return json.loads(text)


# ──────────────────────── Post 构造 ────────────────────────

def _to_post(parsed: dict, source: PostSource, slug_hint: str) -> Post:
    from datetime import datetime, timezone

    blocks_raw = parsed.get("blocks") or []
    blocks: list[Block] = []
    for b in blocks_raw:
        try:
            bt = b.get("type")
            if bt not in ("h2", "h3", "text", "code", "image", "mermaid", "quote", "list"):
                continue
            meta_dict = b.get("meta") or {}
            meta = BlockMeta(**{k: v for k, v in meta_dict.items()
                                 if k in BlockMeta.model_fields})
            blocks.append(Block(type=bt, content=str(b.get("content", "")), meta=meta or None))
        except Exception as e:
            log.warning("跳过非法 block: %s | err=%s", b, e)

    return Post(
        slug=slug_hint,
        title=str(parsed.get("title", "untitled")).strip()[:200],
        excerpt=str(parsed.get("excerpt", "")).strip()[:500],
        coverImage=(parsed.get("coverImage") or None),
        tags=[str(t).strip() for t in (parsed.get("tags") or [])][:8],
        category=parsed.get("category") if parsed.get("category") in ("tech", "note", "review", "life") else "tech",
        readingTimeMin=max(3, min(int(parsed.get("readingTimeMin") or 5), 60)),
        createdAt=datetime.now(timezone.utc).isoformat(),
        blocks=blocks,
        source=source,
        author="appStoreQAQ",
    )


def _slugify(title: str, prefix: str = "post") -> str:
    """从标题生成 slug。"""
    s = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    s = s[:80].rstrip("-")
    return s or f"{prefix}-{int.from_bytes(b'x', 'big') & 0xfffff}"


# ──────────────────────── 主入口:流式生成 ────────────────────────

async def stream_generate(
    text: Optional[str],
    url: Optional[str],
    doc_chunks: list[str],
    image_descriptions: list[str],
    language: str,
    slug_hint: Optional[str] = None,
) -> AsyncIterator[str]:
    """
    流式生成博客 —— 每个 SSE chunk 是部分 JSON 字符串(供前端拼接)。
    最终事件 [DONE] 表示完成。

    注:这里简化实现 —— 我们让大模型完整输出 JSON(单次 chat),
    然后把整个 JSON 切成小块流式推送给前端,前端拼接后 parse。
    优点:实现简单、JSON 永远合法;
    缺点:延迟较高(等完整响应才开始流)。
    v2 可以改 streaming parse + schema 约束。
    """
    if not settings.is_llm_enabled():
        # 本地兜底:返回 mock 数据
        yield json.dumps({"_mock": True, "_message": "minimax API key 未配置,返回 demo 数据"}, ensure_ascii=False)
        return

    lang = language
    if lang == "auto":
        # 基于输入主语言检测
        sample = (text or "") + " " + (doc_chunks[0] if doc_chunks else "")
        lang = _detect_language(sample)

    sys_prompt = SYSTEM_PROMPT.format(language_hint=_language_hint(lang))
    user_msg = _build_user_message(text, None, doc_chunks, image_descriptions, lang)

    client = _get_client()
    try:
        resp = await client.chat.completions.create(
            model=settings.minimax_text_model,
            messages=[
                {"role": "system", "content": sys_prompt},
                {"role": "user", "content": user_msg},
            ],
            temperature=0.7,
            max_tokens=settings.minimax_max_tokens,
            stream=False,  # 先非流式拿完整 JSON,再切块流推
        )
    except Exception as e:
        log.exception("minimax 调用失败")
        raise RuntimeError(f"minimax API error: {e}") from e

    content = (resp.choices[0].message.content or "").strip()
    try:
        parsed = _extract_json(content)
    except json.JSONDecodeError as e:
        log.error("JSON 解析失败: %s\n原始输出:\n%s", e, content[:500])
        raise RuntimeError(f"模型输出不是合法 JSON: {e}") from e

    # 决定 slug
    title = str(parsed.get("title", "untitled")).strip()
    slug = slug_hint or _slugify(title)

    # 决定 source
    if url and not text:
        src = PostSource(type="url", ref=url)
    elif doc_chunks and not text:
        src = PostSource(type="doc", ref=f"{len(doc_chunks)} document(s)")
    elif image_descriptions and not text:
        src = PostSource(type="image", ref=f"{len(image_descriptions)} image(s)")
    else:
        src = PostSource(type="topic", ref=(text or "")[:200])

    post = _to_post(parsed, src, slug)

    # 切块流推(每块 ~80 字符)
    full = post.model_dump_json()
    chunk_size = 80
    for i in range(0, len(full), chunk_size):
        yield full[i : i + chunk_size]


async def generate_once(
    text: Optional[str],
    url: Optional[str],
    doc_chunks: list[str],
    image_descriptions: list[str],
    language: str,
    slug_hint: Optional[str] = None,
) -> Post:
    """一次性生成(非流式,内部 stream 后 join)。"""
    buf = []
    async for piece in stream_generate(text, url, doc_chunks, image_descriptions, language, slug_hint):
        buf.append(piece)
    full = "".join(buf)
    parsed = json.loads(full)
    return Post.model_validate(parsed)
