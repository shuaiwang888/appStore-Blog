# appStore-Blog AI Backend

FastAPI 后端 —— 接收前端请求，调用 **minimax 大模型** 自动生成博客，并持久化到 **HF Buckets**（或本地兜底）。

---

## ✨ 端点

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| `GET` | `/api/health` | 健康检查（含 storage mode + LLM 状态） | 无 |
| `GET` | `/api/posts` | 列出文章摘要（按 `createdAt` 倒序） | 无 |
| `GET` | `/api/posts/{slug}` | 获取单篇完整内容 | 无 |
| `PUT` | `/api/posts/{slug}` | 创建/更新文章 | `X-Admin-Token` |
| `DELETE` | `/api/posts/{slug}` | 删除文章 | `X-Admin-Token` |
| `POST` | `/api/generate` | AI 生成博客（SSE 流式） | 无 |
| `POST` | `/api/generate/publish` | AI 生成并直接发布 | `X-Admin-Token` |

API 文档：`http://localhost:7860/docs`

---

## 🚀 快速开始

```bash
# 1. 准备 Python 3.12 环境
python3.12 -m venv .venv
source .venv/bin/activate

# 2. 安装依赖
pip install -r requirements.txt

# 3. 复制 env 并填 minimax key
cp .env.example .env
# 编辑 .env，至少填 MINIMAX_API_KEY

# 4. 启动
uvicorn app.main:app --reload --port 7860
```

访问：
- `http://localhost:7860/api/health` — 健康检查
- `http://localhost:7860/docs` — Swagger UI
- `http://localhost:7860/api/posts` — 文章列表

---

## 🔑 环境变量

| 变量 | 必填 | 默认 | 说明 |
|---|---|---|---|
| `MINIMAX_API_KEY` | ✅（要 AI） | 空 | minimax 大模型 API key。**留空时 `/api/generate` 返回 mock 数据** |
| `MINIMAX_BASE_URL` | | `https://api.minimax.chat/v1` | OpenAI 兼容端点 |
| `MINIMAX_TEXT_MODEL` | | `minimax-text-01` | 文本模型名 |
| `MINIMAX_MAX_TOKENS` | | `4096` | 单次生成最大 token |
| `HF_TOKEN` | | 空 | HF write token。**留空降级到本地 `./data/posts/`** |
| `HF_BUCKET` | | 空 | HF Buckets 名称（先在 https://huggingface.co/buckets 创建） |
| `ADMIN_TOKEN` | | 空 | **必填**才能用 PUT/DELETE/POST /generate/publish；与前端 `VITE_ADMIN_TOKEN` 一致 |
| `CORS_ORIGINS` | | GitHub Pages + localhost | JSON 数组 或 逗号分隔字符串 |
| `LOG_LEVEL` | | `INFO` | DEBUG / INFO / WARNING / ERROR |
| `POSTS_DIR` | | `/data/posts` 或 `./data/posts` | 本地兜底目录 |

完整示例见 `.env.example`。

---

## 🏗️ 架构

```
浏览器
  ↓ fetch (X-Admin-Token: <token> 仅写操作)
FastAPI (uvicorn :7860)
  ├─ /api/posts/*     ← CRUD（鉴权 + 校验）
  ├─ /api/generate    ← SSE 流式
  │     ├─ services/crawler.py  (URL → 正文)
  │     ├─ services/parser.py   (文档 → 文本)
  │     ├─ services/llm.py      (minimax OpenAI 兼容)
  │     └─ services/storage.py  (落盘 / 读)
  └─ /api/health
        ↓
  HF Buckets `appStoreQAQ/appStore-Blog-AI-storage/posts/*.json`
  (HF Space 内挂载点 /data/)
        ↓ fallback
  本地 ./data/posts/*.json
```

### 存储策略

- 配置 `HF_TOKEN` + `HF_BUCKET` → 读写 **HF Buckets**（S3 兼容，永久持久化）
- 否则 → 写入本地 `data/posts/`（HF Space 重启会丢；本地 dev 没事）
- 列表/详情自动从对应存储读，对前端完全透明

---

## 🧪 测试

```bash
# 健康检查
curl http://localhost:7860/api/health

# 列表
curl http://localhost:7860/api/posts

# AI 生成（流式 SSE）
curl -N -X POST http://localhost:7860/api/generate \
  -H "Content-Type: application/json" \
  -d '{"text":"对比 React Server Components 和传统 SSR","language":"auto"}'

# 创建/更新文章（需要 admin token）
curl -X PUT http://localhost:7860/api/posts/my-first-post \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: your-secret" \
  -d @post.json
```

---

## 🚢 部署到 Hugging Face Space

1. 在 https://huggingface.co/new-space 创建 Space（**Docker SDK**，name = `appStore-Blog-AI`）
2. 在仓根目录跑：
   ```bash
   cd /Users/appstore/AI-Code/提升项目/appStore-Blog
   HF_TOKEN=hf_xxx bash backend/scripts/deploy-to-hf-space.sh
   ```
3. Space 会自动构建（~3 分钟），健康检查通过后即可访问：
   `https://appstoreqaq-appstore-blog-ai.hf.space`

**Space secrets**（在 https://huggingface.co/spaces/appStoreQAQ/appStore-Blog-AI/settings 配）：
- `MINIMAX_API_KEY`
- `HF_TOKEN`（如果用 Buckets）
- `HF_BUCKET`
- `ADMIN_TOKEN`
- `CORS_ORIGINS`（生产值：`["https://shuaiwang888.github.io"]`）

---

## 🪪 License

MIT © appStoreQAQ
