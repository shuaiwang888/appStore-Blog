import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { ArrowLeft, Clock, Tag, Calendar, Edit3, FileText, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { fetchPost } from '@/lib/api'
import { isAuthor } from '@/lib/auth'
import type { Post } from '@/lib/schemas'
import { MarkdownRenderer } from '@/components/blog/MarkdownRenderer'
import { ReadingProgress } from '@/components/blog/ReadingProgress'
import { TOC } from '@/components/blog/TOC'
import { PostEditor } from '@/components/editor/PostEditor'
import { Tag as TagUI } from '@/components/ui/Tag'

export function PostDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setEditing(false)
    fetchPost(slug)
      .then(setPost)
      .catch(() => navigate('/posts', { replace: true }))
      .finally(() => setLoading(false))
  }, [slug, navigate])

  // 进入编辑模式时滚动到顶部
  useEffect(() => {
    if (editing) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [editing])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="font-mono text-sm text-ink-tertiary">
          <span className="text-accent">$</span> loading post...
        </div>
      </div>
    )
  }

  if (!post) return null

  // 编辑模式
  if (editing && isAuthor()) {
    return (
      <section className="px-6 py-24 md:px-10 md:pt-28">
        <div className="mx-auto max-w-content">
          <PostEditor
            post={post}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              setPost(updated)
              setEditing(false)
            }}
          />
        </div>
      </section>
    )
  }

  // 渲染模式：把 blocks 转成 markdown 一行渲染
  const markdown = blocksToMarkdown(post.blocks)

  return (
    <>
      <ReadingProgress />

      <article className="px-6 pb-24 pt-24 md:px-10 md:pt-28">
        {/* Header */}
        <header className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              to="/posts"
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary transition-colors hover:text-accent"
            >
              <ArrowLeft className="h-3 w-3" />
              back to all posts
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary"
          >
            <span className="text-accent">{post.category}</span>
            <span className="h-1 w-1 rounded-full bg-ink-muted" />
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(post.createdAt).toLocaleDateString('zh-CN')}
            </span>
            <span className="h-1 w-1 rounded-full bg-ink-muted" />
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.readingTimeMin} min read
            </span>
            {post.updatedAt && (
              <>
                <span className="h-1 w-1 rounded-full bg-ink-muted" />
                <span>updated {new Date(post.updatedAt).toLocaleDateString('zh-CN')}</span>
              </>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-6 font-display text-display-md font-semibold text-ink-primary text-balance md:text-display-lg"
          >
            {post.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-6 text-body-lg text-ink-secondary"
          >
            {post.excerpt}
          </motion.p>

          {post.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              <Tag className="h-3.5 w-3.5 text-ink-tertiary" />
              {post.tags.map((tag) => (
                <TagUI key={tag} variant="cyan">
                  {tag}
                </TagUI>
              ))}
            </motion.div>
          )}

          {post.coverImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-10 overflow-hidden rounded-xl border border-line-subtle"
            >
              <img
                src={post.coverImage}
                alt={post.title}
                className="aspect-[2/1] w-full object-cover"
              />
            </motion.div>
          )}

          {/* 作者操作区（仅作者可见） */}
          {isAuthor() && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-8 flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/5 p-3"
            >
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                author mode
              </span>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded border border-accent bg-accent px-3 py-1 font-mono text-xs text-bg-base transition-colors hover:bg-accent-deep"
                >
                  <Edit3 className="h-3 w-3" />
                  编辑
                </button>
              </div>
            </motion.div>
          )}
        </header>

        {/* Body */}
        <div className="mx-auto mt-16 grid max-w-content gap-10 lg:grid-cols-[1fr_220px]">
          <div className="min-w-0">
            <MarkdownRenderer content={markdown} />
          </div>
          <aside className="min-w-0">
            <TOC containerSelector=".markdown-body" />

            {/* Source 溯源信息 */}
            {post.source && (
              <div className="mt-12 rounded-lg border border-line-subtle bg-bg-surface/60 p-4">
                <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
                  <FileText className="h-3 w-3" />
                  source
                </div>
                <div className="font-mono text-xs text-ink-secondary">
                  <div>type: {post.source.type}</div>
                  <div className="mt-1 break-all text-accent">{post.source.ref}</div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  )
}

function blocksToMarkdown(blocks: Post['blocks']): string {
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
