import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, Github, Sparkles, Heart, Code2, Cpu, Globe } from 'lucide-react'
import { ParticleField } from '@/components/effects/ParticleField'
import { Reveal } from '@/components/ui/Reveal'
import { Tag } from '@/components/ui/Tag'
import { SITE, STATS } from '@/lib/constants'

const STACK = [
  'React 19',
  'Vite 8',
  'TypeScript 6',
  'Tailwind CSS 4',
  'Framer Motion 12',
  'React Router 7',
  'react-markdown',
  'Mermaid',
  'highlight.js',
  'Zustand',
  'cmdk',
  'FastAPI',
  'minimax',
  'HF Buckets',
  'GitHub Pages',
]

export function AboutPage() {
  const email = import.meta.env.VITE_PUBLIC_EMAIL || 'you@example.com'
  const phone = import.meta.env.VITE_PUBLIC_PHONE || '+86-1XX-XXXX-XXXX'

  // 简单打字机问候
  const [greet, setGreet] = useState('')
  const fullGreet = '> whoami'
  useEffect(() => {
    let i = 0
    const t = setInterval(() => {
      i++
      setGreet(fullGreet.slice(0, i))
      if (i >= fullGreet.length) clearInterval(t)
    }, 60)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="relative px-6 py-32 md:px-10">
      <ParticleField density={0.3} color="rgba(0, 217, 255, 0.3)" interactive={false} />

      <div className="relative mx-auto max-w-3xl">
        <Reveal>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            <span>// about</span>
            <span className="h-px w-12 bg-accent" />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="font-display text-display-lg text-ink-primary">关于这个站</h1>
        </Reveal>

        {/* Terminal whoami */}
        <Reveal delay={0.2}>
          <div className="mt-10 terminal-window overflow-hidden">
            <div className="terminal-header">
              <span className="terminal-dot terminal-dot--red" />
              <span className="terminal-dot terminal-dot--amber" />
              <span className="terminal-dot terminal-dot--green" />
              <span className="ml-2">zsh — about</span>
            </div>
            <div className="bg-bg-elevated p-5 font-mono text-sm leading-relaxed">
              <div className="text-accent">{greet}<span className="animate-blink">▍</span></div>
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                <div>
                  <div className="text-ink-tertiary">name</div>
                  <div className="text-ink-primary">{SITE.author}</div>
                </div>
                <div>
                  <div className="text-ink-tertiary">site</div>
                  <div className="text-accent">{SITE.name}</div>
                </div>
                <div>
                  <div className="text-ink-tertiary">location</div>
                  <div className="text-ink-primary">中国 · Shanghai</div>
                </div>
                <div>
                  <div className="text-ink-tertiary">focus</div>
                  <div className="text-ink-primary">AI · 前端 · 金融大模型</div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Bio */}
        <Reveal delay={0.3}>
          <div className="mt-10 space-y-4 text-ink-secondary">
            <p>
              这是 {SITE.author} 的个人博客，定位是"<span className="text-accent">会自己写文章的极客博客</span>"。
              前端是 React 19 + Vite 8 + Tailwind 4 + Framer Motion 12 的 SPA，部署在 GitHub Pages；
              后端是 FastAPI + minimax 大模型，部署在 Hugging Face Spaces。
            </p>
            <p>
              整个站点的特别之处在于：作者本人很多时候也在用 AI 写作——输入一段主题、附加一些素材，
              大模型会自动结构化输出含文字、流程图、代码块的完整博客，然后我在线编辑做最后润色。
            </p>
            <p className="flex items-center gap-2 text-sm text-ink-tertiary">
              <Heart className="h-3.5 w-3.5 fill-accent-magenta text-accent-magenta" />
              Built with caffeine, code, and a lot of <span className="text-accent">AI</span>
            </p>
          </div>
        </Reveal>

        {/* Stats grid */}
        <Reveal delay={0.4}>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { icon: <Sparkles className="h-4 w-4" />, label: 'articles', value: STATS.posts },
              { icon: <Code2 className="h-4 w-4" />, label: 'words', value: STATS.totalWords.toLocaleString() },
              { icon: <Cpu className="h-4 w-4" />, label: 'AI posts', value: STATS.aiGenerated },
              { icon: <Globe className="h-4 w-4" />, label: 'topics', value: STATS.categories },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg border border-line-subtle bg-bg-surface/60 p-4 text-center"
              >
                <div className="mx-auto mb-2 inline-flex h-7 w-7 items-center justify-center rounded-md border border-accent/30 bg-accent/5 text-accent">
                  {s.icon}
                </div>
                <div className="font-display text-xl text-ink-primary">{s.value}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Stack */}
        <Reveal delay={0.5}>
          <div className="mt-12">
            <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
              <span>// tech stack</span>
              <span className="h-px flex-1 bg-line-subtle" />
            </div>
            <div className="flex flex-wrap gap-2">
              {STACK.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Contact */}
        <Reveal delay={0.6}>
          <div className="mt-12 rounded-xl border border-line-subtle bg-bg-surface/60 p-6 md:p-8">
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              <span>// contact</span>
            </div>
            <h2 className="font-display text-2xl text-ink-primary">聊聊？</h2>
            <p className="mt-2 text-ink-secondary">
              技术交流 / 合作 / 反馈，都欢迎。也可以直接去 AI 生成页体验下大模型驱动写作。
            </p>
            <div className="mt-6 space-y-3 font-mono text-sm">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 text-ink-secondary transition-colors hover:text-accent"
              >
                <Mail className="h-4 w-4 text-accent" />
                {email}
              </a>
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="flex items-center gap-3 text-ink-secondary transition-colors hover:text-accent"
              >
                <Phone className="h-4 w-4 text-accent" />
                {phone}
              </a>
              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-ink-secondary transition-colors hover:text-accent"
              >
                <Github className="h-4 w-4 text-accent" />
                github.com/shuaiwang888
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
