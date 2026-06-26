import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

interface TypewriterProps {
  words: string[]
  className?: string
  typingSpeed?: number
  deletingSpeed?: number
  pauseMs?: number
}

/**
 * 打字机效果：循环展示 words 数组
 */
export function Typewriter({
  words,
  className,
  typingSpeed = 80,
  deletingSpeed = 40,
  pauseMs = 1500,
}: TypewriterProps) {
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const current = words[idx % words.length]
    let timer: ReturnType<typeof setTimeout>
    if (!isDeleting && text === current) {
      timer = setTimeout(() => setIsDeleting(true), pauseMs)
    } else if (isDeleting && text === '') {
      setIsDeleting(false)
      setIdx((i) => i + 1)
    } else {
      timer = setTimeout(
        () => {
          setText(
            isDeleting
              ? current.substring(0, text.length - 1)
              : current.substring(0, text.length + 1),
          )
        },
        isDeleting ? deletingSpeed : typingSpeed,
      )
    }
    return () => clearTimeout(timer)
  }, [text, isDeleting, idx, words, typingSpeed, deletingSpeed, pauseMs])

  return (
    <span className={cn('inline-block', className)}>
      <span>{text}</span>
      <span className="ml-0.5 inline-block h-[1em] w-[2px] -mb-0.5 bg-accent animate-blink align-baseline" />
    </span>
  )
}
