import { useEffect, useState } from 'react'
import { Menu, X, Search, Sun, Moon, Github } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router'
import { NAV_LINKS, SITE } from '@/lib/constants'
import { useUI } from '@/store/ui'
import { useScrolledPast } from '@/hooks/useKeyboard'
import { cn } from '@/lib/cn'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const scrolled = useScrolledPast(40)
  const { theme, toggleTheme, toggleCommand } = useUI()

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500',
          scrolled
            ? 'border-b border-line-subtle/60 bg-bg-base/75 backdrop-blur-xl'
            : 'bg-transparent',
        )}
      >
        <nav className="mx-auto flex h-16 max-w-content items-center justify-between px-6 md:px-10">
          {/* Logo */}
          <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="返回首页">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle bg-bg-surface font-mono text-base text-accent transition-colors group-hover:border-accent/50">
              &gt;_
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(0,217,255,0.8)] animate-pulse-glow" />
            </span>
            <span className="hidden font-display text-sm text-ink-primary sm:inline-block">
              {SITE.name}
              <span className="ml-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
                AI Blog
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(link.href)
              return (
                <li key={link.id}>
                  <Link
                    to={link.href}
                    className={cn(
                      'relative inline-flex items-center px-4 py-2 text-sm transition-colors',
                      active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary',
                    )}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-x-3 -bottom-px h-px bg-accent"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Right tools */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={toggleCommand}
              aria-label="搜索 (⌘K)"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-line-subtle bg-bg-surface/50 px-3 text-xs text-ink-tertiary transition-colors hover:border-accent/40 hover:text-ink-secondary"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="font-mono">⌘K</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? '切换到浅色' : '切换到深色'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-subtle bg-bg-surface/50 text-ink-secondary transition-colors hover:border-accent/40 hover:text-accent"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-subtle bg-bg-surface/50 text-ink-secondary transition-colors hover:border-accent/40 hover:text-accent"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line-subtle bg-bg-surface text-ink-primary md:hidden"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <div
              className="absolute inset-0 bg-bg-base/85 backdrop-blur-xl"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.nav
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full flex-col items-center justify-center gap-6 px-6 pt-16"
              aria-label="移动端导航"
            >
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                >
                  <Link
                    to={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-3xl text-ink-primary hover:text-accent"
                  >
                    <span className="mr-2 font-mono text-sm text-ink-tertiary">0{i + 1}</span>
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
