import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, FileText, Cpu, Zap } from 'lucide-react'
import { ParticleField } from '@/components/effects/ParticleField'
import { Typewriter } from '@/components/effects/Typewriter'
import { PostCard } from '@/components/blog/PostCard'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { Reveal } from '@/components/ui/Reveal'
import { mockPosts } from '@/data/posts'
import { STATS } from '@/lib/constants'

export function HomePage() {
  const recentPosts = mockPosts.slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
        <ParticleField density={0.7} color="rgba(0, 217, 255, 0.55)" />

        <div className="relative mx-auto w-full max-w-content px-6 py-32 text-center md:px-10">
          {/* Terminal-style 上方标签 */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent"
          >
            <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-accent" />
            ai-driven · v0.1 · by appStoreQAQ
          </motion.div>

          {/* 主标题 */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-display-xl font-semibold leading-[0.95] tracking-[-0.04em]"
          >
            <span className="text-ink-primary">会自己写文章的</span>
            <br />
            <span className="text-gradient-cool">极客博客</span>
          </motion.h1>

          {/* 副标题（打字机） */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-8 font-mono text-base text-ink-secondary md:text-lg"
          >
            <span className="text-accent">$</span>{' '}
            <Typewriter
              words={[
                '写技术评测 / / 聊工程实践',
                '做知识管理 / / 沉淀思考',
                '读 AI 论文 / / 拆解产品',
                '记健身随笔 / / 复盘生活',
              ]}
            />
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <MagneticButton to="/ai" variant="primary">
              <Sparkles className="h-4 w-4" />
              试试 AI 生成
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </MagneticButton>
            <MagneticButton to="/posts" variant="outline">
              <FileText className="h-4 w-4" />
              阅读博客
            </MagneticButton>
          </motion.div>

          {/* ⌘K 提示 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-10 flex items-center justify-center gap-2 font-mono text-xs text-ink-tertiary"
          >
            <span>按</span>
            <kbd className="rounded border border-line-strong bg-bg-elevated px-2 py-0.5 text-accent">
              ⌘
            </kbd>
            <kbd className="rounded border border-line-strong bg-bg-elevated px-2 py-0.5 text-accent">
              K
            </kbd>
            <span>打开命令面板</span>
          </motion.div>
        </div>

        {/* 滚动提示 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-scroll-hint text-ink-tertiary"
          aria-hidden
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]">scroll</span>
        </motion.div>
      </section>

      {/* Stats bar */}
      <section className="relative border-y border-line-subtle/60 bg-bg-base/40 backdrop-blur-sm">
        <div className="mx-auto grid max-w-content grid-cols-2 divide-x divide-line-subtle/60 px-6 md:grid-cols-4 md:px-10">
          {[
            { label: '文章', value: STATS.posts, suffix: '' },
            { label: '总字数', value: STATS.totalWords.toLocaleString(), suffix: '' },
            { label: 'AI 生成', value: STATS.aiGenerated, suffix: '' },
            { label: '主题', value: STATS.categories, suffix: '' },
          ].map((s) => (
            <div key={s.label} className="px-4 py-6 text-center md:px-8">
              <div className="font-display text-2xl text-accent md:text-3xl">
                {s.value}
                {s.suffix}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-tertiary">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features 三栏 */}
      <section className="px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-content">
          <Reveal>
            <div className="mb-12 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              <span>// 02</span>
              <span className="h-px w-12 bg-accent" />
              <span>why this blog</span>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="max-w-3xl font-display text-display-md text-ink-primary text-balance">
              输入一段话 / URL / 图片 / 文档，
              <br />
              <span className="text-gradient-cool">自动生成一篇博客</span>。
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: <Sparkles className="h-5 w-5" />,
                title: 'minimax 驱动',
                desc: '基于 minimax 大模型，结构化输出 JSON，含标题、目录、Mermaid 流程图、代码块。',
              },
              {
                icon: <Cpu className="h-5 w-5" />,
                title: '全栈炫酷',
                desc: 'React 19 + Vite 8 + Tailwind 4 + Framer Motion 12，Canvas 粒子、Terminal 组件、霓虹光效。',
              },
              {
                icon: <Zap className="h-5 w-5" />,
                title: '零成本部署',
                desc: '前端 GitHub Pages + 后端 Hugging Face Spaces，免费 + 自动 HTTPS + 全球 CDN。',
              },
            ].map((f, i) => (
              <Reveal key={f.title} delay={0.1 + i * 0.1}>
                <div className="group relative h-full rounded-xl border border-line-subtle bg-bg-surface p-6 transition-colors hover:border-accent/40">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent/30 bg-accent/5 text-accent">
                    {f.icon}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-ink-primary">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Posts */}
      <section className="border-t border-line-subtle/60 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-content">
          <div className="mb-12 flex items-end justify-between gap-4">
            <div>
              <Reveal>
                <div className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                  <span>// 03</span>
                  <span className="h-px w-12 bg-accent" />
                  <span>latest posts</span>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="font-display text-display-md text-ink-primary">最新文章</h2>
              </Reveal>
            </div>
            <Link
              to="/posts"
              className="hidden items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-ink-tertiary transition-colors hover:text-accent md:inline-flex"
            >
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {recentPosts.map((post, i) => (
              <PostCard
                key={post.slug}
                post={post}
                variant={i === 0 ? 'feature' : 'default'}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
