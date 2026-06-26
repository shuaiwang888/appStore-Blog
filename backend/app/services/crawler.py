"""URL 抓取 —— 用 trafilatura 提取正文,失败降级到 beautifulsoup。"""

from __future__ import annotations

import logging

import httpx

log = logging.getLogger(__name__)


async def fetch_url(url: str, max_chars: int = 16000, timeout: float = 20.0) -> str:
    """
    抓取 URL 正文。返回纯文本,失败抛 RuntimeError。

    优先用 trafilatura(更准),fallback 到 beautifulsoup。
    """
    if not url.startswith(("http://", "https://")):
        raise ValueError(f"URL 必须以 http/https 开头: {url}")

    async with httpx.AsyncClient(
        timeout=timeout,
        follow_redirects=True,
        headers={"User-Agent": "appStore-Blog-AI/0.1 (+https://huggingface.co/appStoreQAQ)"},
    ) as client:
        try:
            r = await client.get(url)
            r.raise_for_status()
        except httpx.HTTPError as e:
            raise RuntimeError(f"URL 抓取失败 {url}: {e}") from e

        html = r.text

    # 1) 优先 trafilatura
    try:
        import trafilatura

        text = trafilatura.extract(
            html,
            include_comments=False,
            include_tables=True,
            no_fallback=False,
            favor_precision=True,
        )
        if text and len(text.strip()) > 100:
            return text[:max_chars]
    except Exception as e:
        log.warning("trafilatura 失败,降级到 bs4: %s", e)

    # 2) fallback: beautifulsoup
    try:
        from bs4 import BeautifulSoup

        soup = BeautifulSoup(html, "html.parser")
        for tag in soup(["script", "style", "noscript", "iframe"]):
            tag.decompose()
        text = soup.get_text(separator="\n", strip=True)
        if text:
            return text[:max_chars]
    except Exception as e:
        log.exception("bs4 失败: %s", e)

    raise RuntimeError(f"无法从 URL 提取正文: {url}")
