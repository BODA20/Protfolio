import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ExternalLink,
  Github,
  Shield,
  CreditCard,
  Mail,
  RotateCcw,
  Lock,
  Monitor,
} from 'lucide-react'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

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
  { label: 'Redis Session', detail: 'TTL-backed reset & session store' },
  { label: 'Logout', detail: 'Invalidate active token pair' },
  { label: 'Blacklist', detail: 'Redis token blacklist enforced' },
]

const TECH_CHIPS = [
  'Node.js',
  'TypeScript',
  'Express v5',
  'PostgreSQL 16',
  'Knex.js',
  'Redis 7 (ioredis)',
  'Zod',
  'bcrypt',
  'Nodemailer',
  'Stripe',
  'Jest + Supertest',
  'Docker & Compose',
]

/**
 * Interactive Hospital Management System (PulseCare backend) case study:
 * 1. Scroll-illuminated architecture diagram (+ Stripe & Email side integrations)
 * 2. Animated login/token/Redis blacklist flow
 * 3. Animated stat counters (4 roles, 15m/7d tokens, 145+ commits)
 * 4. Hover-glow tech chips
 * 5. Styled empty browser frame for /public/projects/hospital/ (no invented screenshots)
 * 6. Magnetic Live Demo & GitHub buttons
 */
