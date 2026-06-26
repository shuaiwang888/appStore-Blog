import { useEffect, useRef, useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/cn'

interface CodeBlockProps {
  language?: string
  value: string
}

/**
 * macOS 风代码块：标题栏（三圆点）+ 语言标签 + 复制按钮
 */
export function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="terminal-window my-6 overflow-hidden">
      <div className="terminal-header">
        <span className="terminal-dot terminal-dot--red" />
        <span className="terminal-dot terminal-dot--amber" />
        <span className="terminal-dot terminal-dot--green" />
        <span className="ml-2">{language || 'plaintext'}</span>
        <button
          type="button"
          onClick={onCopy}
          className="ml-auto inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-ink-tertiary transition-colors hover:bg-bg-elevated hover:text-accent"
          aria-label="复制代码"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-accent" />
              <span className="text-accent">copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="!my-0 overflow-x-auto bg-bg-elevated p-4 font-mono text-sm leading-relaxed">
        <code className={cn('hljs', language && `language-${language}`)}>{value}</code>
      </pre>
    </div>
  )
}
