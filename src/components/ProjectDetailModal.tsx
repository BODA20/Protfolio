import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import {
  X,
  ExternalLink,
  Github,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Monitor,
  Layers,
} from 'lucide-react'
import { ProjectData } from '../data/projects'
import HospitalCaseStudy from './HospitalCaseStudy'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(Flip)

interface ProjectDetailModalProps {
  project: ProjectData
  projects: ProjectData[]
  sourceRect: DOMRect | null
  onClose: () => void
  onSelectProject: (slug: string) => void
}

/**
 * Full-screen scrollable project detail view with:
 * - Shared-element GSAP Flip-style expand transition from the clicked card
 * - Staggered content reveal
 * - Focus trap + Escape + backdrop click close
 * - Previous / Next project navigation
 */
const ProjectDetailModal = ({
  project,
  projects,
  sourceRect,
  onClose,
  onSelectProject,
}: ProjectDetailModalProps) => {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const hasAnimatedEntrance = useRef(false)
  const { prefersReducedMotion } = useDeviceCapabilities()

  const currentIdx = projects.findIndex((p) => p.slug === project.slug)
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length]
  const nextProject = projects[(currentIdx + 1) % projects.length]

  // Shared-element entrance from card rect -> full-screen panel (runs once on initial modal open)
  useLayoutEffect(() => {
    const backdrop = backdropRef.current
    const panel = panelRef.current
    if (!panel || !backdrop) return

    if (prefersReducedMotion || hasAnimatedEntrance.current) {
      gsap.set(backdrop, { opacity: 1 })
      gsap.set(panel, { clearProps: 'transform,opacity' })
      return
    }

    hasAnimatedEntrance.current = true

    const ctx = gsap.context(() => {
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power3.out' })

      if (sourceRect) {
        const targetRect = panel.getBoundingClientRect()
        const dx = sourceRect.left + sourceRect.width / 2 - (targetRect.left + targetRect.width / 2)
        const dy = sourceRect.top + sourceRect.height / 2 - (targetRect.top + targetRect.height / 2)
        const sx = Math.max(sourceRect.width / targetRect.width, 0.25)
        const sy = Math.max(sourceRect.height / targetRect.height, 0.2)

        gsap.fromTo(
          panel,
          { x: dx, y: dy, scaleX: sx, scaleY: sy, opacity: 0.65 },
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            duration: 0.55,
            ease: 'expo.out',
            clearProps: 'transform',
          }
        )
      } else {
        gsap.fromTo(
          panel,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform' }
        )
      }
    })

    return () => ctx.revert()
  }, [prefersReducedMotion, sourceRect])

  // Staggered content reveal whenever active project changes
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    panel.scrollTop = 0

    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.detail-stagger',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', delay: 0.12 }
      )
    }, panelRef)

    return () => ctx.revert()
  }, [project.slug, prefersReducedMotion])

  // Focus trap + Escape key handling
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null)

        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return (
    <div
      ref={backdropRef}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#02040b]/85 backdrop-blur-xl p-3 sm:p-6 md:p-8"
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl border border-cyan-400/25 bg-[#070d1d]/95 p-5 sm:p-8 md:p-10 shadow-[0_32px_100px_rgba(0,0,0,0.8),0_0_48px_rgba(0,212,255,0.12)]"
      >
        {/* Top bar */}
        <div className="detail-stagger flex items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <span className="inline-block rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              {project.role}
            </span>
            <h2
              id="project-detail-title"
              className="font-display text-[clamp(1.75rem,3.5vw,2.65rem)] font-bold text-white tracking-tight"
            >
              {project.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-slate-300 hover:border-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview & Magnetic Action Links */}
        <div className="detail-stagger py-6 space-y-6 border-b border-white/10">
          <div className="space-y-2">
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">Overview</h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {project.description}
            </p>
          </div>

          {(project.demoUrl || project.githubUrl) && (
            <div className="flex flex-wrap gap-3">
              {project.demoUrl && (
                <Magnetic strength={0.22}>
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-950 transition-all hover:bg-cyan-300 hover:shadow-[0_0_24px_rgba(0,212,255,0.45)]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Live Demo</span>
                  </a>
                </Magnetic>
              )}

              {project.githubUrl && (
                <Magnetic strength={0.22}>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#040711]/90 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-all hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,212,255,0.28)]"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                </Magnetic>
              )}
            </div>
          )}
        </div>

        {/* Key Features + Tech Stack */}
        <div className="detail-stagger py-6 grid md:grid-cols-12 gap-6 border-b border-white/10">
          <div className="md:col-span-7 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
              Key Features
            </h3>
            <ul className="space-y-2.5">
              {project.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
              Architecture &amp; Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-cyan-400/20 bg-[#040711]/85 px-3 py-1.5 font-mono text-xs text-slate-200 transition-all hover:border-cyan-400 hover:text-cyan-200 hover:shadow-[0_0_14px_rgba(0,212,255,0.28)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {project.architectureFlow && project.architectureFlow.length > 0 && (
              <div className="pt-3 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Request Pipeline</span>
                </p>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                  {project.architectureFlow.map((step, i) => (
                    <span key={step} className="inline-flex items-center gap-1.5">
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-slate-300">
                        {step}
                      </span>
                      {i < project.architectureFlow!.length - 1 && (
                        <span className="text-cyan-400">→</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Case Study (Hospital Management System) */}
        {project.hasInteractiveCaseStudy && (
          <div className="detail-stagger py-6 border-b border-white/10">
            <HospitalCaseStudy />
          </div>
        )}

        {/* Screenshot Gallery (or styled empty browser frame when no files exist) */}
        <div className="detail-stagger py-6 space-y-4 border-b border-white/10">
          <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
            Screenshots
          </h3>

          {project.images.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {project.images.map((src, idx) => (
                <div
                  key={src}
                  className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#040711]"
                >
                  <img
                    src={src}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-auto object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-cyan-400/15 bg-[#040711]/90 overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#091022] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                </div>
                <span className="font-mono text-[11px] text-slate-400 truncate max-w-[260px]">
                  {project.demoUrl
                    ? project.demoUrl.replace(/^https?:\/\//, '')
                    : `/public/projects/${project.slug}/`}
                </span>
                <Monitor className="w-3.5 h-3.5 text-cyan-400/70" />
              </div>

              <div className="min-h-[150px] flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.06),transparent_65%)]">
                <div className="rounded-xl border border-dashed border-cyan-400/25 px-5 py-5 max-w-md space-y-1.5">
                  <p className="font-mono text-xs text-cyan-300">Styled Preview Frame</p>
                  <p className="font-mono text-[11px] text-slate-400">
                    No screenshots found in /public/projects/{project.slug}/.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Prev / Next Navigation */}
        <div className="detail-stagger pt-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectProject(prevProject.slug)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="truncate max-w-[140px] sm:max-w-none">{prevProject.title}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectProject(nextProject.slug)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
          >
            <span className="truncate max-w-[140px] sm:max-w-none">{nextProject.title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetailModal
