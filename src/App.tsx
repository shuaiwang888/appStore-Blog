import { BrowserRouter, Routes, Route } from 'react-router'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CommandPalette } from '@/components/layout/CommandPalette'
import { HomePage } from '@/pages/HomePage'
import { PostsListPage } from '@/pages/PostsListPage'
import { PostDetailPage } from '@/pages/PostDetailPage'
import { AIGeneratorPage } from '@/pages/AIGeneratorPage'
import { AboutPage } from '@/pages/AboutPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-x-hidden bg-bg-base text-ink-primary">
        {/* 全站背景装饰：青蓝光晕 */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-radial-cyan opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-radial-magenta opacity-30"
        />
        {/* 网格背景 */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-grid bg-size-grid opacity-40"
        />

        <Navbar />

        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts" element={<PostsListPage />} />
            <Route path="/posts/:slug" element={<PostDetailPage />} />
            <Route path="/ai" element={<AIGeneratorPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Footer />

        {/* ⌘K 命令面板 */}
        <CommandPalette />
      </div>
    </BrowserRouter>
  )
}

export default App
