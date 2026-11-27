import { useState, MouseEvent } from 'react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

/**
 * Mobile / reduced-motion lanyard badge with smooth CSS 3D tilt,
 * centered /profile.jpg portrait, and error-logged fallback.
 */
const LanyardFallback = () => {
  const [imgError, setImgError] = useState(false)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 })
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || isTouchDevice) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
    })
  }

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })

  return (
    <div className="relative flex flex-col items-center justify-center py-4 select-none">
      {/* Hanging strap */}
      <div
        aria-hidden="true"
        className="h-14 w-6 rounded-t-sm bg-gradient-to-b from-cyan-500/40 via-slate-800 to-cyan-400/60 border-x border-cyan-400/30"
      />
      {/* Metal clip */}
      <div
        aria-hidden="true"
        className="h-4 w-10 rounded-md bg-gradient-to-b from-slate-300 to-slate-500 border border-slate-200/40 shadow-md -mb-1.5 z-10"
      />

      {/* Badge Card */}
      <div
        onMouseMove={handleMove}
        onMouseLeave={resetTilt}
        style={{
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative w-64 sm:w-72 rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#0b152c] via-[#070d1c] to-[#040711] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_32px_rgba(0,212,255,0.14)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 212, 255, 0.22), rgba(56, 189, 248, 0.08) 38%, transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="holo-sheen pointer-events-none absolute -inset-12 bg-gradient-to-r from-transparent via-cyan-300/10 to-transparent"
        />

        {/* Slot cutout */}
        <div className="mx-auto mb-4 h-2 w-14 rounded-full bg-[#040711] border border-cyan-400/25" />

        {/* Profile photo or monogram fallback */}
        <div className="relative mx-auto mb-5 h-32 w-32 overflow-hidden rounded-2xl border-2 border-cyan-400/55 bg-[#040711] shadow-[0_0_24px_rgba(0,212,255,0.2)]">
          {!imgError ? (
            <img
              src="/profile.jpg"
              alt="Abdelrahman portrait"
              onError={() => {
                console.error('[LanyardFallback] Failed to load profile image at path: /profile.jpg')
                setImgError(true)
              }}
              className="h-full w-full object-cover object-[50%_32%]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-500/20 to-sky-900/40 font-display text-3xl font-bold text-cyan-300">
              AF
            </div>
          )}
        </div>

        <div className="relative z-10 text-center space-y-1.5">
          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            US-EAST-1 // PASS
          </span>
          <h3 className="font-display text-xl font-bold text-white tracking-tight pt-1">
            Abdelrahman
          </h3>
          <p className="font-mono text-xs text-cyan-300/90">Backend &amp; Cloud Engineer</p>
        </div>

        <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>NODE // TS // AWS</span>
          <span className="text-emerald-400">● VERIFIED</span>
        </div>
      </div>
    </div>
  )
}

export default LanyardFallback
