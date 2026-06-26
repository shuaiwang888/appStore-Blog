import { useEffect, useState } from 'react'
import { List } from 'lucide-react'
import { cn } from '@/lib/cn'

interface TOCItem {
  id: string
  text: string
  level: 2 | 3
}

interface TOCProps {
  /**
   * 文章正文 DOM 容器选择器（用于扫描 h2/h3）
   */
  containerSelector?: string
}

export function TOC({ containerSelector = '.markdown-body' }: TOCProps) {
  const [items, setItems] = useState<TOCItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const container = document.querySelector(containerSelector)
    if (!container) return
    const headings = container.querySelectorAll('h2, h3')
    const list: TOCItem[] = Array.from(headings)
      .filter((el) => el.id)
      .map((el) => ({
        id: el.id,
        text: (el.textContent || '').replace('#', '').trim(),
        level: el.tagName === 'H2' ? 2 : 3,
      }))
    setItems(list)

    if (list.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [containerSelector])

  if (items.length === 0) return null

  return (
    <nav className="hidden lg:block" aria-label="文章目录">
      <div className="sticky top-24">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-tertiary">
          <List className="h-3 w-3" />
          目录
        </div>
        <ul className="space-y-1 border-l border-line-subtle pl-3">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  'block py-1 text-sm transition-colors',
                  item.level === 3 && 'pl-3',
                  activeId === item.id
                    ? 'text-accent'
                    : 'text-ink-tertiary hover:text-ink-secondary',
                )}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
