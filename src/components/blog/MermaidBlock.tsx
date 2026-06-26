import { useEffect, useRef, useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface MermaidBlockProps {
  code: string
}

/**
 * Mermaid 流程图渲染
 * - 客户端渲染（动态 import mermaid）
 * - 失败时显示源码 + 错误
 */
export function MermaidBlock({ code }: MermaidBlockProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [id] = useState(
    () => `mermaid-${Math.random().toString(36).slice(2, 10)}`,
  )

  useEffect(() => {
    let cancelled = false
    const render = async () => {
      try {
        const { default: mermaid } = await import('mermaid')
        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            primaryColor: '#111118',
            primaryTextColor: '#f5f5f7',
            primaryBorderColor: '#00d9ff',
            lineColor: '#00d9ff',
            secondaryColor: '#16161f',
            tertiaryColor: '#0a0a0f',
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: '13px',
          },
          flowchart: { curve: 'basis', htmlLabels: true },
        })
        if (cancelled) return
        const { svg } = await mermaid.render(id, code.trim())
        if (cancelled) return
        if (ref.current) {
          ref.current.innerHTML = svg
          setError(null)
        }
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Render failed')
      }
    }
    render()
    return () => {
      cancelled = true
    }
  }, [code, id])

  if (error) {
    return (
      <div className="terminal-window my-6">
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-2 text-amber">
          <span className="inline-flex items-center gap-2 font-mono text-xs">
            <AlertCircle className="h-3.5 w-3.5" />
            mermaid 渲染失败 · 显示源码
          </span>
          <button
            type="button"
            onClick={() => location.reload()}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-ink-tertiary hover:text-accent"
          >
            <RefreshCw className="h-3 w-3" />
            retry
          </button>
        </div>
        <pre className="overflow-x-auto bg-bg-elevated p-4 font-mono text-xs text-ink-secondary">
          {code}
        </pre>
        {error && (
          <div className="border-t border-line-subtle bg-bg-base/40 px-4 py-2 font-mono text-[11px] text-accent-magenta">
            {error}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line-subtle bg-bg-elevated/60 p-4">
      <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-tertiary">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        flow diagram
      </div>
      <div ref={ref} className="flex justify-center overflow-x-auto" />
    </div>
  )
}
