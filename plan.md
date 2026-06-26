# appStore-Blog · 个人博客项目 Plan

> 一个**炫酷科技感**的个人博客，前端 React + Vite 部署到 GitHub Pages，后端 FastAPI + minimax 大模型部署到 Hugging Face Space，支持"输入一段话/URL/图片/文档 → 自动生成一篇含文字、图片、流程图的博客"。

---

## 0. 项目定位（一句话）

> 给 **appStoreQAQ**（已有 Personal-Resume 作品集）配套一个**会自己写文章的**博客站，UI 走"程序员审美 + 终端/霓虹/粒子"风格，写文章这件事完全交给 minimax 大模型，前端只负责"炫酷地把内容展示出来"。
>
> **追加能力**：博客支持**作者在线编辑**——通过环境变量 Token 鉴权，只有作者（你自己）能进入编辑模式修改已发布文章，访客只读。

---

## 1. 三大硬性要求映射

| # | 你的要求 | 落地方案 |
|---|---|---|
| 1 | **React 前端 + GitHub Pages**，后端 **HF Space `appStoreQAQ/appStore-Blog-AI`** | 复用 Personal-Resume 的部署模式：`shuaiwang888.github.io/appStore-Blog/` ← → `appstoreqaq-appstore-blog-ai.hf.space`，CORS 白名单 github.io 域名 |
| 2 | **炫酷、科技感、程序员 UI** | Hero 区粒子/代码雨 + Terminal 组件 + 打字机 + Mermaid 流程图 + 代码高亮 + 霓虹光效 + ⌘K 命令面板 + 视差滚动 + 磁吸按钮；主题色 **青蓝 `#00d9ff`** |
| 3 | **大模型生成博客（minimax）** | 后端用 minimax OpenAI 兼容 SDK，多模态输入（文本/URL/图片/文档），结构化输出 `Post` JSON（标题/封面/正文 blocks 含 text/image/mermaid/code），流式推到前端；**输出语言跟随输入**自动判别（中/英/中英混排） |
| 4 | **存储用 Buckets（不是 Dataset）** | 用 **HF Buckets**（S3 兼容对象存储）——每篇文章一个 JSON 文件 `posts/<slug>.json`，封面/图片存 `assets/...`，后端用 `huggingface_hub` SDK 或 `boto3` 读写 |
| 5 | **在线编辑，仅作者可改** | 前端通过 `VITE_ADMIN_TOKEN` 环境变量判断作者身份，编辑入口只在 token 匹配时显示；后端 `PUT /api/posts/{slug}` 校验 `X-Admin-Token` header；编辑用内嵌 Markdown 编辑器（`@uiw/react-md-editor`）实时预览 |

---

## 2. 技术栈选型（2025-2026 主流 + 与 Personal-Resume 对齐）

### 2.1 前端（与 Personal-Resume 保持一致，0 学习成本）

| 类别 | 选型 | 理由 |
|---|---|---|
| 框架 | **React 19** | 与 Personal-Resume 一致；RSC 暂不引入，静态 SPA 即可 |
| 构建 | **Vite 8** | 冷启动 ~300ms，构建 ~400ms |
| 语言 | **TypeScript 6** | 强类型，复杂博客结构（Post/Block/Section）必备 |
| 样式 | **Tailwind CSS 4**（CSS-first） | 与 Personal-Resume 一致；`@theme` 集中放设计 token |
| 动画 | **Framer Motion 12** | 滚动入场 / 磁性按钮 / 数字滚动 / 移动端汉堡 |
| 图标 | **lucide-react** | 与 Personal-Resume 一致 |
| 路由 | **React Router 7** | 多页路由（首页/列表/详情/生成器/关于） |
| 状态 | **Zustand** | 主题切换、命令面板、阅读历史、编辑模式 |
| Markdown | **react-markdown + remark-gfm + rehype-highlight + rehype-mermaid** | 渲染 AI 输出的 Markdown，含 GFM 表格 / 代码高亮 / Mermaid 流程图 |
| 命令面板 | **cmdk** | ⌘K 全局搜索（标题/标签/正文） |
| 懒加载 | **react-intersection-observer** | 图片/卡片进入视口才加载 |
| 背景特效 | **ogl** 或 **@react-three/fiber + three.js**（轻量） | Hero 粒子背景 / 视差网格（**ogl 比 three.js 体积小 100×**，优先选它） |
| 编辑器 | **@uiw/react-md-editor** | 作者在线编辑模式用，含预览、工具栏、快捷键 |
| HTTP | **ky**（或 fetch 封装） | 带拦截器，统一注入 `X-Admin-Token` |
| 包管理 | **pnpm** | 行业标准 |
| 部署 | **GitHub Actions** → GitHub Pages | 与 Personal-Resume 一致 |

