import ky from 'ky'
import type { GenerateRequest, Post, PostSummary } from './schemas'
import { getAdminToken } from './auth'
import { SITE } from './constants'

/**
 * 后端 API 客户端
 *
 * - 当 VITE_API_BASE 为空时（本地 dev），所有请求走 mock 数据
 * - 生产环境指向 HF Space（appstoreqaq-appstore-blog-ai.hf.space）
 */

const baseURL = SITE.apiBase

export const http = ky.create({
  prefixUrl: baseURL || 'http://localhost:7860',
  timeout: 60000,
  retry: { limit: 1, methods: ['get'] },
  hooks: {
    beforeRequest: [
      (request) => {
        const token = getAdminToken()
        if (token) request.headers.set('X-Admin-Token', token)
      },
    ],
  },
})

/**
 * 文章列表
 */
export async function fetchPosts(params?: {
  tag?: string
  category?: string
  search?: string
  page?: number
  pageSize?: number
}): Promise<{ items: PostSummary[]; total: number }> {
  if (!baseURL) {
    // 本地 mock：返回内置数据
    const { mockPosts } = await import('@/data/posts')
    return { items: mockPosts, total: mockPosts.length }
  }
  return http.get('api/posts', { searchParams: params as Record<string, string> }).json()
}

/**
 * 单篇文章
 */
export async function fetchPost(slug: string): Promise<Post> {
  if (!baseURL) {
    const { mockPostMap } = await import('@/data/posts')
    const post = mockPostMap.get(slug)
    if (!post) throw new Error(`Post not found: ${slug}`)
    return post
  }
  return http.get(`api/posts/${slug}`).json()
}

/**
 * AI 生成博客（流式 SSE）
 * onChunk 回调每次收到 partial JSON 时触发
 * 返回最终 Post
 */
export async function generatePost(
  req: GenerateRequest,
  onChunk?: (partial: string) => void,
): Promise<Post> {
  if (!baseURL) {
    // 本地 mock：返回一条 demo 文章
    const { mockPostMap } = await import('@/data/posts')
    const demo = mockPostMap.get('welcome-to-appstore-blog')!
    if (onChunk) onChunk(JSON.stringify(demo))
    return demo
  }

  const response = await fetch(`${baseURL}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAdminToken() ? { 'X-Admin-Token': getAdminToken() } : {}),
    },
    body: JSON.stringify(req),
  })

  if (!response.ok) throw new Error(`Generate failed: ${response.status}`)
  if (!response.body) throw new Error('No response body')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    // SSE 格式：data: {...}\n\n
    let idx
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const line = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 2)
      if (line.startsWith('data: ')) {
        const payload = line.slice(6).trim()
        if (payload === '[DONE]') continue
        fullText += payload
        onChunk?.(fullText)
      }
    }
  }

  return JSON.parse(fullText) as Post
}

/**
 * 更新文章（作者）
 */
export async function updatePost(slug: string, post: Post): Promise<void> {
  if (!baseURL) {
    console.warn('[mock] updatePost called but no API base', { slug, post })
    return
  }
  await http.put(`api/posts/${slug}`, { json: post })
}

/**
 * 删除文章（作者）
 */
export async function deletePost(slug: string): Promise<void> {
  if (!baseURL) {
    console.warn('[mock] deletePost called but no API base', { slug })
    return
  }
  await http.delete(`api/posts/${slug}`)
}
