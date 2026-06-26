import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // GitHub Pages 子路径：默认 '/'（本地 dev/preview），生产构建由 CI 注入 VITE_BASE=/appStore-Blog/
  base: process.env.VITE_BASE || '/',
  server: {
    port: 5174, // 避免与 Personal-Resume 的 5173 冲突
    open: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // 拆包：让 react / framer / 编辑器等各自独立、长期可缓存
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('framer-motion')) return 'framer'
          if (id.includes('lucide-react')) return 'icons'
          if (id.includes('@uiw/react-md-editor')) return 'editor'
          if (id.includes('mermaid')) return 'mermaid'
          if (id.includes('highlight.js')) return 'highlight'
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router/') ||
            id.includes('node_modules/react-intersection-observer/')
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
  preview: {
    port: 4174,
  },
})