> **不引入**：Next.js（静态 SPA 够用，HF 后端不走 SSR）、shadcn/ui（与"自写炫酷 UI"冲突）、PostCSS（Tailwind 4 已废弃）、ESLint（单人项目不必要）

### 2.2 后端（与 Personal-Resume-Analytics 对齐）

| 类别 | 选型 | 理由 |
|---|---|---|
| 框架 | **FastAPI + uvicorn** | 与 Personal-Resume-Analytics 一致；流式响应原生支持（SSE） |
| LLM | **minimax OpenAI 兼容 SDK**（`openai` 包 + `base_url`） | minimax 提供 OpenAI 兼容接口；多模态模型可同时处理文本+图片 |
| URL 抓取 | **httpx + BeautifulSoup4 / trafilatura** | trafilatura 提取正文更干净 |
| 文档解析 | **pypdf / python-docx / markdown-it-py** | PDF / DOCX / MD 都能转文本喂给模型 |
| 图片处理 | **Pillow**（可选，缩略图/格式转换） | 减小入模体积 |
| 数据存储 | **HF Buckets**（S3 兼容对象存储） | 每篇文章一个 `posts/<slug>.json`，封面/图片存 `assets/...`；比 Dataset 灵活、不绑 schema |
| 配置 | **pydantic-settings** | 环境变量集中管理 |
| 部署 | **Docker** 镜像推到 HF Space（CPU basic 免费档） | 与 Personal-Resume-Analytics 一致 |
| CORS | **白名单 `https://shuaiwang888.github.io`** | 防止被盗用 |

### 2.3 目录结构（**Monorepo** —— 单仓前后端，2026-06-26 调整）

> 用户反馈：原计划是两个独立 Git 仓，但希望整合为一个。改为 **Monorepo**——前后端都在 `appStore-Blog/` 下，部署脚本同时处理两端。

