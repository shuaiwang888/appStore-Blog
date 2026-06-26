import { useRef, type ReactNode, type MouseEvent } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { cn } from '@/lib/cn'

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  href?: string
  to?: string
  variant?: 'primary' | 'ghost' | 'outline'
  strength?: number
  ariaLabel?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}

/**
 * 鼠标磁性 CTA 按钮
 * - primary: 实色青蓝 + 深色文字
 * - ghost: 透明 + 青蓝描边
 * - outline: 透明 + 灰描边
 */
export function MagneticButton({
  children,
  className,
  onClick,
  href,
  to,
  variant = 'primary',
  strength = 0.25,
  ariaLabel,
  type = 'button',
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 25, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 300, damping: 25, mass: 0.4 })
  const tx = useTransform(sx, (v) => v * 0.4)
  const ty = useTransform(sy, (v) => v * 0.4)

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced || disabled) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    x.set((e.clientX - cx) * strength)
    y.set((e.clientY - cy) * strength)
  }
  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  const baseClass = cn(
    'group relative inline-flex items-center justify-center gap-2',
    'rounded-full px-6 py-3 text-sm font-medium',
    'transition-colors duration-300 will-change-transform',
    'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base',
    'disabled:cursor-not-allowed disabled:opacity-40',
    variant === 'primary' &&
      'bg-accent text-bg-base hover:bg-accent-deep shadow-[0_0_30px_rgba(0,217,255,0.35)]',
    variant === 'ghost' &&
      'border border-accent/60 text-accent hover:bg-accent/10 hover:border-accent',
    variant === 'outline' &&
      'border border-line-strong text-ink-primary hover:border-accent/50 hover:text-accent',
    className,
  )

  const inner = (
    <motion.span style={{ x: tx, y: ty }} className="inline-flex items-center gap-2">
      {children}
    </motion.span>
  )

  if (to) {
    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ x: sx, y: sy }}
        className="inline-block"
      >
        <a
          href={disabled ? undefined : to}
          onClick={disabled ? undefined : onClick}
          aria-disabled={disabled}
          className={baseClass}
          aria-label={ariaLabel}
        >
          {inner}
        </a>
      </motion.div>
    )
  }

  if (href) {
    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ x: sx, y: sy }}
        className="inline-block"
      >
        <a
          href={disabled ? undefined : href}
          target={disabled ? undefined : '_blank'}
          rel={disabled ? undefined : 'noopener noreferrer'}
          onClick={disabled ? undefined : onClick}
          aria-disabled={disabled}
          className={baseClass}
          aria-label={ariaLabel}
        >
          {inner}
        </a>
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      className="inline-block"
    >
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={baseClass}
        aria-label={ariaLabel}
      >
        {inner}
      </button>
    </motion.div>
  )
}
