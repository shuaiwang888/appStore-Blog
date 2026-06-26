/**
 * 全站常量
 */
export const SITE = {
  name: 'appStore-Blog',
  author: 'appStoreQAQ',
  github: 'https://github.com/shuaiwang888',
  builtWith: 'React + Vite + minimax',
  description: '会自己写文章的极客博客',
  // HF Space URL（生产环境，由 GitHub Actions 注入 VITE_API_BASE）
  apiBase: import.meta.env.VITE_API_BASE || '',
} as const

export const NAV_LINKS = [
  { id: 'home', label: '首页', href: '/' },
  { id: 'posts', label: '博客', href: '/posts' },
  { id: 'ai', label: 'AI 生成', href: '/ai' },
  { id: 'about', label: '关于', href: '/about' },
] as const

export const CATEGORIES = [
  { id: 'tech', label: '技术', emoji: '⚡' },
  { id: 'note', label: '笔记', emoji: '📝' },
  { id: 'review', label: '评测', emoji: '🔍' },
  { id: 'life', label: '生活', emoji: '🌱' },
] as const

export const STATS = {
  posts: 12,
  totalWords: 86420,
  aiGenerated: 8,
  categories: 4,
} as const