```
/Users/appstore/AI-Code/提升项目/
│
└── appStore-Blog/                      ← 单仓根（GitHub: shuaiwang888/appStore-Blog）
    │                                    ← 顶层 = 前端（package.json / src/ / index.html / vite.config.ts）
    ├── src/                            ← React 前端源码
    │   ├── pages/                      ← HomePage / PostsListPage / PostDetailPage / AIGeneratorPage / AboutPage / NotFoundPage
    │   ├── components/
    │   │   ├── ui/                     ← MagneticButton / Reveal / Tag
    │   │   ├── effects/                ← ParticleField / Typewriter
    │   │   ├── blog/                   ← PostCard / MarkdownRenderer / CodeBlock / MermaidBlock / TOC / ReadingProgress
    │   │   ├── editor/                 ← PostEditor（@uiw/react-md-editor 包装）
    │   │   └── layout/                 ← Navbar / Footer / CommandPalette
    │   ├── hooks/                      ← useReadingProgress / useKeyboard
    │   ├── lib/                        ← cn / api / auth / schemas / constants
    │   ├── data/                       ← mock posts（后端接入后可移除）
    │   ├── store/                      ← Zustand UI store
    │   ├── index.css                   ← Tailwind 4 @theme + 自定义 token + highlight.js 主题
    │   ├── App.tsx
    │   └── main.tsx
    ├── public/
    │   ├── favicon.svg
    │   └── decor/noise.svg
    ├── .github/workflows/deploy.yml    ← 一个 CI：build 前端 → 推后端 → deploy HF Space
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    ├── package.json
    ├── plan.md
    └── README.md
    │
    └── backend/                        ← FastAPI 后端（独立 Python 环境，HF Space 部署时进 Docker）
        ├── app/
        │   ├── __init__.py             ← __version__
        │   ├── main.py                 ← FastAPI 入口 + CORS + lifespan
        │   ├── config.py               ← pydantic-settings
        │   ├── models.py               ← Pydantic schemas
        │   ├── routes/
        │   │   ├── generate.py         ← POST /api/generate（SSE）
        │   │   └── posts.py            ← GET/PUT/DELETE /api/posts[/{slug}]
        │   ├── services/
        │   │   ├── llm.py              ← minimax OpenAI 兼容 SDK + 结构化 Prompt + 语言检测
        │   │   ├── crawler.py          ← URL 抓取 (trafilatura + bs4 fallback)
        │   │   ├── parser.py           ← PDF/DOCX/MD/TXT 解析
        │   │   └── storage.py          ← HF Buckets + 本地文件系统兜底
        │   └── core/
        │       ├── auth.py             ← X-Admin-Token 校验
        │       └── logging.py          ← 日志配置
        ├── data/posts/                 ← 本地兜底（HF Space 走 /data/posts）
        ├── scripts/deploy-to-hf-space.sh
        ├── Dockerfile
        ├── requirements.txt
        ├── .dockerignore
        ├── .env.example
        └── README.md
```

**部署流程（同一个 GitHub Actions）**：
1. `npm ci && npm run build` → 生成前端 `dist/`
2. `cd backend && pip install -r requirements.txt` → 准备好 Python 依赖（仅校验语法，不构建）
3. `peaceiris/actions-gh-pages@v4` → 推 `dist/` 到 `gh-pages` 分支
4. `git push git@hf.co:spaces/appStoreQAQ/appStore-Blog backend/` → 把 backend/ 推到 HF Space 触发重建
    │   │   ├── image.py                ← 图片 base64 + 缩略图
    │   │   └── storage.py              ← HF Dataset JSONL 落盘 + 读
    │   └── core/                       ← privacy / logging / cors
    ├── data/posts.jsonl                ← 本地兜底（HF 不可用时降级）
    ├── Dockerfile
    ├── requirements.txt
    └── scripts/deploy-to-hf-space.sh   ← 与 Personal-Resume-Analytics 复用
```

---

## 3. 端到端链路

```
┌─────────────────────────────────────────────────────────────────────┐
│  浏览器 (shuaiwang888.github.io/appStore-Blog/)                     │
│  ┌─────────────────┐    ┌──────────────────┐    ┌───────────────┐   │
│  │ HomePage        │    │ PostsListPage    │    │ PostDetailPage│   │
│  │ (粒子Hero)      │    │ (搜索/标签/分页) │    │ (MD+Mermaid)  │   │
│  └─────────────────┘    └──────────────────┘    └───────────────┘   │
│           │                                                ▲         │
│           │                ┌──────────────────────┐       │         │
│           │                │ AIGeneratorPage      │       │         │
│           │                │ ⌘ 文本/URL/图片/文档  │       │         │
│           │                │ → 流式看到文章成型   │       │         │
│           │                └──────────────────────┘       │         │
│           │                         │ SSE 流式            │         │
└───────────┼─────────────────────────┼───────────────────────┼─────────┘
            │                         │                       │
            │ GET /api/posts          │ POST /api/generate    │
            ▼                         ▼                       │
