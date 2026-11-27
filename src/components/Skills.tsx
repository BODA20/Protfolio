import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Server, Database, Cloud } from 'lucide-react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

const MARQUEE_TECH = [
  'Node.js',
  'TypeScript',
  'Express',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'AWS',
  'Docker',
]

const TechGlyph = ({ name }: { name: string }) => {
  switch (name) {
    case 'Node.js':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 2.5L20.5 7.4v9.2L12 21.5l-8.5-4.9V7.4L12 2.5z" />
          <path d="M9.5 14.5V9.5l5 5v-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'TypeScript':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M7.5 11.5h4M9.5 11.5v5.5M14 15.5c.6.8 1.5 1.2 2.4 1 .9-.2 1.4-.9 1.2-1.7-.2-.8-1-1.1-1.9-1.4-.9-.3-1.5-.7-1.4-1.5.1-.8.9-1.3 1.8-1.2.7.1 1.3.4 1.7.9" strokeLinecap="round" />
        </svg>
      )
    case 'Express':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M4 8h8M4 12h6M4 16h8M14.5 9l5 7M19.5 9l-5 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'PostgreSQL':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="7" ry="3" />
          <path d="M5 6.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
          <path d="M5 11.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
        </svg>
      )
    case 'MongoDB':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 3c3.5 3.8 5 7.1 5 10.2 0 3.1-2.1 5.4-5 6.8-2.9-1.4-5-3.7-5-6.8C7 10.1 8.5 6.8 12 3z" />
          <path d="M12 8v13" strokeLinecap="round" />
        </svg>
      )
    case 'Redis':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <polygon points="12 3 21 7.5 12 12 3 7.5 12 3" />
          <path d="M3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'AWS':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M6.5 15.5h11a3.5 3.5 0 0 0 .4-6.98A5.5 5.5 0 0 0 7.2 7.4 4 4 0 0 0 6.5 15.5z" />
          <path d="M5 18.5c4.5 2 9.5 2 14 0" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <rect x="4" y="10" width="4" height="4" rx="0.5" />
          <rect x="9" y="10" width="4" height="4" rx="0.5" />
          <rect x="14" y="10" width="4" height="4" rx="0.5" />
          <rect x="9" y="5" width="4" height="4" rx="0.5" />
          <path d="M3 15.5c1.5 2.5 5 3.5 9.5 3.5 5 0 8-2 9.5-5" strokeLinecap="round" />
        </svg>
      )
  }
}

/**
 * Skills section with infinite infrastructure marquee and staggered ScrollTrigger stack racks.
 */
const Skills = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const { prefersReducedMotion } = useDeviceCapabilities()

  const racks = [
    {
      id: 'backend',
      icon: Server,
      title: 'Backend Core',
      items: ['Node.js & Express v5', 'TypeScript', 'RESTful API Design', 'Zod Validation', 'JWT & RBAC Security'],
    },
    {
      id: 'data',
      icon: Database,
      title: 'Data & Caching',
      items: ['PostgreSQL 16 & Knex.js', 'MongoDB & Mongoose', 'Redis 7 (ioredis)', 'Migrations & Indexing', 'Transactions & TTL'],
    },
    {
      id: 'infra',
      icon: Cloud,
      title: 'Cloud & DevOps',
      items: ['AWS (EC2, S3, SNS, CloudFront)', 'Docker & Docker Compose', 'CI/CD Pipelines', 'Linux (Ubuntu) & WSL', 'Jest & Supertest'],
    },
  ]

  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skills-reveal',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.12,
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

  return (
    <section ref={sectionRef} id="skills" className="py-24 md:py-28 max-w-7xl mx-auto px-6 relative z-10">
      <div className="skills-reveal flex items-center gap-4 mb-12">
        <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
          <span className="text-cyan-400 font-mono mr-2">02.</span>Skills &amp; Infrastructure
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      {/* Infinite Tech Marquee */}
      <div
        aria-label="Core Stack Marquee"
        className="skills-reveal marquee-container relative mb-12 overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#091022]/70 py-4 backdrop-blur-md"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#040711] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#040711] to-transparent" />

        <div className="marquee-track items-center">
          {[...MARQUEE_TECH, ...MARQUEE_TECH].map((tech, idx) => (
            <div
              key={`${tech}-${idx}`}
              className="mx-3.5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 transition-colors hover:border-cyan-400/45"
            >
              <TechGlyph name={tech} />
              <span className="font-mono text-xs tracking-wider text-slate-200 whitespace-nowrap">
                {tech}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {racks.map((rack) => {
          const Icon = rack.icon
          return (
            <article
              key={rack.id}
              className="skills-reveal group relative rounded-2xl glass-panel p-7 overflow-hidden transition-all duration-300 hover:border-cyan-400/55 hover:shadow-[0_0_32px_rgba(0,212,255,0.14)]"
            >
              <div className="absolute top-0 right-0 p-3 opacity-45 group-hover:opacity-100 transition-opacity">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </div>

              <div className="flex items-center gap-3.5 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10">
                  <Icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="font-mono text-xs tracking-widest uppercase text-slate-200">
                  {rack.title}
                </h3>
              </div>

              <ul className="space-y-3">
                {rack.items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-sm bg-cyan-400/45 group-hover:bg-cyan-400 transition-colors" />
                    <span className="font-mono text-sm text-slate-400 group-hover:text-slate-100 transition-colors">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Skills
