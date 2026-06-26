"""Pydantic-Settings 配置 —— 敏感值走 SecretStr。"""

from __future__ import annotations

import json
from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ───── 基础 ─────
    env: Literal["dev", "staging", "prod"] = "prod"
    app_name: str = "appstore-blog-ai"
    app_port: int = 7860  # HF Space 硬性约定
    log_level: str = "INFO"

    # ───── minimax LLM ─────
    minimax_api_key: SecretStr = Field(default=SecretStr(""))
    minimax_base_url: str = "https://api.minimax.chat/v1"  # OpenAI 兼容端点
    minimax_text_model: str = "minimax-text-01"
    minimax_vision_model: str = "minimax-vision-01"  # 多模态
    minimax_timeout_sec: int = 120
    minimax_max_tokens: int = 4096

    # ───── 持久化：HF Buckets（可选）+ 本地兜底 ─────
    # 没有 bucket 配置时,降级到本地 ./data/posts/
    hf_token: SecretStr = Field(default=SecretStr(""))
    # Bucket 名,完整 repo_id 形式: <user>/<bucket>
    # 用户 2026-06-26 确认: appStoreQAQ/appStore-Blog-AI-storage (Read & Write)
    # 在 HF Space 容器内挂载点为 /data/
    hf_bucket: str = ""  # e.g. "appStoreQAQ/appStore-Blog-AI-storage"
    hf_endpoint_url: str = ""  # 留空走 huggingface_hub 默认

    # ───── CORS ─────
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "https://shuaiwang888.github.io",
            "http://localhost:5173",
            "http://localhost:5174",  # appStore-Blog dev
            "http://localhost:4174",
        ]
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _parse_origins(cls, v):
        if isinstance(v, str):
            v = v.strip()
            if not v:
                return []
            if v.startswith("["):
                return json.loads(v)
            return [o.strip() for o in v.split(",") if o.strip()]
        if isinstance(v, list):
            return v
        raise ValueError(f"cors_origins must be str (JSON/CSV) or list, got {type(v)}")

    # ───── 鉴权 ─────
    admin_token: SecretStr = Field(default=SecretStr(""))  # X-Admin-Token 校验值

    # ───── 派生 ─────
    def is_persist_enabled(self) -> bool:
        """是否有 HF Buckets 写入能力。"""
        return bool(self.hf_token.get_secret_value() and self.hf_bucket)

    def is_llm_enabled(self) -> bool:
        """是否配置了 minimax API key。"""
        return bool(self.minimax_api_key.get_secret_value())

    @property
    def posts_dir(self) -> str:
        """本地兜底:文章 JSON 存放目录。"""
        import os
        env_dir = os.environ.get("POSTS_DIR")
        if env_dir:
            return env_dir
        # HF Spaces 持久卷
        if os.path.isdir("/data"):
            return "/data/posts"
        return "./data/posts"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
