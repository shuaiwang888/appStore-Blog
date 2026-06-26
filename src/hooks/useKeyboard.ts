import { useEffect, useState } from 'react'

/**
 * 监听 ⌘K / Ctrl+K 全局快捷键
 */
export function useCommandPalette(
  onOpen: () => void,
  onClose: () => void,
  isOpen: boolean,
) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        isOpen ? onClose() : onOpen()
      } else if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onOpen, onClose])
}

/**
 * 监听滚动事件，超过阈值返回 true
 */
export function useScrolledPast(threshold: number = 40): boolean {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}