┌─────────────────────────────────────────────────────────────┐
│  HF Space: appstoreqaq-appstore-blog-ai.hf.space  (FastAPI)  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐              │
│  │ routes/    │  │ services/  │  │ services/  │              │
│  │ posts.py   │  │ llm.py     │  │ crawler.py │              │
│  │ generate.py│  │ (minimax)  │  │ parser.py  │              │
│  └────────────┘  └────────────┘  └────────────┘              │
│         │                │                                   │
│         └────────────────┼──────────────┐                    │
│                          ▼              ▼                    │
│                   ┌──────────────────────────┐               │
│                   │ storage.py               │               │
│                   │ JSONL 落盘 (本地+HF DS)   │               │
│                   └──────────────────────────┘               │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
              ┌────────────────────────────┐
              │ HF Dataset                 │
              │ appStoreQAQ/appStore-Blog- │
              │ Data  (JSONL)              │
              └────────────────────────────┘
```

---

## 4. 炫酷 UI 细节清单（让"程序员审美"立得住）

### 4.1 全局视觉语言

- **配色**：深色底（`#0a0a0f` / `#111118`）+ **青蓝主强调色 `#00d9ff`** + 辅色（品红 `#ff006e` 警告/霓虹光、琥珀 `#ffb800` 高亮），CSS 变量可整体替换为薄荷绿/品红等主题；`prefers-color-scheme` 浅色模式自适应 + 手动 ⌘T 切换
- **字体**：等宽用 `JetBrains Mono`（标题/代码/数字），正文用 `Inter`
- **背景**：暗色基底 + 极淡的网格 + 角落青蓝光晕（CSS `radial-gradient`）
- **粒子/代码雨**：仅在 Hero 区出现，用 `ogl`（比 three.js 小 100×），鼠标移动轻微扰动

### 4.2 组件级炫酷点

| 组件 | 效果 |
|---|---|
| **Navbar** | 滚动时高度收缩 + 背景模糊；右侧放主题切换 + ⌘K 触发按钮 |
| **Hero** | 巨型等宽标题 + 打字机切换副标题（"写文章 / 聊技术 / 记思考"）+ 3D 粒子背景 + 主 CTA 带霓虹外发光 |
| **文章卡片** | 顶部细线 hover 渐变流动；标签用等宽小标签；阅读时长 + 发布日期 |
| **Markdown 渲染器** | 标题自动加锚点；代码块 macOS 风三圆点 + 语言标签 + 复制按钮；引用块左侧霓虹竖条；图片懒加载 + 点击放大 |
| **Mermaid 块** | 流程图渲染 + 主题跟随；失败时回退到代码原文 + 错误提示 |
| **AI 生成器页** | 上传区支持拖拽（文本/URL/图片/PDF/DOCX）；生成时右侧实时流式渲染（打字机效果 + 进度条）；生成完一键"发布" |
| **命令面板** | ⌘K 触发，毛玻璃背景，搜索标题/标签/正文，键盘导航 |
| **滚动动效** | 进入视口时 framer-motion 入场（淡入+轻微 Y 轴位移）；数字滚动计数（文章数/字数） |
| **404 / Loading** | 终端风 "404 NOT FOUND // exit code 0xDEAD" + 代码雨 Loading |

### 4.3 交互细节

- 所有按钮 hover 时磁性吸附（Framer Motion `useMotionValue`）
- 滚动进度条在文章页顶部
- 阅读完成后底部弹"👍 觉得怎么样？"（埋点）
- 复制代码块时短暂 toast "Copied ✓"

---

## 5. AI 生成博客（核心创新点）

### 5.1 输入形态

支持 4 种输入，单选或多选组合：

1. **热点题材（文本）**：一段话描述，如"AI 编程助手 Cursor 的最新进展"
2. **URL**：抓取正文喂给模型
3. **图片**：上传 1-N 张，作为配图参考 / 视觉风格参考
4. **文档**：PDF / DOCX / MD / TXT 解析后喂给模型

### 5.2 后端处理流

