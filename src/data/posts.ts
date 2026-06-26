import type { Post } from '@/lib/schemas'

/**
 * 本地 mock 文章（前端骨架阶段用，对接后端后移除）
 */

export const mockPosts: Post[] = [
  {
    slug: 'welcome-to-appstore-blog',
    title: 'Welcome to appStore-Blog · 会自己写文章的极客博客',
    excerpt:
      '本站前端是 React 19 + Vite 8 + Tailwind 4 + Framer Motion 12 的 SPA，部署在 GitHub Pages；后端是 FastAPI + minimax 大模型，部署在 Hugging Face Spaces。输入一段话/URL/图片/文档，自动生成博客。',
    coverImage: 'https://picsum.photos/seed/blog-hero/1200/630',
    tags: ['Meta', 'AI', 'minimax'],
    category: 'tech',
    readingTimeMin: 3,
    createdAt: '2026-06-26T22:00:00+08:00',
    source: { type: 'manual', ref: 'init' },
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '这是怎么跑起来的' },
      {
        type: 'text',
        content:
          'appStore-Blog 是一个个人博客项目，定位是"会自己写文章的极客博客"。整个站点由两部分组成：前端是 React 19 单页应用，部署在 GitHub Pages；后端是 FastAPI 服务，部署在 Hugging Face Spaces，调用 minimax 大模型。',
      },
      { type: 'h2', content: '技术栈速览' },
      {
        type: 'list',
        content:
          'React 19 + Vite 8 + TypeScript 6\nTailwind CSS 4（CSS-first 配置）\nFramer Motion 12（滚动/磁性/打字机动画）\nReact Router 7（多页路由）\nreact-markdown + remark-gfm + rehype-highlight + Mermaid\nFastAPI + minimax OpenAI 兼容 SDK',
        meta: { ordered: true },
      },
      { type: 'h2', content: '架构图' },
      {
        type: 'mermaid',
        content: `flowchart LR
  A[浏览器<br/>GitHub Pages] -->|fetch| B[HF Space<br/>FastAPI]
  B -->|调用| C[minimax<br/>大模型]
  B -->|读写| D[HF Buckets<br/>posts/*.json]
  C -->|SSE 流式| B
  B -->|SSE 流式| A`,
      },
      { type: 'h2', content: '试试 AI 生成器' },
      {
        type: 'text',
        content:
          '进入 AI 生成页面，输入一段主题描述或粘贴一个 URL，就能看到大模型实时流式生成的文章。生成完成后可以一键发布到博客。',
      },
    ],
  },
  {
    slug: 'how-ai-changes-personal-blogging',
    title: '当大模型接管写作：个人博客的新范式',
    excerpt:
      'minimax 等大模型让"输入主题，输出一篇博客"成为可能。本文聊聊 AI 生成博客的设计要点、Prompt 工程、多模态输入和流程图自动化。',
    coverImage: 'https://picsum.photos/seed/blog-ai/1200/630',
    tags: ['AI', 'minimax', '评测'],
    category: 'review',
    readingTimeMin: 8,
    createdAt: '2026-06-20T15:30:00+08:00',
    source: { type: 'topic', ref: 'AI 写作' },
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '为什么需要 AI 生成博客' },
      {
        type: 'text',
        content:
          '传统博客的瓶颈不在写作能力，而在"我懒得写"。当你有一个热点想聊、有几篇文档想整理、有几张截图想说点什么的时候，从"素材"到"成文"的距离，往往就被无限搁置。AI 生成博客的核心价值，是把这条鸿沟缩到 30 秒。',
      },
      { type: 'h2', content: '输入维度：四类素材' },
      {
        type: 'list',
        content:
          '文本（topic / 问题描述）\nURL（自动抓取正文）\n图片（截图 / 配图 / 参考）\n文档（PDF / DOCX / MD / TXT）',
        meta: { ordered: true },
      },
      { type: 'h2', content: '输出结构：Blocks 而非纯文本' },
      {
        type: 'text',
        content:
          '为了让 AI 输出在前端能正确渲染（标题、代码、流程图、引用各得其所），我们要求大模型输出结构化 JSON，由前端解析为 Block 数组：',
      },
      {
        type: 'code',
        content: `interface Block {
  type: 'h2' | 'h3' | 'text' | 'code' | 'image' | 'mermaid' | 'quote' | 'list'
  content: string
  meta?: { language?: string; alt?: string; src?: string }
}`,
        meta: { language: 'typescript' },
      },
      { type: 'h2', content: 'Prompt 工程要点' },
      {
        type: 'quote',
        content:
          'Prompt 不是越长越好，而是越"约束"越好：明确角色、明确输出 schema、明确语言、明确长度上限、明确失败兜底。',
      },
    ],
  },
  {
    slug: 'mermaid-flowchart-in-blog',
    title: '在博客里画流程图：用 Mermaid 替代 Visio',
    excerpt:
      'Mermaid 是博客场景下画流程图/时序图/甘特图的最优解。代码即图表，版本管理友好，渲染快。本文给一个最小集成方案。',
    coverImage: 'https://picsum.photos/seed/blog-mermaid/1200/630',
    tags: ['Mermaid', '可视化', 'Markdown'],
    category: 'tech',
    readingTimeMin: 5,
    createdAt: '2026-06-15T10:20:00+08:00',
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '为什么选 Mermaid' },
      {
        type: 'text',
        content:
          'Visio / draw.io 是"所见即所得"——画的时候爽，改的时候痛。Mermaid 是"代码即图表"——版本管理友好，diff 友好，CI 友好。',
      },
      { type: 'h2', content: '一个时序图例子' },
      {
        type: 'mermaid',
        content: `sequenceDiagram
  participant U as 用户
  participant FE as 前端
  participant BE as 后端
  participant LLM as minimax
  U->>FE: 输入主题
  FE->>BE: POST /api/generate
  BE->>LLM: 流式调用
  LLM-->>BE: chunk
  BE-->>FE: SSE chunk
  FE-->>U: 实时渲染`,
      },
    ],
  },
  {
    slug: 'huggingface-buckets-vs-dataset',
    title: 'HF Buckets vs HF Dataset：博客存储怎么选',
    excerpt:
      'Hugging Face 同时提供 Dataset 和 Buckets 两种存储。对个人博客来说，Buckets 更灵活——每个文件就是一篇 JSON，schema 自由演进。',
    coverImage: 'https://picsum.photos/seed/blog-hf/1200/630',
    tags: ['HuggingFace', '架构', 'Buckets'],
    category: 'tech',
    readingTimeMin: 6,
    createdAt: '2026-06-10T18:00:00+08:00',
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '两种存储的本质差异' },
      {
        type: 'text',
        content:
          'Dataset 是"行集合"，每行 schema 固定；Buckets 是"对象集合"，每个对象独立。博客内容是"独立文章"而不是"行记录"，用 Buckets 更自然。',
      },
      { type: 'h2', content: '目录结构示例' },
      {
        type: 'code',
        content: `appStore-Blog-Data/
├── posts/
│   ├── welcome-to-appstore-blog.json
│   ├── how-ai-changes-personal-blogging.json
│   └── ...
├── assets/
│   ├── covers/
│   └── images/
└── .trash/`,
        meta: { language: 'plaintext' },
      },
    ],
  },
  {
    slug: 'react-19-vite-8-tailwind-4-setup',
    title: '从零搭建 React 19 + Vite 8 + Tailwind 4 工程',
    excerpt: '2026 年的前端工程化最佳实践：Vite 8 极速构建、Tailwind 4 CSS-first 配置、pnpm 管理依赖。',
    coverImage: 'https://picsum.photos/seed/blog-setup/1200/630',
    tags: ['React', 'Vite', 'Tailwind'],
    category: 'tech',
    readingTimeMin: 10,
    createdAt: '2026-06-05T09:15:00+08:00',
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '初始化项目' },
      {
        type: 'code',
        content: `pnpm create vite@latest my-app --template react-ts
cd my-app
pnpm install`,
        meta: { language: 'bash' },
      },
      { type: 'h2', content: '接入 Tailwind 4' },
      {
        type: 'text',
        content:
          'Tailwind 4 抛弃了 tailwind.config.js，采用 CSS-first 配置——所有 token 都在 @theme 中声明。',
      },
      {
        type: 'code',
        content: `@import "tailwindcss";

@theme {
  --color-accent: #00d9ff;
  --font-display: "Space Grotesk", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}`,
        meta: { language: 'css' },
      },
    ],
  },
  {
    slug: 'note-on-fitness-routine',
    title: '一周健身复盘：把"刻意练习"写进肌肉',
    excerpt: '私人健身笔记。每周三次力量 + 两次有氧，记录每个动作的渐进负荷。这是一篇与代码无关的随笔。',
    coverImage: 'https://picsum.photos/seed/blog-life/1200/630',
    tags: ['健身', '笔记', 'Life'],
    category: 'life',
    readingTimeMin: 4,
    createdAt: '2026-05-30T20:30:00+08:00',
    author: 'appStoreQAQ',
    blocks: [
      { type: 'h2', content: '本周做了什么' },
      {
        type: 'text',
        content:
          '周一：胸 + 三头（卧推 80kg×5×3 上斜 30kg×8×3）；周三：背 + 二头（引体向上 + 划船）；周五：腿（深蹲 100kg×5×3）。',
      },
    ],
  },
]

export const mockPostMap: Map<string, Post> = new Map(mockPosts.map((p) => [p.slug, p]))
