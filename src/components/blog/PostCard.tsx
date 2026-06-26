import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Clock, ArrowUpRight } from 'lucide-react'
import type { Post, PostSummary } from '@/lib/schemas'
import { Tag } from '@/components/ui/Tag'
import { cn } from '@/lib/cn'

type CardData = PostSummary | Post

interface PostCardProps {
  post: CardData
  variant?: 'default' | 'feature'
  index?: number
}

export function PostCard({ post, variant = 'default', index = 0 }: PostCardProps) {
  const isFeature = variant === 'feature'
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-5% 0px' }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative border-gradient rounded-xl',
        isFeature ? 'lg:col-span-2' : '',
      )}
    >
      <Link
        to={`/posts/${post.slug}`}
        className={cn(
          'relative block h-full overflow-hidden rounded-xl bg-bg-surface transition-colors',
          'hover:bg-bg-elevated',
        )}
      >
        {/* Cover image */}
        {post.coverImage && (
          <div
            className={cn(
              'relative overflow-hidden',
              isFeature ? 'aspect-[2/1]' : 'aspect-[16/9]',
            )}
          >
            <img
              src={post.coverImage}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-bg-base/40 to-transparent" />
            {/* 顶部 hover 时出现的扫描线 */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_12px_rgba(0,217,255,0.8)]" />
            </div>
          </div>
        )}

        <div className="p-5 md:p-6">
          {/* 分类 + 阅读时长 */}
          <div className="mb-3 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
            <span className="font-mono text-accent">{post.category}</span>
            <span className="h-1 w-1 rounded-full bg-ink-muted" />
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.readingTimeMin} min
            </span>
            <span className="h-1 w-1 rounded-full bg-ink-muted" />
            <time dateTime={post.createdAt}>
              {new Date(post.createdAt).toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              })}
            </time>
          </div>

          {/* 标题 */}
          <h3
            className={cn(
              'font-display font-semibold text-ink-primary transition-colors group-hover:text-accent',
              isFeature ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl',
              'text-balance',
            )}
          >
            {post.title}
          </h3>

          {/* 摘要 */}
          <p className="mt-3 line-clamp-2 text-sm text-ink-secondary md:text-body">
            {post.excerpt}
          </p>

          {/* 标签 */}
          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.slice(0, isFeature ? 6 : 3).map((tag) => (
                <Tag key={tag} variant={tagVariant(tag)}>
                  {tag}
                </Tag>
              ))}
            </div>
          )}

          {/* 底部 CTA */}
          <div className="mt-5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-tertiary">
              → 阅读全文
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink-tertiary transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}

function tagVariant(tag: string): 'cyan' | 'magenta' | 'amber' | 'violet' {
  if (/AI|minimax|评测|ML|GPT/i.test(tag)) return 'magenta'
  if (/React|Vite|TypeScript|Tailwind|Vue/i.test(tag)) return 'cyan'
  if (/Python|FastAPI|HF|HuggingFace|Docker/i.test(tag)) return 'amber'
  return 'violet'
}