```
接收 multipart/form-data
   ↓
按类型分桶处理：
   - 文本 → 直接用
   - URL  → httpx 抓取 → trafilatura 提取正文 → 截断到 16k token
   - 图片 → Pillow 转 JPEG base64 → 拼到多模态消息
   - 文档 → pypdf/python-docx 提取文本
   ↓
语言检测：根据输入主语言确定输出语言（zh / en / mixed）
   ↓
组装 Prompt（系统提示词 + 用户素材 + 结构化输出要求）：
   "你是一位技术博主。请基于以下素材生成一篇博客，
    输出语言：<detected_lang>（与输入语言保持一致或自然混排），
    输出 JSON: { title, excerpt, coverImage(描述),
    toc[], sections: [{type:'h2'|'text'|'code'|'image'|'mermaid', content}], tags[] }"
   ↓
调用 minimax (SSE 流式)
   ↓
逐块推给前端（typewriter 效果）
   ↓
前端解析 JSON → 渲染 Markdown/Mermaid/图片占位
   ↓
用户点"发布" → POST /api/posts → 落盘到 HF Buckets（posts/<slug>.json）
```

### 5.3 结构化输出 Schema（关键）

```python
class Block(BaseModel):
    type: Literal["h2", "h3", "text", "code", "image", "mermaid", "quote", "list"]
    content: str
    meta: Optional[dict] = None  # code 存 {language}, image 存 {alt, src}

class Post(BaseModel):
    slug: str                     # 自动生成（pinyin + hash）
    title: str
    excerpt: str                  # 列表页用，1-2 句
    cover_image: Optional[str]    # AI 生成描述，前端用 picsum 占位或后续接 SD
    tags: list[str]
    category: str                 # 技术 / 生活 / 笔记 / 评测
    reading_time_min: int         # 自动估算
    created_at: str               # ISO8601
    blocks: list[Block]
    source: dict                  # 溯源：{type: "topic|url|image|doc", ref: "..."}
```

### 5.4 兜底策略

- HF Space 冷启动慢（~30s）→ 前端 loading 友好提示
- minimax 调用失败 → 返回本地 `data/posts.jsonl` 中已有文章
- 图片生成（封面）v1 用 picsum.photos 占位；v2 接 SD/MJ API（后续迭代）
- 流式断流 → 客户端自动重连 + 草稿本地保存（localStorage）

### 5.5 在线编辑（仅作者可改）

**核心思路**：用环境变量 Token 做轻量鉴权，避免引入完整用户系统。

#### 鉴权链路

```
GitHub Actions secret: VITE_ADMIN_TOKEN = <随机串>
                              ↓ 注入
前端 build:   import.meta.env.VITE_ADMIN_TOKEN
                              ↓ 匹配?
编辑入口可见: 是 / 否（普通访客看不到"编辑"按钮）
                              ↓
保存时 fetch 携带 X-Admin-Token: <同串>
                              ↓ 校验
后端 HF Space secret: ADMIN_TOKEN = <同串>  →  写入 Buckets
```

> **安全模型**：Token 本身暴露在公开前端代码中——这不是"防黑客"，是"防误操作 + 软门槛"。普通人打开 DevTools 才能改，但日常访客不会。**真正的内容保护靠 Buckets 写入权限**（需要 HF write token）。

#### 前端编辑模式 UX

- 文章详情页右上角（仅作者）显示 **"✎ 编辑"** 按钮（青蓝霓虹边框）
- 点击进入编辑模式：
  - 顶部多 Tab：**Markdown 编辑器**（`@uiw/react-md-editor`，左编辑右预览） / **JSON 源码**（高级用户用）
  - 编辑器顶部状态栏：当前 slug、最后保存时间、是否有未保存改动
  - 工具栏：保存（⌘S）/ 取消 / 重新生成（仅部分支持，AI 续写）
- 自动保存草稿到 `localStorage`（key=`draft:<slug>`）
- 保存成功后回到只读模式，刷新即可看到新版本（前端 SWR 缓存失效）

#### 后端接口新增

```python
# 需要 X-Admin-Token 校验
PUT    /api/posts/{slug}        # 全量更新单篇文章（写 Buckets）
DELETE /api/posts/{slug}        # 删除（保留回收站到 .trash/）
POST   /api/posts               # 手动新建（一般用 AI 生成；保留给手动场景）
POST   /api/posts/{slug}/regen  # AI 局部重写某个 block
```

