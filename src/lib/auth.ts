/**
 * 作者鉴权（软门槛）
 *
 * 安全模型：
 * - Token 暴露在公开前端代码中——不是"防黑客"，是"防误操作 + 软门槛"
 * - 真正的内容保护靠后端 HF write token（写入 Buckets）
 * - 普通访客看不到"编辑"按钮；DevTools 党能看到但需手动构造请求
 */

const ENV_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || ''

/**
 * 是否为作者（编辑入口可见）
 */
export function isAuthor(): boolean {
  if (!ENV_TOKEN) return false
  // 在本地 dev 时，可以临时通过 sessionStorage 强制启用
  if (typeof window !== 'undefined') {
    const override = window.sessionStorage.getItem('blog:is-author')
    if (override === '1') return true
    if (override === '0') return false
  }
  return true
}

/**
 * 获取当前 Admin Token（用于写入请求）
 */
export function getAdminToken(): string {
  if (typeof window !== 'undefined') {
    const override = window.sessionStorage.getItem('blog:admin-token')
    if (override) return override
  }
  return ENV_TOKEN
}

/**
 * 开发者工具：手动开启作者模式
 * 用法：在浏览器 console 跑：
 *   sessionStorage.setItem('blog:is-author', '1')
 *   sessionStorage.setItem('blog:admin-token', '你的token')
 *   location.reload()
 */
export function devEnableAuthorMode(token: string) {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem('blog:is-author', '1')
  window.sessionStorage.setItem('blog:admin-token', token)
}

export function devDisableAuthorMode() {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem('blog:is-author')
  window.sessionStorage.removeItem('blog:admin-token')
}
