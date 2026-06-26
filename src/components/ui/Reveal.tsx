import { type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
  as?: 'div' | 'section' | 'article' | 'header' | 'footer' | 'h1' | 'h2' | 'h3' | 'p'
}

/**
 * 滚动入场：从下往上淡入
 * - 自动尊重 prefers-reduced-motion
 * - delay 默认 0，可叠加（0.1, 0.2 ...）做出瀑布流
 */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 20,
  as = 'div',
}: RevealProps) {
  const reduced = useReducedMotion()
  const MotionTag = motion[as] as typeof motion.div

  if (reduced) {
    return <MotionTag className={className}>{children}</MotionTag>
  }

  return (
    <MotionTag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </MotionTag>
  )
}
