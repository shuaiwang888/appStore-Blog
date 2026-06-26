# HuggingFace Spaces Docker image — appStore-Blog AI Backend
FROM python:3.12-slim

LABEL org.opencontainers.image.title="appstore-blog-ai"
LABEL org.opencontainers.image.description="AI-driven blog generator backend (minimax + HF Buckets)"
LABEL org.opencontainers.image.licenses="MIT"

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DATA_DIR=/data \
    POSTS_DIR=/data/posts

# System deps: curl for HEALTHCHECK, lxml/fasttext 编译工具
RUN apt-get update && apt-get install -y --no-install-recommends \
        curl \
        build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY data ./data

# /data 是 HF Spaces 持久卷(free tier 重启后保留)
RUN mkdir -p /data/posts

HEALTHCHECK --interval=60s --timeout=5s --start-period=20s --retries=3 \
    CMD curl -f http://localhost:7860/api/health || exit 1
EXPOSE 7860

# --workers 1: AI 生成是 IO 密集型但单进程足够,避免并发写 Buckets 冲突
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860", \
     "--workers", "1", "--proxy-headers", "--forwarded-allow-ips", "*"]
