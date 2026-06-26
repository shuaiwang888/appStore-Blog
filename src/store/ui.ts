import { create } from 'zustand'

/**
 * 全局 UI 状态（主题、命令面板、移动菜单）
 */

interface UIState {
  theme: 'dark' | 'light'
  setTheme: (t: 'dark' | 'light') => void
  toggleTheme: () => void

  commandOpen: boolean
  setCommandOpen: (open: boolean) => void
  toggleCommand: () => void

  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void

  /** 当前编辑的文章 slug（null = 未编辑） */
  editingSlug: string | null
  setEditingSlug: (slug: string | null) => void
}

export const useUI = create<UIState>((set, get) => ({
  theme: 'dark',
  setTheme: (theme) => {
    set({ theme })
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark')
    }
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(next)
  },

  commandOpen: false,
  setCommandOpen: (open) => set({ commandOpen: open }),
  toggleCommand: () => set({ commandOpen: !get().commandOpen }),

  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

  editingSlug: null,
  setEditingSlug: (slug) => set({ editingSlug: slug }),
}))
