# appStore-Blog · AI Driven

一个**会自己写文章的极客博客**——输入一段话/URL/图片/文档，minimax 大模型自动生成含文字、流程图、代码块的完整博客。

> **Phase 1 已就绪**：前端骨架 + 炫酷 UI + 在线编辑（仅作者）+ 命令面板 + Mermaid 流程图。  
> 后端（`appStore-Blog-AI/`）将在 Phase 2 接入，先用 mock 数据跑通。

**线上地址**：<https://shuaiwang888.github.io/appStore-Blog/>

---

## ✨ 特性

- ⚡ **Vite 8 + React 19 + TypeScript 6** — 极速冷启动（~300ms）与构建（~400ms）
- 🎨 **Tailwind CSS 4**（CSS-first 配置）— 暗色主题，**青蓝 `#00d9ff`** 主强调色（区别于 Personal-Resume 的薄荷绿）
- 🎬 **Framer Motion 12** — 滚动入场、磁性按钮、粒子背景交互、打字机
- 🎯 **命令面板** — ⌘K 全局搜索（标题/标签/正文/页面）
- ✨ **Canvas 粒子背景** — 鼠标交互扰动 + 粒子间连线
- 📝 **Mermaid 流程图** — Markdown 内嵌 `mermaid` 代码块自动渲染
- 🖊 **作者在线编辑** — 仅作者可见编辑入口；⌘S 保存；草稿自动存 localStorage
- 🌗 **主题切换** — 暗色默认 + 浅色适配
- ♿ **可访问性** — `prefers-reduced-motion` 自动降级、键盘焦点环、语义化标签
- 📦 **精简依赖** — 13 个 production dep，无 ESLint/PostCSS

---

## 🏗️ 架构

**Monorepo 单仓**——前端在顶层，后端在 `backend/` 子目录。部署用同一个 GitHub Actions 同时构建两端。

```
/Users/appstore/AI-Code/提升项目/appStore-Blog/   ← 单仓
├── src/                       ← React 前端源码（部署到 GitHub Pages）
├── public/                    ← 静态资源
├── index.html / vite.config.ts / package.json / tsconfig.json
├── .github/workflows/deploy.yml
├── plan.md / README.md
│
└── backend/                   ← FastAPI 后端（部署到 Hugging Face Spaces）
    ├── app/
    │   ├── main.py            ← FastAPI 入口 + CORS + lifespan
    │   ├── config.py          ← pydantic-settings（minimax/HF Buckets/ADMIN_TOKEN）
    │   ├── models.py          ← Pydantic schemas（与前端 schemas.ts 对齐）
    │   ├── routes/
    │   │   ├── generate.py    ← POST /api/generate（SSE 流式）
    │   │   └── posts.py       ← GET/PUT/DELETE /api/posts[/{slug}]
    │   ├── services/
    │   │   ├── llm.py         ← minimax OpenAI 兼容 SDK + 结构化 Prompt + 语言检测
    │   │   ├── crawler.py     ← URL 抓取（trafilatura + bs4 fallback）
    │   │   ├── parser.py      ← PDF/DOCX/MD/TXT 解析
    │   │   └── storage.py     ← HF Buckets + 本地文件系统兜底
    │   └── core/
    │       ├── auth.py        ← X-Admin-Token 校验
    │       └── logging.py
    ├── data/posts/            ← 本地兜底（HF Space 走 /data/posts 持久卷）
    ├── scripts/deploy-to-hf-space.sh
    ├── Dockerfile
    ├── requirements.txt
    └── README.md              ← backend 详细文档（环境变量、HF Space 配置）
```

**端到端链路**：

```
浏览器 → shuaiwang888.github.io/appStore-Blog/  (静态 SPA)
       ↓ fetch (X-Admin-Token: <token> 仅作者)
       ↓
HF Space appstoreqaq-appstore-blog-ai.hf.space  (FastAPI + minimax)
       ↓ 流式 SSE
       ↓
HF Buckets appStoreQAQ/appStore-Blog-Data/posts/<slug>.json  (JSON 归档)
       ↑ GET /api/posts 列表聚合
       ↑
浏览器 渲染 Markdown + Mermaid + 代码高亮
```

---

## 🚀 快速开始

### 前端开发

```bash
# 1. 安装前端依赖
npm install

# 2. 复制 env
cp .env.example .env.local

# 3. 启动 dev server — http://localhost:5174
npm run dev

# 4. 生产构建 — 输出到 dist/
npm run build

# 5. 本地预览构建产物 — http://localhost:4174
npm run preview
```

