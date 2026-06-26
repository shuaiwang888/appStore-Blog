import { useEffect, useRef, useState } from 'react'
import { Save, X, RotateCcw, Sparkles } from 'lucide-react'
import MDEditor from '@uiw/react-md-editor'
import { motion } from 'framer-motion'
import type { Post } from '@/lib/schemas'
import { isAuthor } from '@/lib/auth'
import { updatePost } from '@/lib/api'

interface PostEditorProps {
  post: Post
  onCancel: () => void
  onSaved: (post: Post) => void
}

/**
 * 文章编辑器（仅作者可见入口）
 * - 基于 @uiw/react-md-editor（左编辑右预览）
 * - 草稿自动保存到 localStorage（key=draft:<slug>）
 * - ⌘S 保存
 * - 保存成功后回调
 */
export function PostEditor({ post, onCancel, onSaved }: PostEditorProps) {
  const [value, setValue] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const draft = window.localStorage.getItem(`draft:${post.slug}`)
      if (draft) return draft
    }
    return blocksToMarkdown(post.blocks)
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const lastSavedRef = useRef(value)

  useEffect(() => {
    setIsDirty(value !== lastSavedRef.current)
  }, [value])

  // 草稿自动保存（500ms 防抖）
  useEffect(() => {
    if (!isDirty) return
    const t = setTimeout(() => {
      window.localStorage.setItem(`draft:${post.slug}`, value)
    }, 500)
    return () => clearTimeout(t)
  }, [value, isDirty, post.slug])

  // ⌘S 快捷保存
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const handleRestore = () => {
    if (window.confirm('确定要放弃草稿，恢复到原始内容吗？')) {
      const original = blocksToMarkdown(post.blocks)
      setValue(original)
      window.localStorage.removeItem(`draft:${post.slug}`)
    }
  }

  const handleSave = async () => {
    if (!isAuthor()) {
      setError('非作者模式：无法保存（请在浏览器控制台开启作者模式）')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const newPost: Post = {
        ...post,
        blocks: markdownToBlocks(value),
        updatedAt: new Date().toISOString(),
      }
      await updatePost(post.slug, newPost)
      lastSavedRef.current = value
      window.localStorage.removeItem(`draft:${post.slug}`)
      onSaved(newPost)
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="terminal-window overflow-hidden"
    >
      <div className="terminal-header">
        <span className="terminal-dot terminal-dot--red" />
        <span className="terminal-dot terminal-dot--amber" />
        <span className="terminal-dot terminal-dot--green" />
        <span className="ml-2 flex items-center gap-2">
          <Sparkles className="h-3 w-3 text-accent" />
          editor — {post.slug}.md
        </span>
        <div className="ml-auto flex items-center gap-2">
          {isDirty && (
            <span className="font-mono text-[10px] uppercase text-accent-amber">
              ● unsaved
            </span>
          )}
          <button
            type="button"
            onClick={handleRestore}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-ink-tertiary transition-colors hover:bg-bg-elevated hover:text-accent"
            aria-label="恢复原始内容"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="text-xs">restore</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-ink-tertiary transition-colors hover:bg-bg-elevated hover:text-accent"
            aria-label="取消编辑"
          >
            <X className="h-3 w-3" />
            <span className="text-xs">cancel</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="inline-flex items-center gap-1.5 rounded bg-accent px-2.5 py-0.5 text-bg-base transition-colors hover:bg-accent-deep disabled:opacity-40"
            aria-label="保存"
          >
            <Save className="h-3 w-3" />
            <span className="font-mono text-xs">{saving ? 'saving...' : 'save (⌘S)'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="border-b border-accent-magenta/40 bg-accent-magenta/10 px-4 py-2 font-mono text-xs text-accent-magenta">
          ✕ {error}
        </div>
      )}

      <div data-color-mode="dark">
        <MDEditor
          value={value}
          onChange={(v) => setValue(v || '')}
          height={typeof window !== 'undefined' ? Math.min(window.innerHeight - 200, 900) : 700}
          preview="live"
          visibleDragbar={false}
        />
      </div>
    </motion.div>
  )
}

