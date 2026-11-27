import { useEffect, useRef, MouseEvent as ReactMouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Github, Zap, ArrowRight } from 'lucide-react'
import HospitalCaseStudy from './HospitalCaseStudy'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

const NOVA_FLOW = [
  'API Request',
  'Auth Middleware',
  'APIFeatures Class',
  'Mongoose Models',
  'MongoDB Cluster',
]

const NOVA_TECH = ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT']

/**
 * Projects section featuring a pinned horizontal-scroll track on desktop
 * containing the interactive Hospital Management System case study and the
 * smaller Nova Tour API 3D-tilt card.
 */
const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const novaCardRef = useRef<HTMLElement>(null)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  const disableTilt = prefersReducedMotion || isTouchDevice

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track || prefersReducedMotion) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (min-height: 760px)', () => {
      gsap.to(track, {
        x: () => {
          const viewportWidth = section.clientWidth - 48
          return -Math.max(track.scrollWidth - viewportWidth, 0)
        },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 8%',
          end: () => `+=${Math.max(track.scrollWidth - section.clientWidth + 240, 520)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      })
    })

    mm.add('(min-width: 1024px) and (max-height: 759px)', () => {
      gsap.to(track, {
        x: () => {
          const viewportWidth = section.clientWidth - 48
          return -Math.max(track.scrollWidth - viewportWidth, 0)
        },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          end: 'bottom 35%',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      })
    })

    return () => mm.revert()
  }, [prefersReducedMotion])

  const handleNovaMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (disableTilt || !novaCardRef.current) return
    const rect = novaCardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(novaCardRef.current, {
      rotateX: -y * 8,
      rotateY: x * 8,
      duration: 0.35,
      ease: 'power3.out',
      transformPerspective: 900,
    })
  }

  const handleNovaLeave = () => {
    if (disableTilt || !novaCardRef.current) return
    gsap.to(novaCardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.5,
      ease: 'power3.out',
    })
  }

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="py-24 md:py-28 max-w-7xl mx-auto px-6 relative z-10 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-4 flex-1">
          <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
            <span className="text-cyan-400 font-mono mr-2">03.</span>Projects
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
        </div>
        <span className="hidden lg:inline-block font-mono text-[11px] uppercase tracking-widest text-cyan-400/80">
          Scroll to Pan →
        </span>
      </div>

      {/* Horizontal pinned track on desktop, stacked cleanly on mobile */}
      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row gap-8 lg:w-max items-stretch will-change-transform"
      >
        <div className="w-full lg:w-[min(86vw,1060px)] shrink-0">
          <HospitalCaseStudy />
        </div>

        {/* Smaller Nova Tour API Card */}
        <article
          ref={novaCardRef}
          data-cursor="View"
          onMouseMove={handleNovaMove}
          onMouseLeave={handleNovaLeave}
          className="w-full lg:w-[440px] shrink-0 rounded-3xl glass-panel border border-cyan-400/20 hover:border-cyan-400/55 p-7 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 hover:shadow-[0_0_40px_rgba(0,212,255,0.16)] will-change-transform"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                REST API
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-white mb-2">Nova Tour API</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Production-grade REST API for a tour booking platform handling multi-role users,
                complex filtering/sorting/pagination, centralized error handling, and atomic
                booking.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                Data Pipeline
              </p>
              <div className="flex flex-col gap-1.5 font-mono text-xs">
                {NOVA_FLOW.map((step, i) => (
                  <div key={step} className="flex items-center gap-2 text-slate-300">
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{step}</span>
                    {i === 2 && (
                      <span className="ml-auto text-[10px] text-cyan-400/80">filter/sort</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {NOVA_TECH.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-cyan-400/20 bg-[#040711]/85 px-2.5 py-1 font-mono text-xs text-slate-300"
                >
                  {t}
                </span>
              ))}
            </div>

            <Magnetic strength={0.22}>
              <a
                href="https://github.com/BODA20"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#040711]/85 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-cyan-300 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,212,255,0.28)] transition-all"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Profile</span>
              </a>
            </Magnetic>
          </div>
        </article>
      </div>
    </section>
  )
}

export default Projects
