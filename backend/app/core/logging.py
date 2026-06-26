"""统一日志配置 —— 在 lifespan 启动时被 main.py 调用。"""

from __future__ import annotations

import logging
import sys


def setup_logging(level: str = "INFO") -> None:
    """
    配置根 logger。

    - 输出到 stdout(HF Spaces / Docker 会捕获容器日志)
    - 格式:时间 + 级别 + 名称 + 消息
    - 屏蔽掉 uvicorn 自带的 access log(我们用 print 替代,或保持默认)
    """
    numeric_level = getattr(logging, level.upper(), logging.INFO)

    root = logging.getLogger()
    # 幂等:重复启动(lifespan 多次)时先清掉旧 handler
    for h in list(root.handlers):
        root.removeHandler(h)

    handler = logging.StreamHandler(stream=sys.stdout)
    handler.setFormatter(
        logging.Formatter(
            fmt="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S",
        )
    )
    root.addHandler(handler)
    root.setLevel(numeric_level)

    # 第三方库降噪
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("httpcore").setLevel(logging.WARNING)
    logging.getLogger("urllib3").setLevel(logging.WARNING)
    logging.getLogger("multipart").setLevel(logging.WARNING)
