import { type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface TagProps {
  children: ReactNode
  variant?: 'default' | 'cyan' | 'magenta' | 'amber' | 'violet'
  size?: 'sm' | 'md'
  className?: string
}

const variantClass = {
  default: 'border-accent/30 bg-accent/5 text-accent',
  cyan: 'border-accent/30 bg-accent/5 text-accent',
  magenta: 'border-accent-magenta/30 bg-accent-magenta/5 text-accent-magenta',
  amber: 'border-accent-amber/30 bg-accent-amber/5 text-accent-amber',
  violet: 'border-accent-violet/30 bg-accent-violet/5 text-accent-violet',
} as const

const sizeClass = {
  sm: 'text-[10px] px-1.5 py-0.5 tracking-[0.1em]',
  md: 'text-xs px-2 py-0.5 tracking-[0.12em]',
} as const

export function Tag({ children, variant = 'default', size = 'sm', className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded font-mono uppercase whitespace-nowrap',
        variantClass[variant],
        sizeClass[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
