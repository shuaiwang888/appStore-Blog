import { useEffect, useRef } from 'react'

interface ParticleFieldProps {
  density?: number // 粒子数 / 10000 像素²
  color?: string
  className?: string
  interactive?: boolean
}

/**
 * 轻量 Canvas 粒子背景
 * - 鼠标移动时粒子轻微扰动
 * - 粒子之间距离近时连线
 * - 自动响应 DPR / 窗口大小
 * - 零外部依赖（替代 ogl/three.js）
 */
export function ParticleField({
  density = 0.8,
  color = 'rgba(0, 217, 255, 0.6)',
  className = 'absolute inset-0 -z-10',
  interactive = true,
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    let raf = 0
    let w = 0
    let h = 0
    let particles: { x: number; y: number; vx: number; vy: number; r: number }[] = []
    const mouse = { x: -9999, y: -9999 }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.scale(dpr, dpr)
      // 按密度计算粒子数
      const target = Math.floor((w * h) / 10000 * density)
      particles = Array.from({ length: target }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
      }))
    }

    const onMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onMouseLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      // 更新粒子位置
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1

        if (interactive) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.hypot(dx, dy)
          if (dist < 100) {
            const force = (100 - dist) / 100
            p.x += (dx / dist) * force * 0.5
            p.y += (dy / dist) * force * 0.5
          }
        }
      }

      // 画线
      ctx.strokeStyle = color
      ctx.lineWidth = 0.5
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < 120) {
            ctx.globalAlpha = 1 - dist / 120
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // 画点
      ctx.globalAlpha = 1
      ctx.fillStyle = color
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    if (interactive) {
      canvas.addEventListener('mousemove', onMouse)
      canvas.addEventListener('mouseleave', onMouseLeave)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      if (interactive) {
        canvas.removeEventListener('mousemove', onMouse)
        canvas.removeEventListener('mouseleave', onMouseLeave)
      }
    }
  }, [density, color, interactive])

  return <canvas ref={canvasRef} className={className} aria-hidden />
}
