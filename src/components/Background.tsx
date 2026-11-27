import { useEffect, useRef } from 'react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

interface NodeParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  phase: number
}

interface DataPulse {
  fromIdx: number
  toIdx: number
  progress: number
  speed: number
}

/**
 * Cloud-infrastructure backdrop:
 * - Soft drifting aurora gradients
 * - Optimized 60fps canvas (capped DPR <= 2) with glowing nodes, mesh lines,
 *   flowing data packets, mouse links, and scroll parallax.
 */
const Background = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const configure = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    configure()

    const compact = width < 768
    const count = compact ? 26 : 58
    const linkDist = compact ? 115 : 155
    const mouseDist = 185

    const nodes: NodeParticle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 1.5 + 1.2,
      phase: Math.random() * Math.PI * 2,
    }))

    const pulses: DataPulse[] = []
    let mouseX = -9999
    let mouseY = -9999
    let scrollY = window.scrollY
    let animId = 0
    let resizeTimer = 0
    let tick = 0

    const onMouseMove = (e: MouseEvent) => {
      if (isTouchDevice) return
      mouseX = e.clientX
      mouseY = e.clientY
    }

    const onMouseLeave = () => {
      mouseX = -9999
      mouseY = -9999
    }

    const onScroll = () => {
      scrollY = window.scrollY
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(configure, 130)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    const draw = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height)

      // Subtle architectural grid reacting to scroll
      const gridSize = 68
      const yShift = (scrollY * 0.14) % gridSize
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.032)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
      }
      for (let y = -yShift; y < height; y += gridSize) {
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
      }
      ctx.stroke()

      tick++

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i]
        if (animate) {
          p.x += p.vx
          p.y += p.vy
          p.phase += 0.025
          if (p.x < 0 || p.x > width) p.vx *= -1
          if (p.y < 0 || p.y > height) p.vy *= -1
        }

        const alpha = 0.45 + 0.35 * Math.sin(p.phase)
        ctx.fillStyle = `rgba(0, 212, 255, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()

        if (!isTouchDevice && mouseX > -1000) {
          const distM = Math.hypot(mouseX - p.x, mouseY - p.y)
          if (distM < mouseDist) {
            const strength = 1 - distM / mouseDist
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.55 * strength})`
            ctx.lineWidth = 1.1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(mouseX, mouseY)
            ctx.stroke()
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const p2 = nodes[j]
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y)
          if (dist < linkDist) {
            ctx.strokeStyle = `rgba(14, 165, 233, ${0.2 * (1 - dist / linkDist)})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()

            if (animate && pulses.length < 12 && tick % 16 === 0 && Math.random() < 0.04) {
              pulses.push({
                fromIdx: i,
                toIdx: j,
                progress: 0,
                speed: 0.018 + Math.random() * 0.02,
              })
            }
          }
        }
      }

      if (animate) {
        for (let k = pulses.length - 1; k >= 0; k--) {
          const pulse = pulses[k]
          pulse.progress += pulse.speed
          if (pulse.progress >= 1) {
            pulses.splice(k, 1)
            continue
          }
          const from = nodes[pulse.fromIdx]
          const to = nodes[pulse.toIdx]
          const px = from.x + (to.x - from.x) * pulse.progress
          const py = from.y + (to.y - from.y) * pulse.progress

          ctx.fillStyle = 'rgba(186, 230, 253, 0.95)'
          ctx.beginPath()
          ctx.arc(px, py, 1.9, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    if (prefersReducedMotion) {
      draw(false)
    } else {
      const loop = () => {
        if (!document.hidden) draw(true)
        animId = requestAnimationFrame(loop)
      }
      animId = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(animId)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [prefersReducedMotion, isTouchDevice])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Deep cloud aurora blobs */}
      <div className="aurora-drift absolute -top-36 left-[-10%] h-[480px] w-[480px] rounded-full bg-cyan-500/12 blur-[140px]" />
      <div className="aurora-drift absolute top-[45%] right-[-12%] h-[520px] w-[520px] rounded-full bg-sky-600/10 blur-[150px]" />
      <canvas ref={canvasRef} className="h-full w-full opacity-80" />
    </div>
  )
}

export default Background
