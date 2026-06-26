import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, AlertOctagon } from 'lucide-react'

export function NotFoundPage() {
  return (
    <section className="flex min-h-[80vh] items-center justify-center px-6 py-32 md:px-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-md text-center"
      >
        <AlertOctagon className="mx-auto h-12 w-12 text-accent-magenta" />
        <div className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-accent-magenta">
          error 404 · exit code 0xDEAD
        </div>
        <h1 className="mt-3 font-display text-display-md text-ink-primary">页面不存在</h1>
        <p className="mt-3 text-ink-secondary">
          你访问的地址在本站的 namespace 里找不到。可能是链接拼错了，或者这篇文章还没被 minimax 写出来。
        </p>
        <div className="mt-8 terminal-window inline-block">
          <div className="terminal-header">
            <span className="terminal-dot terminal-dot--red" />
            <span className="terminal-dot terminal-dot--amber" />
            <span className="terminal-dot terminal-dot--green" />
            <span className="ml-2">404</span>
          </div>
          <pre className="bg-bg-elevated p-4 font-mono text-xs leading-relaxed">
{`$ curl /not-found
> 404 Not Found
> ✕ route does not exist

$ suggestions:
  → /            (首页)
  → /posts       (所有博客)
  → /ai          (AI 生成)
  → /about       (关于)
`}
          </pre>
        </div>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent px-6 py-3 text-sm text-bg-base transition-colors hover:bg-accent-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            回到首页
          </Link>
        </div>
      </motion.div>
    </section>
  )
}
