import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Cpu, ShieldCheck, Container } from 'lucide-react'
import DownloadCVButton from './DownloadCVButton'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

/**
 * About section combining Abdurrahman's real engineering profile with
 * a cloud-node telemetry specification panel.
 */
const About = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-reveal',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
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
    <section ref={sectionRef} id="about" className="py-24 md:py-28 max-w-7xl mx-auto px-6 relative z-10">
      <div className="about-reveal flex items-center gap-4 mb-12">
        <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
          <span className="text-cyan-400 font-mono mr-2">01.</span>About
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="about-reveal lg:col-span-7 space-y-5">
          <p className="font-display text-[clamp(1.25rem,2vw,1.65rem)] font-medium text-slate-100 leading-snug">
            Architecting secure, scalable systems that don&apos;t break under pressure.
          </p>
          <p className="text-slate-400 leading-relaxed text-[clamp(0.95rem,1.1vw,1.05rem)]">
            I&apos;m <strong className="text-slate-100 font-medium">Abdurrahman Saber Fatouh</strong>{' '}
            (Abdelrahman), a Computer Science and Engineering undergraduate specializing in backend
            development with Node.js, Express, and TypeScript.
          </p>
          <p className="text-slate-400 leading-relaxed text-[clamp(0.95rem,1.1vw,1.05rem)]">
            I design relational and NoSQL data layers using PostgreSQL, Knex.js migrations, MongoDB,
            and Redis caching—and I&apos;m actively advancing my cloud and DevOps engineering practice
            across AWS, Docker multi-stage containers, and CI/CD pipelines.
          </p>

          <div className="pt-3">
            <DownloadCVButton />
          </div>
        </div>

        <div className="about-reveal lg:col-span-5 rounded-2xl glass-panel p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-cyan-400/15 pb-4">
            <span className="font-mono text-xs tracking-widest uppercase text-cyan-400">
              node_profile.json
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              AVAILABLE
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Cpu className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500 text-[11px] uppercase tracking-wider">Primary Focus</p>
                <p className="text-slate-200">Backend APIs, Distributed Systems &amp; Cloud</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500 text-[11px] uppercase tracking-wider">Engineering Style</p>
                <p className="text-slate-200">RBAC, Token Rotation, Validation &amp; Testing</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Container className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500 text-[11px] uppercase tracking-wider">Location &amp; Languages</p>
                <p className="text-slate-200">6 October, Egypt • Arabic (Native), English</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