---

## 6. 关键文件清单（开工顺序）

### Phase 1 · 前端骨架（先跑起来"炫酷但空"的博客）
1. `package.json` / `vite.config.ts` / `tsconfig.json` — 与 Personal-Resume 对齐
2. `index.html` — Google Font 引入（JetBrains Mono + Inter）
3. `src/index.css` — Tailwind 4 `@theme` + 青蓝霓虹色 token + 自定义动画
4. `src/App.tsx` + `src/main.tsx` + React Router 7 路由
5. `src/components/layout/Navbar.tsx` + `Footer.tsx` + `ThemeToggle.tsx`
6. `src/components/effects/ParticleField.tsx`（ogl 粒子背景）
7. `src/pages/HomePage.tsx`（Hero + 打字机 + 粒子）
8. `src/pages/PostsListPage.tsx`（先读本地 mock 数据）
9. `src/pages/PostDetailPage.tsx`（Markdown 渲染 + Mermaid + 代码高亮 + 编辑按钮（条件显示））
10. `src/pages/AIGeneratorPage.tsx`（v1 仅 UI，不接后端）
11. `src/components/editor/PostEditor.tsx`（`@uiw/react-md-editor` 包装，含保存/取消/草稿恢复）
12. `src/lib/api.ts` + `src/lib/auth.ts`（Token 注入 + 是否作者判断）

### Phase 2 · 后端 + AI
13. 新建 `appStore-Blog-AI/` 仓
14. `requirements.txt` + `Dockerfile` + `app/main.py`
15. `app/services/llm.py`（minimax SDK + 系统提示词 + 语言检测）
16. `app/services/crawler.py` + `parser.py`
17. `app/routes/generate.py`（SSE 流式）
18. `app/routes/posts.py`（列表/详情 / **编辑鉴权** PUT/DELETE）
19. `app/core/auth.py`（X-Admin-Token 校验）
20. `app/services/storage.py`（**HF Buckets** 读写，`huggingface_hub` SDK）
21. 前端 `src/lib/api.ts` 串起来

### Phase 3 · 部署 & 联调
22. 前端 GitHub Actions → GitHub Pages（参考 Personal-Resume，secret 注入 `VITE_ADMIN_TOKEN`）
23. 后端 `scripts/deploy-to-hf-space.sh`（参考 Personal-Resume-Analytics，HF Space secret 注入 `ADMIN_TOKEN` + `HUGGING_FACE_TOKEN` + `MINIMAX_API_KEY`）
24. CORS / CSP / 跨域联调
25. README 撰写 + `.env.example`（前端 + 后端各一份）

### Phase 4 · 打磨
26. 埋点（section 曝光 / CTA / 阅读完成 / 编辑保存）→ 复用 Personal-Resume 模式
27. SEO（meta / OG / sitemap）
28. 移动端适配 + 无障碍 + Lighthouse 调优

---

## 7. 与 Personal-Resume 的复用点（节约成本）

| 复用 | 怎么用 |
|---|---|
| HF 账号 `appStoreQAQ` | 新 Space `appstoreqaq-appstore-blog-ai`、新 Bucket `appStoreQAQ/appStore-Blog-AI-storage`（挂载 /data/） |
| GitHub Pages `shuaiwang888.github.io/<repo>` | 新仓库 `appStore-Blog`，GitHub Actions 同套 |
| 部署脚本 `deploy-to-hf-space.sh` | 复制一份改 Space 名即可 |
| Tailwind 4 `@theme` 设计 token | 复用变量结构，主色从薄荷绿 → **青蓝 `#00d9ff`**，辅色加品红/琥珀 |
| 图片优化脚本 `optimize-images.mjs` | 直接复用 |
| CORS 白名单 / 埋点模式 | 完全照搬 |
| `framer-motion` / `react-intersection-observer` / `clsx` / `tailwind-merge` | 依赖版本对齐 |
| Personal-Resume-Analytics 的 FastAPI 模板 | `main.py` / `config.py` / `core/` 目录结构直接复用 |