const HospitalCaseStudy = () => {
  const containerRef = useRef<HTMLElement>(null)
  const [activeArchStep, setActiveArchStep] = useState(0)
  const [activeTokenStep, setActiveTokenStep] = useState(0)
  const [rolesCount, setRolesCount] = useState(0)
  const [accessMins, setAccessMins] = useState(0)
  const [refreshDays, setRefreshDays] = useState(0)
  const [commitsCount, setCommitsCount] = useState(0)
  const { prefersReducedMotion } = useDeviceCapabilities()

  // Animate stat counters & step-by-step architecture lighting on scroll
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (prefersReducedMotion) {
      setRolesCount(4)
      setAccessMins(15)
      setRefreshDays(7)
      setCommitsCount(145)
      setActiveArchStep(ARCH_STEPS.length)
      return
    }

    const counters = { roles: 0, access: 0, refresh: 0, commits: 0 }
    let archTimer: number | undefined

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.to(counters, {
          roles: 4,
          access: 15,
          refresh: 7,
          commits: 145,
          duration: 1.4,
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
        archTimer = window.setInterval(() => {
          step++
          setActiveArchStep(step)
          if (step >= ARCH_STEPS.length && archTimer) {
            window.clearInterval(archTimer)
          }
        }, 260)
      },
    })

    return () => {
      trigger.kill()
      if (archTimer) window.clearInterval(archTimer)
    }
  }, [prefersReducedMotion])

  // Auto-advance token flow gently when not reduced-motion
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
    }, 220)
  }

  return (
    <article
      ref={containerRef}
      data-cursor="Explore"
      className="project-tilt-card rounded-3xl glass-panel border border-cyan-400/25 p-5 sm:p-7 space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
    >
      {/* Header + Magnetic CTAs */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5 border-b border-white/10 pb-5">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              <Shield className="w-3.5 h-3.5" />
              Featured Case Study
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-slate-400">
              Frontend: PulseCare
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Hospital Management System
          </h3>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            RESTful backend for hospital operations (patients, doctors, appointments, visits,
            billing) with a security-first design, RBAC, token rotation, Redis blacklisting,
            Stripe payment intents, and health-check observability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Magnetic strength={0.22}>
            <a
              href="https://hospital-management-system-orpin-eight.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-950 transition-all hover:bg-cyan-300 hover:shadow-[0_0_24px_rgba(0,212,255,0.45)]"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Live Demo</span>
            </a>
          </Magnetic>
          <Magnetic strength={0.22}>
            <a
              href="https://github.com/BODA20/Hospital_management_system"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#040711]/85 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-all hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,212,255,0.28)]"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </Magnetic>
        </div>
      </div>

      {/* 3. Animated Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-cyan-400/15 bg-[#040711]/75 p-5">
          <p className="font-display text-3xl font-bold text-white tabular-nums">{rolesCount}</p>
          <p className="font-mono text-xs text-cyan-300 mt-1">RBAC Roles</p>
          <p className="font-mono text-[11px] text-slate-500 mt-0.5">
            admin • doctor • nurse • patient
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-400/15 bg-[#040711]/75 p-5">
          <p className="font-display text-3xl font-bold text-white tabular-nums">
            {accessMins}m / {refreshDays}d
          </p>
          <p className="font-mono text-xs text-cyan-300 mt-1">JWT Rotation Window</p>
          <p className="font-mono text-[11px] text-slate-500 mt-0.5">
            Access + Refresh with Redis TTL
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-400/15 bg-[#040711]/75 p-5">
          <p className="font-display text-3xl font-bold text-white tabular-nums">
            {commitsCount}+
          </p>
          <p className="font-mono text-xs text-cyan-300 mt-1">Commits</p>
          <p className="font-mono text-[11px] text-slate-500 mt-0.5">
            Jest + Supertest &amp; Docker Compose
          </p>
        </div>
      </div>

      {/* 1. Animated Architecture Diagram */}
      <div className="rounded-2xl border border-cyan-400/15 bg-[#040711]/80 p-5 sm:p-6 space-y-4">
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
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(0,212,255,0.28)]'
                      : 'border-white/10 bg-white/[0.02] text-slate-500'
                  }`}
                >
                  {node}
                </span>
                {idx < ARCH_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-[2px] w-4 rounded-full transition-colors duration-300 ${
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

        {/* Side Integrations: Stripe & Email */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10 font-mono text-xs">
          <span className="text-slate-500 text-[11px] uppercase tracking-wider">
            Service Side Integrations:
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 ${
              activeArchStep >= 7
                ? 'border-sky-400/60 bg-sky-400/10 text-sky-200'
                : 'border-white/10 text-slate-500'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
            Stripe Payment Intents
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 ${
              activeArchStep >= 7
                ? 'border-sky-400/60 bg-sky-400/10 text-sky-200'
                : 'border-white/10 text-slate-500'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-cyan-400" />
            Email (Nodemailer + Redis TTL)
          </span>
        </div>
      </div>

      {/* 2. Animated Login/Token Flow + 5. Browser-Frame Mockup */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-cyan-400/15 bg-[#040711]/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
            <Lock className="w-3.5 h-3.5" />
            <span>Auth &amp; Token Lifecycle</span>
          </div>

          <div className="space-y-2.5">
            {TOKEN_FLOW.map((step, idx) => {
              const isCurrent = activeTokenStep === idx
              return (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => setActiveTokenStep(idx)}
                  className={`w-full text-left flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 font-mono text-xs transition-all duration-300 ${
                    isCurrent
                      ? 'border-cyan-400 bg-cyan-400/12 text-white shadow-[0_0_20px_rgba(0,212,255,0.2)]'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-cyan-400/35'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'
                      }`}
                    />
                    <span className="font-semibold">{step.label}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{step.detail}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 5. Styled Empty Browser-Frame Mockup (no /public/projects/hospital/ assets present) */}
        <div className="lg:col-span-6 rounded-2xl border border-cyan-400/15 bg-[#040711]/90 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#091022] px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            </div>
            <span className="font-mono text-[11px] text-slate-400 truncate max-w-[240px]">
              hospital-management-system-orpin-eight.vercel.app
            </span>
            <Monitor className="w-3.5 h-3.5 text-cyan-400/70" />
          </div>

          <div className="flex-1 min-h-[155px] flex flex-col items-center justify-center p-5 text-center bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.06),transparent_65%)]">
            <div className="rounded-xl border border-dashed border-cyan-400/25 px-5 py-6 max-w-xs space-y-2">
              <p className="font-mono text-xs text-cyan-300">PulseCare Preview Frame</p>
              <p className="font-mono text-[11px] text-slate-500">
                Drop screenshots into /public/projects/hospital/ or open Live Demo above.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tech-Stack Chips with Hover Glow */}
      <div className="flex flex-wrap gap-2 pt-2">
        {TECH_CHIPS.map((tech) => (
          <span
            key={tech}
            className="rounded-lg border border-cyan-400/20 bg-[#040711]/85 px-3 py-1.5 font-mono text-xs text-slate-300 transition-all duration-200 hover:border-cyan-400 hover:text-cyan-200 hover:shadow-[0_0_16px_rgba(0,212,255,0.3)]"
          >
            {tech}
          </span>
        ))}
      </div>
    </article>
  )
}

export default HospitalCaseStudy
