import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { Search, Filter, X } from 'lucide-react'
import { PostCard } from '@/components/blog/PostCard'
import { Reveal } from '@/components/ui/Reveal'
import { mockPosts } from '@/data/posts'
import { CATEGORIES } from '@/lib/constants'
import { cn } from '@/lib/cn'

export function PostsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tagParam = searchParams.get('tag') || ''
  const catParam = searchParams.get('category') || ''
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState(tagParam)
  const [activeCategory, setActiveCategory] = useState(catParam)

  useEffect(() => {
    setActiveTag(tagParam)
  }, [tagParam])

  useEffect(() => {
    setActiveCategory(catParam)
  }, [catParam])

  const allTags = useMemo(
    () => Array.from(new Set(mockPosts.flatMap((p) => p.tags))).sort(),
    [],
  )

  const filtered = useMemo(() => {
    return mockPosts.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false
      if (activeTag && !p.tags.includes(activeTag)) return false
      if (query) {
        const q = query.toLowerCase()
        if (
          !p.title.toLowerCase().includes(q) &&
          !p.excerpt.toLowerCase().includes(q) &&
          !p.tags.some((t) => t.toLowerCase().includes(q))
        )
          return false
      }
      return true
    })
  }, [activeCategory, activeTag, query])

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const clearAll = () => {
    setSearchParams(new URLSearchParams())
    setQuery('')
    setActiveTag('')
    setActiveCategory('')
  }

  const hasFilter = !!activeCategory || !!activeTag || !!query

  return (
    <section className="px-6 py-32 md:px-10">
      <div className="mx-auto max-w-content">
        {/* Header */}
        <Reveal>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            <span>// archive</span>
            <span className="h-px w-12 bg-accent" />
            <span>{filtered.length} posts</span>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="font-display text-display-lg text-ink-primary">所有文章</h1>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-3 max-w-2xl text-ink-secondary">
            按时间倒序排列。支持按分类、标签筛选，以及全文搜索。
          </p>
        </Reveal>

        {/* Filter bar */}
        <Reveal delay={0.2}>
          <div className="mt-12 rounded-xl border border-line-subtle bg-bg-surface/60 p-4 md:p-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索标题 / 摘要 / 标签..."
                className="w-full rounded-md border border-line-subtle bg-bg-base py-2.5 pl-10 pr-10 text-sm text-ink-primary placeholder:text-ink-tertiary focus:border-accent focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-accent"
                  aria-label="清空搜索"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="mt-4 flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-ink-tertiary" />
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
                分类
              </span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      updateParam('category', activeCategory === c.id ? null : c.id)
                    }
                    className={cn(
                      'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
                      activeCategory === c.id
                        ? 'border-accent bg-accent text-bg-base'
                        : 'border-line-subtle bg-bg-elevated text-ink-secondary hover:border-accent/40 hover:text-accent',
                    )}
                  >
                    <span className="mr-1">{c.emoji}</span>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
                标签
              </span>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => updateParam('tag', activeTag === tag ? null : tag)}
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                    activeTag === tag
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line-subtle bg-bg-elevated text-ink-tertiary hover:border-accent/40 hover:text-accent',
                  )}
                >
                  #{tag}
                </button>
              ))}
              {hasFilter && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] uppercase text-ink-tertiary hover:text-accent-magenta"
                >
                  <X className="h-3 w-3" />
                  clear all
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Posts grid */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-line-subtle p-12 text-center">
              <p className="font-mono text-sm text-ink-tertiary">
                <span className="text-accent-magenta">$</span> no posts match the filter
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 font-mono text-xs uppercase text-accent hover:underline"
              >
                clear filter →
              </button>
            </div>
          )}
          {filtered.map((post, i) => (
            <PostCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