/* ============================================================
 * Block ↔ Markdown 转换（简化版，够用）
 * ============================================================ */

export function blocksToMarkdown(blocks: Post['blocks']): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h2':
          return `## ${b.content}`
        case 'h3':
          return `### ${b.content}`
        case 'text':
          return b.content
        case 'code':
          return `\`\`\`${b.meta?.language || ''}\n${b.content}\n\`\`\``
        case 'mermaid':
          return `\`\`\`mermaid\n${b.content}\n\`\`\``
        case 'image':
          return `![${b.meta?.alt || ''}](${b.meta?.src || ''})\n${b.meta?.caption ? `*${b.meta.caption}*` : ''}`
        case 'quote':
          return b.content
            .split('\n')
            .map((l) => `> ${l}`)
            .join('\n')
        case 'list':
          return b.content
            .split('\n')
            .map((l, i) => `${b.meta?.ordered ? `${i + 1}.` : '-'} ${l}`)
            .join('\n')
        default:
          return b.content
      }
    })
    .join('\n\n')
}

export function markdownToBlocks(md: string): Post['blocks'] {
  // 简化版：按段落切分，识别标题/代码块/引用/列表
  const lines = md.split('\n')
  const blocks: Post['blocks'] = []
  let buffer: string[] = []
  let inCode = false
  let codeLang = ''
  let codeBuf: string[] = []
  let inList = false
  let listOrdered = false
  let listBuf: string[] = []

  const flushBuffer = () => {
    if (buffer.length === 0) return
    const text = buffer.join('\n').trim()
    if (text) blocks.push({ type: 'text', content: text })
    buffer = []
  }
  const flushList = () => {
    if (listBuf.length === 0) return
    blocks.push({
      type: 'list',
      content: listBuf.join('\n'),
      meta: { ordered: listOrdered },
    })
    listBuf = []
    inList = false
  }

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      flushBuffer()
      flushList()
      if (inCode) {
        blocks.push({
          type: codeLang === 'mermaid' ? 'mermaid' : 'code',
          content: codeBuf.join('\n'),
          meta: codeLang ? { language: codeLang } : undefined,
        })
        codeBuf = []
        inCode = false
        codeLang = ''
      } else {
        const match = line.trim().match(/^```(\w+)/)
        codeLang = match?.[1] || ''
        inCode = true
      }
      continue
    }
    if (inCode) {
      codeBuf.push(line)
      continue
    }

    if (line.startsWith('## ')) {
      flushBuffer()
      flushList()
      blocks.push({ type: 'h2', content: line.slice(3).trim() })
      continue
    }
    if (line.startsWith('### ')) {
      flushBuffer()
      flushList()
      blocks.push({ type: 'h3', content: line.slice(4).trim() })
      continue
    }
    if (line.startsWith('> ')) {
      flushBuffer()
      flushList()
      blocks.push({ type: 'quote', content: line.slice(2).trim() })
      continue
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)/)
    const unorderedMatch = line.match(/^[-*]\s+(.*)/)
    if (orderedMatch || unorderedMatch) {
      flushBuffer()
      const text = (orderedMatch?.[1] ?? unorderedMatch?.[1] ?? '').trim()
      const ordered = !!orderedMatch
      if (!inList) {
        inList = true
        listOrdered = ordered
      } else if (listOrdered !== ordered) {
        flushList()
        inList = true
        listOrdered = ordered
      }
      listBuf.push(text)
      continue
    }

    if (line.trim() === '') {
      flushBuffer()
      flushList()
      continue
    }

    flushList()
    buffer.push(line)
  }
  flushBuffer()
  flushList()
  if (inCode && codeBuf.length > 0) {
    blocks.push({
      type: codeLang === 'mermaid' ? 'mermaid' : 'code',
      content: codeBuf.join('\n'),
    })
  }

  return blocks
}