---

## 8. 风险点 & 应对

| 风险 | 等级 | 应对 |
|---|---|---|
| **minimax 多模态输入格式不熟** | 中 | v1 先用文本+URL 跑通，图片/文档迭代加 |
| **HF Space 冷启动 30s+** | 中 | 前端首次访问显示"后端启动中..."友好提示；考虑 hf-pro 付费档 |
| **AI 输出 JSON 不合法** | 中 | Prompt 强约束 + 后端用 Pydantic 兜底重试 1 次 + 失败回退 |
| **AI 输出语言检测失败** | 低 | 用 `langdetect` 库；若置信度 <0.7 则按中英混排 + Prompt 强制 |
| **Mermaid 复杂流程图渲染慢** | 低 | 用 `rehype-mermaid` 客户端渲染 + 失败回退显示源码 |
| **ogl/Three.js 体积** | 低 | 优先 `ogl`（~10KB），粒子用纯 Canvas 也行（零依赖） |
| **CORS / 跨域** | 低 | 后端白名单 + 前端用 `fetch` 不带 credentials |
| **HF Buckets 写入失败 / 权限不足** | 中 | 后端 HF write token 必须注入；写入失败立即回滚 + 本地 `data/posts/` 备份 |
| **作者编辑鉴权被绕过** | 中 | Token 暴露在公开前端——视为"软门槛"；真正的内容安全靠 HF write token；编辑能力对真实攻击者不构成安全屏障，只防误操作 |
| **个人审美 vs 过度花哨** | 中 | 保持"克制的炫"——粒子只在 Hero，文字优先可读，色彩 70% 暗 + 30% 霓虹 |

---

## 9. 不做的事（避免 scope 蔓延）

- ❌ 评论系统（v1 不做，用 Giscus 后续可选）
- ❌ 完整用户登录（仅用环境变量 Token 软鉴权）
- ❌ 真实 SD/MJ 接图（先用 picsum 占位）
- ❌ RSS / Email 订阅（v2 再加）
- ❌ PWA / 离线阅读（明确不做）
- ❌ SSR / RSC（HF 后端不走，静态 SPA 够用）
- ❌ 后台管理页（用前端在线编辑代替）

---

## 10. 预计工作量

| Phase | 内容 | 估时 |
|---|---|---|
| 1 · 前端骨架 + 炫酷 UI + 编辑模式 | 12 文件 + 4 页面 | 1 天 |
| 2 · 后端 + AI + 鉴权 + Buckets | 1 仓 + 8 文件 + minimax 联调 | 1 天 |
| 3 · 部署 + 联调 + Token 配置 | GitHub Actions + HF Space + CORS + 双端 secret | 3 小时 |
| 4 · 打磨 + 埋点 + 文档 | README / 移动端 / 性能 / 编辑器体验 | 3 小时 |
| **合计** | | **2.5-3 天**（含测试） |

---

## 11. 已确认的决策（2026-06-26）

| # | 决策项 | 你的选择 |
|---|---|---|
| 1 | **存储** | ✅ **HF Buckets**（不是 Dataset） |
| 2 | **仓库命名** | ✅ 前端 `appStore-Blog` + 后端 `appStore-Blog-AI` |
| 3 | **HF Space 名** | ✅ `appstoreqaq-appstore-blog-ai`（用户确认 2026-06-26） |
| 4 | **主题色** | ✅ **青蓝 `#00d9ff`**（区别于 Personal-Resume 的薄荷绿） |
| 5 | **AI 输出语言** | ✅ **跟随输入**（中文 → 中文，英文 → 英文，混合 → 自然混排） |
| 6 | **编辑能力** | ✅ **前端在线编辑，仅作者可改**（`X-Admin-Token` 软鉴权 + HF write token 兜底） |
| 7 | **PWA / 离线阅读** | ❌ 不做 |

> 全部确认，**直接开 Phase 1**：先把前端骨架 + 炫酷 UI 拉起来，本地能跑通。
