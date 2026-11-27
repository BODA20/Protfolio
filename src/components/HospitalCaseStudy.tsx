import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { CreditCard, Mail, RotateCcw, Lock } from 'lucide-react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

const ARCH_STEPS = [
  'Client',
  'Express Router',
  'Auth Middleware',
  'Redis Blacklist Check',
  'RBAC',
  'Controller',
  'Service',
  'PostgreSQL / Redis',
]

const TOKEN_FLOW = [
  { label: 'Login', detail: 'Zod + bcrypt verification' },
  { label: 'JWT Issued', detail: '15m Access + 7d Refresh rotation' },
  { label: 'Redis Session', detail: 'TTL-backed reset & verification store' },
  { label: 'Logout', detail: 'Invalidate active token pair' },
  { label: 'Blacklist', detail: 'Redis token blacklist enforced' },
]

/**
 * Interactive architecture & auth lifecycle showcase rendered inside the
 * Hospital Management System detail view.
 */
const HospitalCaseStudy = () => {
  const [activeArchStep, setActiveArchStep] = useState(0)
  const [activeTokenStep, setActiveTokenStep] = useState(0)
  const [rolesCount, setRolesCount] = useState(0)
  const [accessMins, setAccessMins] = useState(0)
  const [refreshDays, setRefreshDays] = useState(0)
  const [commitsCount, setCommitsCount] = useState(0)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    if (prefersReducedMotion) {
      setRolesCount(4)
      setAccessMins(15)
      setRefreshDays(7)
      setCommitsCount(145)
      setActiveArchStep(ARCH_STEPS.length)
      return
    }

    const counters = { roles: 0, access: 0, refresh: 0, commits: 0 }
    const tween = gsap.to(counters, {
      roles: 4,
      access: 15,
      refresh: 7,
      commits: 145,
      duration: 1.2,
      delay: 0.25,
      ease: 'expo.out',
      onUpdate: () => {
        setRolesCount(Math.round(counters.roles))
        setAccessMins(Math.round(counters.access))
        setRefreshDays(Math.round(counters.refresh))
        setCommitsCount(Math.round(counters.commits))
      },
    })

    let step = 1
    setActiveArchStep(1)
    const archTimer = window.setInterval(() => {
      step++
      setActiveArchStep(step)
      if (step >= ARCH_STEPS.length) window.clearInterval(archTimer)
    }, 220)

    return () => {
      tween.kill()
      window.clearInterval(archTimer)
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    if (prefersReducedMotion) return
    const id = window.setInterval(() => {
      setActiveTokenStep((prev) => (prev + 1) % TOKEN_FLOW.length)
    }, 2200)
    return () => window.clearInterval(id)
  }, [prefersReducedMotion])

  const replayArch = () => {
    if (prefersReducedMotion) return
    setActiveArchStep(0)
    let step = 0
    const timer = window.setInterval(() => {
      step++
      setActiveArchStep(step)
      if (step >= ARCH_STEPS.length) window.clearInterval(timer)
    }, 200)
  }

  return (
    <div className="space-y-6">
      {/* Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-cyan-400/20 bg-[#040711]/80 p-4 sm:p-5">
          <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {rolesCount}
          </p>
          <p className="font-mono text-xs text-cyan-300 mt-1">RBAC Roles</p>
          <p className="font-mono text-[11px] text-slate-400 mt-0.5">
            admin • doctor • nurse • patient
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-400/20 bg-[#040711]/80 p-4 sm:p-5">
          <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {accessMins}m / {refreshDays}d
          </p>
          <p className="font-mono text-xs text-cyan-300 mt-1">Token Rotation</p>
          <p className="font-mono text-[11px] text-slate-400 mt-0.5">
            Access + Refresh with Redis TTL
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-400/20 bg-[#040711]/80 p-4 sm:p-5">
          <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {commitsCount}+
          </p>
          <p className="font-mono text-xs text-cyan-300 mt-1">Commits</p>
          <p className="font-mono text-[11px] text-slate-400 mt-0.5">
            Jest + Supertest &amp; Docker Compose
          </p>
        </div>
      </div>

      {/* Animated Architecture Pipeline */}
      <div className="rounded-2xl border border-cyan-400/20 bg-[#040711]/85 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h4 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
            Request Pipeline Architecture
          </h4>
          <button
            type="button"
            onClick={replayArch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay Flow</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {ARCH_STEPS.map((node, idx) => {
            const lit = idx < activeArchStep
            return (
              <div key={node} className="flex items-center gap-2">
                <span
                  className={`rounded-lg border px-3 py-2 transition-all duration-300 ${
                    lit
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_14px_rgba(0,212,255,0.28)]'
                      : 'border-white/10 bg-white/[0.02] text-slate-400'
                  }`}
                >
                  {node}
                </span>
                {idx < ARCH_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-[2px] w-3.5 rounded-full transition-colors duration-300 ${
                      idx + 1 < activeArchStep
                        ? 'bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.8)]'
                        : 'bg-slate-700'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 font-mono text-xs">
          <span className="text-slate-400 text-[11px] uppercase tracking-wider">
            Side Services:
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 ${
              activeArchStep >= 7
                ? 'border-sky-400/60 bg-sky-400/10 text-sky-200'
                : 'border-white/10 text-slate-400'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
            Stripe Payment Intents
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 ${
              activeArchStep >= 7
                ? 'border-sky-400/60 bg-sky-400/10 text-sky-200'
                : 'border-white/10 text-slate-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-cyan-400" />
            Email (Nodemailer + Redis TTL)
          </span>
        </div>
      </div>

      {/* Animated Login / Token Lifecycle */}
      <div className="rounded-2xl border border-cyan-400/20 bg-[#040711]/85 p-5 space-y-3.5">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
          <Lock className="w-3.5 h-3.5" />
          <span>Auth &amp; Token Lifecycle</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {TOKEN_FLOW.map((step, idx) => {
            const isCurrent = activeTokenStep === idx
            return (
              <button
                key={step.label}
                type="button"
                onClick={() => setActiveTokenStep(idx)}
                className={`text-left rounded-xl border p-3 font-mono text-xs transition-all duration-300 ${
                  isCurrent
                    ? 'border-cyan-400 bg-cyan-400/12 text-white shadow-[0_0_18px_rgba(0,212,255,0.22)]'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isCurrent ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'
                    }`}
                  />
                  <span className="font-semibold">{step.label}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{step.detail}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HospitalCaseStudy
