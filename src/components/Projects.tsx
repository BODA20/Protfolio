import { useCallback, useEffect, useRef, useState, MouseEvent as ReactMouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Monitor } from 'lucide-react'
import { PROJECTS, ProjectData } from '../data/projects'
import ProjectDetailModal from './ProjectDetailModal'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

interface ProjectsProps {
  onLockScroll?: () => void
  onUnlockScroll?: () => void
}

interface ProjectCardProps {
  project: ProjectData
  disableTilt: boolean
  onOpen: (slug: string, cardEl: HTMLElement | null) => void
}

const ProjectCard = ({ project, disableTilt, onOpen }: ProjectCardProps) => {
  const cardRef = useRef<HTMLElement>(null)

  const handleMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (disableTilt || !cardRef.current) return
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
    if (disableTilt || !cardRef.current) return
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.5,
      ease: 'power3.out',
    })
  }

  return (
    <article
      ref={cardRef}
      data-cursor="View details"
      onClick={() => onOpen(project.slug, cardRef.current)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(project.slug, cardRef.current)
        }
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${project.title}`}
      className="project-card-reveal group cursor-pointer rounded-3xl glass-panel border border-cyan-400/20 hover:border-cyan-400/60 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors duration-300 hover:shadow-[0_0_40px_rgba(0,212,255,0.16)] will-change-transform"
    >
      <div className="space-y-4">
        {/* Small Thumbnail Frame */}
        <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#040711]/90">
          {project.images[0] ? (
            <img
              src={project.images[0]}
              alt={`${project.title} preview`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-expo-out group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.08),transparent_70%)] transition-transform duration-500 ease-expo-out group-hover:scale-105">
              <Monitor className="w-6 h-6 text-cyan-400/75 mb-2" />
              <span className="font-mono text-[11px] text-slate-400">
                /projects/{project.slug}/
              </span>
            </div>
          )}

          <span className="absolute top-3 left-3 rounded-full border border-cyan-400/30 bg-[#040711]/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            {project.role}
          </span>
        </div>

        {/* Title & Unclipped Full Summary */}
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-cyan-200 transition-colors">
            {project.title}
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed">{project.summary}</p>
        </div>
      </div>

      {/* Bottom Essentials: 3-4 Tech Chips + View Details Hint */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap gap-2">
          {project.stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-cyan-400/20 bg-[#040711]/85 px-2.5 py-1 font-mono text-xs text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 font-mono text-xs text-cyan-300">
          <span className="group-hover:translate-x-1 transition-transform duration-300">
            View details
          </span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </article>
  )
}

/**
 * Projects section displaying clean essential cards (never clipped on any viewport)
 * and launching a full-screen GSAP Flip detail view synced with #project-<slug> hashes.
 */
const Projects = ({ onLockScroll, onUnlockScroll }: ProjectsProps) => {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null)
  const savedScrollYRef = useRef(0)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  const activeProject = PROJECTS.find((p) => p.slug === activeSlug) ?? null
  const isModalOpen = Boolean(activeProject)

  // Staggered card entrance on scroll
  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.project-card-reveal',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  // Sync deep-linked hash (#project-<slug>) on load and browser Back/Forward
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash
      if (hash.startsWith('#project-')) {
        const slug = hash.replace('#project-', '')
        const match = PROJECTS.find((p) => p.slug === slug)
        if (match) {
          setSourceRect(null)
          setActiveSlug(match.slug)
          return
        }
      }
      setActiveSlug(null)
    }

    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    window.addEventListener('popstate', syncFromHash)
    return () => {
      window.removeEventListener('hashchange', syncFromHash)
      window.removeEventListener('popstate', syncFromHash)
    }
  }, [])

  // Lock page scroll while detail view is open and restore scroll position on close
  useEffect(() => {
    if (!isModalOpen) return
    savedScrollYRef.current = window.scrollY
    onLockScroll?.()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      onUnlockScroll?.()
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' })
    }
  }, [isModalOpen, onLockScroll, onUnlockScroll])

  const openProject = useCallback((slug: string, cardEl: HTMLElement | null) => {
    setSourceRect(cardEl ? cardEl.getBoundingClientRect() : null)
    setActiveSlug(slug)
    const targetHash = `#project-${slug}`
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash)
    }
  }, [])

  const selectProjectInModal = useCallback((slug: string) => {
    setSourceRect(null)
    setActiveSlug(slug)
    window.history.replaceState(null, '', `#project-${slug}`)
  }, [])

  const closeProject = useCallback(() => {
    setActiveSlug(null)
    if (window.location.hash.startsWith('#project-')) {
      window.history.replaceState(null, '', '#projects')
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="py-24 md:py-28 max-w-7xl mx-auto px-6 relative z-10"
    >
      <div className="flex items-center gap-4 mb-12">
        <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
          <span className="text-cyan-400 font-mono mr-2">03.</span>Projects
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            disableTilt={prefersReducedMotion || isTouchDevice}
            onOpen={openProject}
          />
        ))}
      </div>

      {activeProject && (
        <ProjectDetailModal
          project={activeProject}
          projects={PROJECTS}
          sourceRect={sourceRect}
          onClose={closeProject}
          onSelectProject={selectProjectInModal}
        />
      )}
    </section>
  )
}

export default Projects
