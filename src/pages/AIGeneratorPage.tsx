import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Link2, FileText, Image as ImageIcon, Send, RotateCcw, Wand2 } from 'lucide-react'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { ParticleField } from '@/components/effects/ParticleField'
import { Typewriter } from '@/components/effects/Typewriter'
import { generatePost } from '@/lib/api'
import { cn } from '@/lib/cn'

type SourceType = 'topic' | 'url' | 'doc' | 'image'

interface SourceInput {
  type: SourceType
  value: string
}

export function AIGeneratorPage() {
  const [topic, setTopic] = useState('')
  const [sources, setSources] = useState<SourceInput[]>([])
  const [language, setLanguage] = useState<'auto' | 'zh' | 'en'>('auto')
  const [streaming, setStreaming] = useState(false)
  const [streamedText, setStreamedText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const addSource = (type: SourceType) => {
    setSources((prev) => [...prev, { type, value: '' }])
  }

  const updateSource = (idx: number, value: string) => {
    setSources((prev) => prev.map((s, i) => (i === idx ? { ...s, value } : s)))
  }

  const removeSource = (idx: number) => {
    setSources((prev) => prev.filter((_, i) => i !== idx))
  }

  const canGenerate = topic.trim().length > 0 || sources.some((s) => s.value.trim())

  const handleGenerate = async () => {
    setError(null)
    setStreamedText('')
    setStreaming(true)
    try {
      const req = {
        text: topic.trim() || undefined,
        url: sources.find((s) => s.type === 'url')?.value || undefined,
        files: sources
          .filter((s) => s.type === 'image' || s.type === 'doc')
          .map((s) => s.value)
          .filter(Boolean),
        language,
      }
      await generatePost(req, (partial) => setStreamedText(partial))
    } catch (e) {
      setError(e instanceof Error ? e.message : '生成失败')
    } finally {
      setStreaming(false)
    }
  }

  const handleReset = () => {
    setTopic('')
    setSources([])
    setStreamedText('')
    setError(null)
  }

  return (
    <section className="relative min-h-[100svh] px-6 py-24 md:px-10 md:pt-28">
      <ParticleField density={0.4} color="rgba(0, 217, 255, 0.4)" interactive />

      <div className="relative mx-auto grid max-w-content gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* 左：输入区 */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              <Sparkles className="h-3 w-3" />
              ai generator · v0.1
            </div>
            <h1 className="font-display text-display-md font-semibold text-ink-primary">
              让 minimax <span className="text-gradient-cool">替你写</span>
            </h1>
            <p className="mt-3 text-ink-secondary">
              输入一段主题描述，附加 URL / 图片 / 文档作为参考素材。大模型会自动结构化输出含文字、代码、流程图的完整博客。
            </p>
          </motion.div>

          {/* Topic */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="terminal-window"
          >
            <div className="terminal-header">
              <span className="terminal-dot terminal-dot--red" />
              <span className="terminal-dot terminal-dot--amber" />
              <span className="terminal-dot terminal-dot--green" />
              <span className="ml-2">topic.md</span>
              <span className="ml-auto font-mono text-[10px] text-ink-tertiary">
                {topic.length} chars
              </span>
            </div>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="一句话描述你想写的主题。例如：&#10;&#10;对比 React Server Components 和传统 SSR，分析它们在流式渲染、bundle size、首屏体验上的差异。&#10;&#10;（输出语言会跟随输入自动检测）"
              rows={6}
              className="w-full resize-none bg-bg-elevated p-4 font-mono text-sm text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
            />
          </motion.div>

          {/* Sources */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-xl border border-line-subtle bg-bg-surface/60 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
                参考素材（可选）
              </span>
              <div className="flex gap-1">
                <SourceAddBtn
                  icon={<Link2 className="h-3 w-3" />}
                  label="URL"
                  onClick={() => addSource('url')}
                />
                <SourceAddBtn
                  icon={<FileText className="h-3 w-3" />}
                  label="文档"
                  onClick={() => addSource('doc')}
                />
                <SourceAddBtn
                  icon={<ImageIcon className="h-3 w-3" />}
                  label="图片"
                  onClick={() => addSource('image')}
                />
              </div>
            </div>

            {sources.length === 0 && (
              <p className="font-mono text-xs text-ink-tertiary">
                → 点击右上角按钮追加 URL / 文档 / 图片
              </p>
            )}

            <div className="space-y-2">
              {sources.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded border border-line-subtle bg-bg-elevated p-2"
                >
                  <span className="inline-flex items-center gap-1 px-2 font-mono text-[10px] uppercase text-accent">
                    {s.type === 'url' && <Link2 className="h-3 w-3" />}
                    {s.type === 'doc' && <FileText className="h-3 w-3" />}
                    {s.type === 'image' && <ImageIcon className="h-3 w-3" />}
                    {s.type}
                  </span>
                  <input
                    value={s.value}
                    onChange={(e) => updateSource(idx, e.target.value)}
                    placeholder={
                      s.type === 'url'
                        ? 'https://...'
                        : s.type === 'doc'
                          ? 'PDF / DOCX / MD 路径或 URL'
                          : '图片 URL'
                    }
                    className="flex-1 bg-transparent text-xs text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeSource(idx)}
                    className="font-mono text-[10px] uppercase text-ink-tertiary hover:text-accent-magenta"
                  >
                    remove
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Language + Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3"
          >
            <div className="flex items-center gap-2 rounded border border-line-subtle bg-bg-surface/60 p-1">
              {(['auto', 'zh', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  className={cn(
                    'rounded px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
                    language === l
                      ? 'bg-accent text-bg-base'
                      : 'text-ink-tertiary hover:text-accent',
                  )}
                >
                  {l === 'auto' ? '🌐 auto' : l === 'zh' ? '中 zh' : 'en'}
                </button>
              ))}
            </div>

            <MagneticButton onClick={handleGenerate} disabled={!canGenerate || streaming}>
              <Wand2 className="h-4 w-4" />
              {streaming ? '生成中...' : '开始生成'}
            </MagneticButton>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-mono text-xs uppercase text-ink-tertiary hover:text-accent"
            >
              <RotateCcw className="h-3 w-3" />
              重置
            </button>
          </motion.div>

          {error && (
            <div className="rounded border border-accent-magenta/40 bg-accent-magenta/10 p-3 font-mono text-xs text-accent-magenta">
              ✕ {error}
            </div>
          )}
        </div>

        {/* 右：实时预览 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="terminal-window sticky top-24 h-[calc(100vh-8rem)] overflow-hidden"
        >
          <div className="terminal-header">
            <span className="terminal-dot terminal-dot--red" />
            <span className="terminal-dot terminal-dot--amber" />
            <span className="terminal-dot terminal-dot--green" />
            <span className="ml-2 inline-flex items-center gap-2">
              {streaming ? (
                <>
                  <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-accent" />
                  <span className="text-accent">streaming...</span>
                </>
              ) : streamedText ? (
                <span className="text-accent">✓ done</span>
              ) : (
                <span>preview.out</span>
              )}
            </span>
          </div>
          <div className="h-full overflow-auto bg-bg-elevated p-6 font-mono text-xs leading-relaxed text-ink-secondary">
            {!streamedText && !streaming && (
              <div className="flex h-full flex-col items-center justify-center text-ink-tertiary">
                <Sparkles className="mb-3 h-8 w-8 opacity-40" />
                <p className="text-center text-balance">
                  <Typewriter
                    words={[
                      '等你的输入...',
                      'Ready when you are.',
                      '点击「开始生成」试试看 →',
                    ]}
                  />
                </p>
              </div>
            )}
            {streaming && !streamedText && (
              <div className="flex items-center gap-2 text-accent">
                <span>▍</span>
                <span className="text-ink-tertiary">minimax 思考中...</span>
              </div>
            )}
            {(streamedText || streaming) && (
              <pre className="whitespace-pre-wrap break-words">
                <code>{streamedText}</code>
                {streaming && <span className="animate-blink text-accent">▍</span>}
              </pre>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mx-auto mt-24 max-w-content rounded-xl border border-line-subtle bg-bg-surface/40 p-8 md:p-12"
      >
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
              <Send className="h-3 w-3" />
              tip
            </div>
            <p className="text-ink-secondary">
              Prompt 越具体，输出越精准。试试加上"用 3 个章节 + 1 个流程图 + 2 段示例代码"。
            </p>
          </div>
          <a
            href="https://huggingface.co/spaces/appStoreQAQ"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-accent hover:underline"
          >
            后端 Space →
          </a>
        </div>
      </motion.div>
    </section>
  )
}

function SourceAddBtn({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded border border-line-subtle bg-bg-elevated px-2 py-0.5 font-mono text-[10px] uppercase text-ink-tertiary transition-colors hover:border-accent/40 hover:text-accent"
    >
      {icon}
      {label}
    </button>
  )
}
