"""X-Admin-Token 软鉴权 —— 与前端 VITE_ADMIN_TOKEN 保持一致。"""

from __future__ import annotations

from fastapi import Header, HTTPException, status

from ..config import settings


def require_admin(
    x_admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
) -> bool:
    """
    校验 X-Admin-Token header。

    返回 True 表示通过。
    - 未配置 admin_token:所有写操作都拒绝
    - 配置了但 header 缺失/不匹配:403
    """
    expected = settings.admin_token.get_secret_value()
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="admin token not configured on server",
        )
    if not x_admin_token or x_admin_token != expected:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="invalid or missing X-Admin-Token",
        )
    return True


def is_admin_requested(
    x_admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
) -> bool:
    """非阻断性校验 —— 仅判断,用于 read 端点的可选作者视图。"""
    expected = settings.admin_token.get_secret_value()
    return bool(expected and x_admin_token and x_admin_token == expected)