### 后端开发

```bash
# 1. 准备 Python 3.12 环境
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 2. 复制 env
cp .env.example .env

# 3. 启动 uvicorn — http://localhost:7860
#    /docs 是 Swagger UI,/api/health 是健康检查
uvicorn app.main:app --reload --port 7860
```

### 一键本地联调

```bash
# Terminal 1: 起后端
cd backend && uvicorn app.main:app --reload --port 7860

# Terminal 2: 起前端（.env.local 设 VITE_API_BASE=http://localhost:7860）
npm run dev
```

### 前端环境变量

复制 `.env.example` 为 `.env.local`：

```env
# 联系方式（不入仓）
VITE_PUBLIC_EMAIL=you@example.com
VITE_PUBLIC_PHONE=+86-1XX-XXXX-XXXX

# 后端 base URL（本地留空 = 走 mock 数据）
VITE_API_BASE=http://localhost:7860

# 作者鉴权 Token（与 HF Space ADMIN_TOKEN 保持一致）
VITE_ADMIN_TOKEN=your-shared-secret-token
```

### 后端环境变量

见 [`backend/README.md`](./backend/README.md) 或 `backend/.env.example`。关键项：

- `MINIMAX_API_KEY` — 大模型 API key（必填才能调 AI 生成）
- `HF_TOKEN` + `HF_BUCKET` — HF Buckets 写入（留空降级到本地）
- `ADMIN_TOKEN` — 与前端 `VITE_ADMIN_TOKEN` 一致

> **开发者提示**：在浏览器 console 临时开启作者模式：
> ```js
> sessionStorage.setItem('blog:is-author', '1')
> sessionStorage.setItem('blog:admin-token', '你的token')
> location.reload()
> ```

---

## 🎨 设计系统

| Token | 值 | 用途 |
|---|---|---|
| `--color-bg-base` | `#0a0a0f` | 全站底色（暗） |
| `--color-bg-surface` | `#111118` | 卡片底色 |
| `--color-accent` | `#00d9ff` | **青蓝主强调色** |
| `--color-accent-magenta` | `#ff006e` | 警示/霓虹辅色 |
| `--color-accent-amber` | `#ffb800` | 高亮/未保存提示 |
| `--font-display` | Space Grotesk | 标题 |
| `--font-sans` | Inter | 正文 |
| `--font-mono` | JetBrains Mono | 代码/标签/数字 |

所有 token 在 `src/index.css` 的 `@theme` 中声明。

---

## 📝 开发路线图

- [x] **Phase 1 · 前端骨架 + 炫酷 UI** ✅
  - [x] 项目配置（Vite/Tailwind/TS）+ 路由 + 主题
  - [x] 首页 Hero（粒子 + 打字机）+ 文章卡片 + Stats
  - [x] 文章列表（搜索/分类/标签筛选）
  - [x] 文章详情（Markdown + Mermaid + 代码高亮 + TOC + 进度条）
  - [x] AI 生成器 UI（输入区 + 实时预览 + 流式）
  - [x] 作者在线编辑（仅作者可见 + ⌘S + 草稿）
  - [x] ⌘K 命令面板
  - [x] 关于页 + 404 页

- [x] **Phase 2 · 后端 + AI** ✅
  - [x] `backend/` 目录（FastAPI + minimax）
  - [x] SSE 流式 `/api/generate`
  - [x] URL 抓取（trafilatura）+ 文档解析（PDF/DOCX/MD）
  - [x] HF Buckets 读写（huggingface_hub SDK）+ 本地兜底
  - [x] CORS 白名单 + X-Admin-Token 鉴权
  - [x] Docker 镜像 + HF Space 部署脚本
  - [ ] minimax API 实际联调（需要 MINIMAX_API_KEY）

- [ ] **Phase 3 · 部署 + 联调**
  - [ ] GitHub Actions 部署验证（前端 + 后端同步）
  - [ ] HF Space 部署验证（`appstoreqaq-appstore-blog-ai`）
  - [ ] 端到端 AI 生成 → 发布 流程跑通
  - [ ] HF Bucket 创建 + write token 注入

- [ ] **Phase 4 · 打磨**
  - [ ] 埋点（复用 Personal-Resume 模式）
  - [ ] SEO（meta / OG / sitemap）
  - [ ] 移动端适配 + Lighthouse 调优

---

## 🪪 License

MIT © appStoreQAQ
