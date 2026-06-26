import { useEffect, useState, useMemo } from 'react'
import { Command } from 'cmdk'
import { Search, FileText, Sparkles, Home, User, Hash } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router'
import { useUI } from '@/store/ui'
import { useCommandPalette } from '@/hooks/useKeyboard'
import { mockPosts } from '@/data/posts'
import { NAV_LINKS } from '@/lib/constants'

/**
 * ⌘K 全局命令面板
 * - 搜索文章（标题 + 标签 + 正文）
 * - 跳转到主要页面
 * - ESC 关闭
 */
export function CommandPalette() {
  const open = useUI((s) => s.commandOpen)
  const setOpen = useUI((s) => s.setCommandOpen)
  const toggle = useUI((s) => s.toggleCommand)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  useCommandPalette(
    () => setOpen(true),
    () => setOpen(false),
    open,
  )

  // 每次关闭时清空搜索
  useEffect(() => {
    if (!open) setSearch('')
  }, [open])

  const posts = useMemo(
    () =>
      mockPosts.map((p) => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        tags: p.tags,
      })),
    [],
  )

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-bg-base/70 px-4 pt-[10vh] backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: -16, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -8, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="terminal-window w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="terminal-header">
              <span className="terminal-dot terminal-dot--red" />
              <span className="terminal-dot terminal-dot--amber" />
              <span className="terminal-dot terminal-dot--green" />
              <span className="ml-2 font-mono">~/appStore-Blog — search</span>
            </div>
            <Command label="全局搜索" shouldFilter>
              <div className="flex items-center gap-3 border-b border-line-subtle px-4 py-3">
                <Search className="h-4 w-4 text-accent" />
                <Command.Input
                  value={search}
                  onValueChange={setSearch}
                  placeholder="搜索文章、标签、页面..."
                  className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-tertiary outline-none"
                />
                <span className="font-mono text-[10px] text-ink-tertiary">ESC</span>
              </div>
              <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-6 text-center text-sm text-ink-tertiary">
                  <span className="font-mono">no results for "{search}"</span>
                </Command.Empty>

                <Command.Group heading="页面" className="px-2 py-1">
                  <PageItem
                    icon={<Home className="h-4 w-4" />}
                    label="首页"
                    shortcut="G H"
                    onSelect={() => go('/')}
                  />
                  <PageItem
                    icon={<FileText className="h-4 w-4" />}
                    label="所有博客"
                    shortcut="G B"
                    onSelect={() => go('/posts')}
                  />
                  <PageItem
                    icon={<Sparkles className="h-4 w-4" />}
                    label="AI 生成博客"
                    shortcut="G A"
                    onSelect={() => go('/ai')}
                  />
                  <PageItem
                    icon={<User className="h-4 w-4" />}
                    label="关于"
                    shortcut="G I"
                    onSelect={() => go('/about')}
                  />
                </Command.Group>

                <Command.Group heading="文章" className="px-2 py-1">
                  {posts.map((p) => (
                    <Command.Item
                      key={p.slug}
                      value={`${p.title} ${p.tags.join(' ')}`}
                      onSelect={() => go(`/posts/${p.slug}`)}
                      className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-sm text-ink-secondary aria-selected:bg-bg-elevated aria-selected:text-accent"
                    >
                      <FileText className="h-3.5 w-3.5 flex-none text-accent" />
                      <span className="flex-1 truncate">{p.title}</span>
                      <span className="font-mono text-[10px] uppercase text-ink-tertiary">
                        {p.category}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="标签" className="px-2 py-1">
                  {Array.from(new Set(mockPosts.flatMap((p) => p.tags))).map((tag) => (
                    <Command.Item
                      key={tag}
                      value={`#${tag}`}
                      onSelect={() => go(`/posts?tag=${encodeURIComponent(tag)}`)}
                      className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-sm text-ink-secondary aria-selected:bg-bg-elevated aria-selected:text-accent"
                    >
                      <Hash className="h-3.5 w-3.5 text-accent" />
                      <span>{tag}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
              <div className="border-t border-line-subtle px-4 py-2 font-mono text-[10px] uppercase text-ink-tertiary">
                <span>↑↓ navigate</span>
                <span className="mx-2">·</span>
                <span>↵ open</span>
                <span className="mx-2">·</span>
                <span>esc close</span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function PageItem({
  icon,
  label,
  shortcut,
  onSelect,
}: {
  icon: React.ReactNode
  label: string
  shortcut: string
  onSelect: () => void
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-sm text-ink-secondary aria-selected:bg-bg-elevated aria-selected:text-accent"
    >
      <span className="text-accent">{icon}</span>
      <span className="flex-1">{label}</span>
      <span className="font-mono text-[10px] text-ink-tertiary">{shortcut}</span>
    </Command.Item>
  )
}
