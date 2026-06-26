/**
 * 全站数据 schema（与后端 Pydantic 对齐）
 *
 * 设计要点：
 * - Post 是顶层文章
 * - Block 是组成文章的内容块（heading / text / code / image / mermaid / quote / list）
 * - Source 是溯源信息（AI 生成的素材来源）
 */

export type BlockType =
  | 'h2'
  | 'h3'
  | 'text'
  | 'code'
  | 'image'
  | 'mermaid'
  | 'quote'
  | 'list'

export interface Block {
  type: BlockType
  content: string
  meta?: {
    /** code: 编程语言；image: alt 文本；list: ordered 布尔 */
    language?: string
    alt?: string
    ordered?: boolean
    src?: string
    caption?: string
  }
}

export interface PostSource {
  type: 'topic' | 'url' | 'image' | 'doc' | 'manual'
  ref: string
}

export interface Post {
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  tags: string[]
  category: 'tech' | 'note' | 'review' | 'life'
  readingTimeMin: number
  createdAt: string // ISO8601
  updatedAt?: string
  blocks: Block[]
  source?: PostSource
  author?: string
}

export interface GenerateRequest {
  /** 文字输入（topic 或问题描述） */
  text?: string
  /** URL 输入（自动抓取正文） */
  url?: string
  /** 文件 URL/外链（图片或文档） */
  files?: string[]
  /** 输出语言（默认 "auto" 跟随输入） */
  language?: 'auto' | 'zh' | 'en'
  /** 是否立即发布（否则生成预览待用户确认） */
  publish?: boolean
}

export interface PostSummary {
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  tags: string[]
  category: Post['category']
  readingTimeMin: number
  createdAt: string
}

export const TAG_COLORS: Record<string, string> = {
  React: 'text-accent',
  TypeScript: 'text-accent',
  Vite: 'text-accent-amber',
  Tailwind: 'text-accent-cyan',
  AI: 'text-accent-magenta',
  minimax: 'text-accent-magenta',
  RAG: 'text-accent-violet',
  HuggingFace: 'text-accent-amber',
  FastAPI: 'text-accent-amber',
  评测: 'text-accent-magenta',
}
