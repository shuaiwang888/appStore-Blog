import { useEffect, useMemo, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import { CodeBlock } from './CodeBlock'
import { MermaidBlock } from './MermaidBlock'
import { cn } from '@/lib/cn'

interface MarkdownRendererProps {
  content: string
  className?: string
}

/**
 * 通用 Markdown 渲染器（用于直接渲染 Markdown 字符串）
 * - GFM 表格 / 删除线 / 任务列表
 * - 代码块高亮
 * - heading 自动加锚点
 * - 流程图（mermaid 代码块）
 */
export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { ignoreMissing: true }]]}
        components={{
          pre: ({ children }) => {
            // react-markdown 把代码块渲染成 <pre><code> 组合
            // 我们这里把 <pre> 还原成普通容器，让 CodeBlock / MermaidBlock 自己控制外层
            return <>{children}</>
          },
          code({ className: codeClassName, children, ...rest }) {
            const match = /language-(\w+)/.exec(codeClassName || '')
            const isInline = !(rest as { node?: { position?: unknown } }).node?.position
            const value = String(children).replace(/\n$/, '')
            const lang = match?.[1]

            // 内联 code（行内）→ 用 <code>
            if (isInline || !value.includes('\n')) {
              return <code className={codeClassName}>{children}</code>
            }

            // mermaid → 特殊块
            if (lang === 'mermaid') {
              return <MermaidBlock code={value} />
            }

            // 普通代码块 → macOS 风
            return <CodeBlock language={lang} value={value} />
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
