"""文档解析:PDF / DOCX / MD / TXT → 纯文本。"""

from __future__ import annotations

import logging
import os

log = logging.getLogger(__name__)


async def parse_document(path: str, max_chars: int = 24000) -> str:
    """
    解析文档为纯文本。
    - path: 文件路径(本地)或 URL
    - 支持: pdf / docx / md / txt / markdown
    """
    if path.startswith(("http://", "https://")):
        # 下载到临时
        import httpx
        import tempfile

        async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
            r = await client.get(path)
            r.raise_for_status()
            content = r.content
        suffix = _guess_suffix(path)
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as f:
            f.write(content)
            tmp_path = f.name
        try:
            return _parse_local(tmp_path, max_chars)
        finally:
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
    else:
        return _parse_local(path, max_chars)


def _guess_suffix(path: str) -> str:
    name = path.lower().split("?")[0].split("#")[0]
    for ext in (".pdf", ".docx", ".md", ".markdown", ".txt"):
        if name.endswith(ext):
            return ext
    return ".bin"


def _parse_local(path: str, max_chars: int) -> str:
    suffix = _guess_suffix(path)
    try:
        if suffix == ".pdf":
            return _parse_pdf(path, max_chars)
        if suffix == ".docx":
            return _parse_docx(path, max_chars)
        if suffix in (".md", ".markdown"):
            return _parse_md(path, max_chars)
        if suffix == ".txt":
            with open(path, "r", encoding="utf-8", errors="replace") as f:
                return f.read()[:max_chars]
        # 未知格式,按纯文本兜底
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read()[:max_chars]
    except Exception as e:
        log.exception("文档解析失败 %s: %s", path, e)
        raise RuntimeError(f"文档解析失败: {e}") from e


def _parse_pdf(path: str, max_chars: int) -> str:
    from pypdf import PdfReader

    reader = PdfReader(path)
    out = []
    total = 0
    for i, page in enumerate(reader.pages):
        try:
            txt = page.extract_text() or ""
        except Exception:
            txt = ""
        if not txt:
            continue
        out.append(f"--- page {i + 1} ---\n{txt}")
        total += len(txt)
        if total >= max_chars:
            break
    return "\n\n".join(out)[:max_chars]


def _parse_docx(path: str, max_chars: int) -> str:
    from docx import Document

    doc = Document(path)
    out = []
    total = 0
    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            continue
        out.append(t)
        total += len(t)
        if total >= max_chars:
            break
    return "\n\n".join(out)[:max_chars]


def _parse_md(path: str, max_chars: int) -> str:
    """MD 文件:保留原文(markdown 语法对大模型也是可读的)。"""
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()[:max_chars]
