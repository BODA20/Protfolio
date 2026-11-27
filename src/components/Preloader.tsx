import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

interface PreloaderProps {
  onComplete: () => void
}

/**
 * Cloud-node boot sequence preloader with animated name reveal and progress bar.
 * Transitions smoothly into the main experience via GSAP.
 */
const Preloader = ({ onComplete }: PreloaderProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const [percent, setPercent] = useState(0)
  const [done, setDone] = useState(false)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    if (prefersReducedMotion) {
      setPercent(100)
      setDone(true)
      onComplete()
      return
    }

    const counter = { value: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true)
          onComplete()
        },
      })

      tl.fromTo(
        labelRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      )
        .to(
          counter,
          {
            value: 100,
            duration: 1.0,
            ease: 'expo.out',
            onUpdate: () => setPercent(Math.round(counter.value)),
          },
          '-=0.15'
        )
        .to(
          progressBarRef.current,
          {
            scaleX: 1,
            duration: 1.0,
            ease: 'expo.out',
          },
          '<'
        )
        .to(containerRef.current, {
          yPercent: -100,
          duration: 0.7,
          ease: 'expo.inOut',
          delay: 0.12,
        })
    }, containerRef)

    return () => ctx.revert()
  }, [prefersReducedMotion, onComplete])

  if (done) return null

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060913] px-6 will-change-transform"
    >
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

      <div ref={labelRef} className="relative z-10 w-full max-w-sm space-y-5">
        {/* Cloud infrastructure node pulse */}
        <div className="flex items-center justify-between font-mono text-xs tracking-widest text-cyan-400/90">
          <span className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
            </span>
            AWS_REGION=&quot;us-east-1&quot;
          </span>
          <span className="tabular-nums text-slate-300">{String(percent).padStart(3, '0')}%</span>
        </div>

        {/* Name reveal */}
        <div className="overflow-hidden">
          <p className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Abdurrahman Fatouh
          </p>
        </div>

        {/* GPU-composited progress bar */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-slate-800/80">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full origin-left bg-gradient-to-r from-sky-500 via-cyan-400 to-cyan-200 shadow-[0_0_16px_rgba(0,212,255,0.6)] will-change-transform"
          />
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">
          Initializing Cloud Topology
        </p>
      </div>
    </div>
  )
}

export default Preloader
