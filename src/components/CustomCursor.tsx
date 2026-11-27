import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

/**
 * Custom blend-mode cursor follower for desktop fine-pointer devices.
 * Expands on interactive targets and morphs into a pill label when hovering
 * elements with a `data-cursor` attribute (e.g. "View").
 */
const CustomCursor = () => {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [cursorLabel, setCursorLabel] = useState<string | null>(null)
  const [isInteractive, setIsInteractive] = useState(false)
  const [visible, setVisible] = useState(false)
  const visibleRef = useRef(false)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  useEffect(() => {
    if (prefersReducedMotion || isTouchDevice) {
      document.documentElement.classList.remove('custom-cursor-active')
      return
    }

    document.documentElement.classList.add('custom-cursor-active')

    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return

    const xOuter = gsap.quickTo(outer, 'x', { duration: 0.24, ease: 'power3.out' })
    const yOuter = gsap.quickTo(outer, 'y', { duration: 0.24, ease: 'power3.out' })
    const xInner = gsap.quickTo(inner, 'x', { duration: 0.08, ease: 'power3.out' })
    const yInner = gsap.quickTo(inner, 'y', { duration: 0.08, ease: 'power3.out' })

    const onMove = (e: MouseEvent) => {
      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }
      xOuter(e.clientX)
      yOuter(e.clientY)
      xInner(e.clientX)
      yInner(e.clientY)
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return

      const labeledEl = target.closest('[data-cursor]') as HTMLElement | null
      if (labeledEl) {
        setCursorLabel(labeledEl.dataset.cursor || null)
        setIsInteractive(true)
        return
      }

      const interactiveEl = target.closest('a, button, [role="button"], input, textarea')
      setCursorLabel(null)
      setIsInteractive(Boolean(interactiveEl))
    }

    const onLeave = () => {
      visibleRef.current = false
      setVisible(false)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      document.documentElement.classList.remove('custom-cursor-active')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [prefersReducedMotion, isTouchDevice])

  if (prefersReducedMotion || isTouchDevice) return null

  return (
    <>
      <div
        ref={outerRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[90] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-[width,height,padding,background-color,border-color,opacity] duration-200 ease-out will-change-transform ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          cursorLabel
            ? 'h-10 px-4 min-w-[4.5rem] bg-cyan-400 text-slate-950 border border-cyan-200 shadow-[0_0_24px_rgba(0,212,255,0.55)]'
            : isInteractive
            ? 'h-12 w-12 border border-cyan-400/90 bg-cyan-400/10 mix-blend-difference'
            : 'h-8 w-8 border border-cyan-400/60 bg-transparent mix-blend-difference'
        }`}
      >
        {cursorLabel && (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap">
            {cursorLabel}
          </span>
        )}
      </div>

      <div
        ref={innerRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[91] -translate-x-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-cyan-300 transition-opacity duration-150 will-change-transform ${
          visible && !cursorLabel ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  )
}

export default CustomCursor
