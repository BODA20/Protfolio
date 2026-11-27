import { useState, useEffect, useRef, MouseEvent as ReactMouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Box, Shield, Zap } from 'lucide-react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

interface ProjectItem {
  title: string
  description: string
  tech: string[]
  icon: typeof Shield
  flow: string[]
  code: string
}

const PROJECTS: ProjectItem[] = [
  {
    title: 'Hospital Management System',
    description:
      'A comprehensive, security-first backend for managing patients, medical records, appointments, and access control.',
    tech: ['TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Knex.js'],
    icon: Shield,
    flow: ['Client Req', 'Role Guard (RBAC)', 'Validator', 'Knex Service', 'PostgreSQL Data'],
    code: 'NODE_01',
  },
  {
    title: 'Nova Tour API',
    description:
      'Production-grade REST API for a tour booking platform handling multi-role users, complex filtering, and atomic booking.',
    tech: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT'],
    icon: Zap,
    flow: ['API Request', 'Auth Middleware', 'APIFeatures Class', 'Mongoose Models', 'MongoDB Cluster'],
    code: 'NODE_02',
  },
]

interface ProjectCardProps {
  proj: ProjectItem
  isActive: boolean
  onToggle: () => void
  disable3D: boolean
}

const ProjectCard = ({ proj, isActive, onToggle, disable3D }: ProjectCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const Icon = proj.icon

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (disable3D || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(cardRef.current, {
      rotateX: -y * 7,
      rotateY: x * 7,
      duration: 0.35,
      ease: 'power3.out',
      transformPerspective: 900,
    })
  }

  const handleMouseLeave = () => {
    if (disable3D || !cardRef.current) return
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.5,
      ease: 'power3.out',
    })
  }

  return (
    <motion.article
      ref={cardRef}
      layout
      data-cursor="View"
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-expanded={isActive}
      className="project-card group cursor-pointer rounded-2xl glass-panel border border-cyan-400/20 hover:border-cyan-400/60 p-7 sm:p-8 relative overflow-hidden transition-colors duration-300 hover:shadow-[0_0_40px_rgba(0,212,255,0.16)] will-change-transform"
    >
      {/* Blueprint grid background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,212,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.9) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Interactive blueprint node preview with hover zoom reveal */}
      <div className="relative z-10 mb-6 h-32 w-full overflow-hidden rounded-xl border border-cyan-400/15 bg-[#060913]/80">
        <div className="h-full w-full transition-transform duration-500 ease-expo-out group-hover:scale-105 flex items-center justify-center px-6">
          <svg
            viewBox="0 0 360 96"
            className="w-full h-full max-w-[340px]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M36 48 H126 L160 28 H220 L254 48 H324"
              stroke="rgba(0, 212, 255, 0.35)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M126 48 L160 68 H220 L254 48"
              stroke="rgba(14, 165, 233, 0.35)"
              strokeWidth="1.5"
            />
            {[
              { cx: 36, cy: 48 },
              { cx: 126, cy: 48 },
              { cx: 190, cy: 28 },
              { cx: 190, cy: 68 },
              { cx: 254, cy: 48 },
              { cx: 324, cy: 48 },
            ].map((node, i) => (
              <g key={i}>
                <circle cx={node.cx} cy={node.cy} r="7" fill="#0b1222" stroke="#00d4ff" strokeWidth="1.5" />
                <circle cx={node.cx} cy={node.cy} r="2.5" fill="#00d4ff" />
              </g>
            ))}
          </svg>
        </div>
        <span className="absolute top-3 left-3 font-mono text-[10px] tracking-widest text-cyan-400/80">
          {proj.code}
        </span>
      </div>

      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10">
            <Icon className="w-5 h-5 text-cyan-400" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-100 group-hover:text-white transition-colors">
            {proj.title}
          </h3>
        </div>
        <Box className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
      </div>

      <p className="text-slate-400 font-sans text-sm mb-6 relative z-10 leading-relaxed">
        {proj.description}
      </p>

      <div className="flex flex-wrap gap-2 mb-2 relative z-10">
        {proj.tech.map((t) => (
          <span
            key={t}
            className="px-2.5 py-1 text-xs font-mono rounded-md bg-[#060913]/90 border border-cyan-400/15 text-slate-300"
          >
            {t}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pt-6 mt-6 border-t border-cyan-400/15 relative z-10 overflow-hidden"
          >
            <h4 className="text-xs font-mono text-slate-400 mb-4 uppercase tracking-widest">
              System Flow Architecture
            </h4>
            <div className="flex flex-col gap-2 font-mono text-sm">
              {proj.flow.map((step, stepIdx) => (
                <div key={step} className="flex items-center gap-3">
                  <div className="px-3 py-2 rounded-md border border-cyan-400/20 bg-[#060913] flex-1 text-cyan-300">
                    {step}
                  </div>
                  {stepIdx < proj.flow.length - 1 && (
                    <motion.div
                      initial={{ x: -8, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: stepIdx * 0.1 }}
                    >
                      <ArrowRight className="w-4 h-4 text-cyan-400/70" />
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}

/**
 * Featured Blueprints section with GSAP ScrollTrigger pinned horizontal scroll
 * choreography on desktop and responsive stacked layout on mobile/touch.
 */
const Projects = () => {
  const [activeProject, setActiveProject] = useState<number | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 380)
    return () => window.clearTimeout(timer)
  }, [activeProject])

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track || prefersReducedMotion) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      // Staggered card entrance + pinned horizontal subtle glide across blueprints
      gsap.fromTo(
        '.project-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.18,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      )

      gsap.to(track, {
        x: () => {
          const innerWidth = section.clientWidth - 48
          return -Math.max(track.scrollWidth - innerWidth, 0)
        },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 14%',
          end: '+=420',
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
    })

    mm.add('(max-width: 1023px)', () => {
      gsap.fromTo(
        '.project-card',
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        }
      )
    })

    return () => mm.revert()
  }, [prefersReducedMotion])

  return (
    <section
      ref={sectionRef}
      id="infrastructure"
      className="py-24 md:py-32 max-w-7xl mx-auto px-6 relative z-10 overflow-hidden"
    >
      <div className="flex items-center gap-4 mb-14">
        <h2 className="font-display text-[clamp(1.35rem,2.4vw,1.85rem)] font-bold text-white tracking-wider">
          <span className="text-cyan-400 font-mono">~</span>/FEATURED_BLUEPRINTS
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      <div
        ref={trackRef}
        className="grid lg:grid-cols-2 gap-8 lg:w-[112%] will-change-transform"
      >
        {PROJECTS.map((proj, idx) => (
          <ProjectCard
            key={proj.title}
            proj={proj}
            isActive={activeProject === idx}
            onToggle={() => setActiveProject(activeProject === idx ? null : idx)}
            disable3D={prefersReducedMotion || isTouchDevice}
          />
        ))}
      </div>
    </section>
  )
}

export default Projects
