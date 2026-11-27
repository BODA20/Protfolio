import { useEffect, useRef } from 'react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

interface NodeParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  pulsePhase: number
}

interface DataPulse {
  fromIdx: number
  toIdx: number
  progress: number
  speed: number
}

/**
 * 60fps Cloud Infrastructure Topology Canvas:
 * Renders glowing electric-cyan server nodes, dynamic network mesh edges,
 * traveling data-flow pulses, and mouse-reactive links.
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

    const configureCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    configureCanvas()

    const isCompact = width < 768
    const nodeCount = isCompact ? 26 : 56
    const maxLinkDist = isCompact ? 115 : 150
    const mouseLinkDist = 180

    const nodes: NodeParticle[] = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.6 + 1.2,
      pulsePhase: Math.random() * Math.PI * 2,
    }))

    const pulses: DataPulse[] = []
    let mouseX = -9999
    let mouseY = -9999
    let scrollOffset = window.scrollY
    let animId = 0
    let resizeTimer = 0
    let frameCount = 0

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
      scrollOffset = window.scrollY
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(configureCanvas, 120)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height)

      // Subtle architectural grid with mild vertical scroll parallax
      const gridSize = 64
      const parallaxY = (scrollOffset * 0.12) % gridSize
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.035)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
      }
      for (let y = -parallaxY; y < height; y += gridSize) {
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
      }
      ctx.stroke()

      frameCount++

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i]
        if (animate) {
          p.x += p.vx
          p.y += p.vy
          p.pulsePhase += 0.025

          if (p.x < 0 || p.x > width) p.vx *= -1
          if (p.y < 0 || p.y > height) p.vy *= -1
        }

        const glowAlpha = 0.45 + 0.35 * Math.sin(p.pulsePhase)
        ctx.fillStyle = `rgba(0, 212, 255, ${glowAlpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()

        // Mouse proximity links
        if (!isTouchDevice && mouseX > -1000) {
          const dxM = mouseX - p.x
          const dyM = mouseY - p.y
          const distM = Math.hypot(dxM, dyM)
          if (distM < mouseLinkDist) {
            const strength = 1 - distM / mouseLinkDist
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.55 * strength})`
            ctx.lineWidth = 1.15
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(mouseX, mouseY)
            ctx.stroke()
          }
        }

        // Mesh connections between nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const p2 = nodes[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxLinkDist) {
            const alpha = 0.22 * (1 - dist / maxLinkDist)
            ctx.strokeStyle = `rgba(14, 165, 233, ${alpha})`
            ctx.lineWidth = 0.9
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()

            // Spawn occasional data-flow packet along active edge
            if (animate && pulses.length < 10 && frameCount % 18 === 0 && Math.random() < 0.035) {
              pulses.push({
                fromIdx: i,
                toIdx: j,
                progress: 0,
                speed: 0.02 + Math.random() * 0.02,
              })
            }
          }
        }
      }

      // Render moving data-packet pulses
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

          ctx.fillStyle = 'rgba(165, 243, 252, 0.95)'
          ctx.beginPath()
          ctx.arc(px, py, 1.8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    if (prefersReducedMotion) {
      drawFrame(false)
    } else {
      const loop = () => {
        if (!document.hidden) {
          drawFrame(true)
        }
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none opacity-75"
    />
  )
}

export default Background
