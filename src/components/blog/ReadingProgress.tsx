import { useReadingProgress } from '@/hooks/useReadingProgress'

/**
 * 文章顶部细线进度条
 */
export function ReadingProgress() {
  const progress = useReadingProgress()
  return (
    <div className="fixed inset-x-0 top-16 z-40 h-[2px] bg-line-subtle/40">
      <div
        className="h-full bg-accent shadow-[0_0_8px_rgba(0,217,255,0.8)] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
        aria-hidden
      />
    </div>
  )
}
