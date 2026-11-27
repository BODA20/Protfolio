import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight } from 'lucide-react'
import DownloadCVButton from './DownloadCVButton'
import LanyardFallback from './LanyardFallback'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

const LanyardScene = lazy(() => import('./LanyardScene'))

const LINE_1 = ['Backend', '&', 'Cloud']
const LINE_2 = ['Engineer']

interface HeroProps {
  ready: boolean
  onNavigate?: (target: string) => void
}

/**
 * Hero section featuring split-text kinetic typography beside a persistent
 * lazy-loaded 3D Rapier physics lanyard badge (CSS-tilt fallback on mobile/reduced-motion).
 */
const Hero = ({ ready, onNavigate }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null)
  const textColRef = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()
  const [isDesktopWidth, setIsDesktopWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  )

  useEffect(() => {
    const onResize = () => setIsDesktopWidth(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const use3D = isDesktopWidth && !prefersReducedMotion && !isTouchDevice

  useEffect(() => {
    if (!ready) return
    const section = sectionRef.current
    if (!section) return

    if (prefersReducedMotion) {
      gsap.set(section.querySelectorAll('.hero-word, .hero-fade'), {
        opacity: 1,
        yPercent: 0,
        y: 0,
      })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo(
        '.hero-kicker',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.65, delay: 0.08 }
      )
        .fromTo(
          '.hero-word',
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 },
          '-=0.35'
        )
        .fromTo(
          '.hero-fade',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 },
          '-=0.55'
        )

      if (textColRef.current) {
        gsap.to(textColRef.current, {
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [ready, prefersReducedMotion])

  const scrollToProjects = () => {
    if (onNavigate) {
      onNavigate('#projects')
    } else {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[92vh] max-w-7xl mx-auto px-6 pt-10 pb-16 flex items-center"
    >
      <div className="grid lg:grid-cols-12 gap-10 items-center w-full">
        {/* Left: Kinetic Typography */}
        <div ref={textColRef} className="lg:col-span-7 space-y-6 will-change-transform">
          <div className="hero-kicker opacity-0 inline-flex items-center gap-2.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-xs text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Abdurrahman Saber Fatouh • Available for Backend &amp; Cloud</span>
          </div>

          <h1 className="font-display text-[clamp(2.85rem,6.8vw,5.5rem)] font-bold tracking-tight leading-[1.02] text-white">
            <span className="flex flex-wrap gap-x-[0.26em]">
              {LINE_1.map((word) => (
                <span key={word} className="inline-block overflow-hidden py-1">
                  <span className="hero-word inline-block opacity-0 will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
            </span>
            <span className="flex flex-wrap gap-x-[0.26em] text-cyan-400 drop-shadow-[0_0_28px_rgba(0,212,255,0.32)]">
              {LINE_2.map((word) => (
                <span key={word} className="inline-block overflow-hidden py-1">
                  <span className="hero-word inline-block opacity-0 will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <p className="hero-fade opacity-0 text-slate-400 text-[clamp(0.95rem,1.25vw,1.125rem)] max-w-xl leading-relaxed">
            Building security-first REST APIs, relational &amp; Redis caching layers, and
            containerized cloud infrastructure with Node.js, TypeScript, PostgreSQL, and AWS.
          </p>

          <div className="hero-fade opacity-0 flex flex-wrap items-center gap-4 pt-2">
            <Magnetic strength={0.22}>
              <button
                type="button"
                onClick={scrollToProjects}
                className="group inline-flex items-center gap-2.5 rounded-lg bg-cyan-400 px-6 py-4 font-mono text-xs font-semibold uppercase tracking-widest text-slate-950 transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_28px_rgba(0,212,255,0.45)]"
              >
                <span>Explore Case Study</span>
                <ArrowDownRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>
            </Magnetic>

            <DownloadCVButton />
          </div>
        </div>

        {/* Right: Persistent 3D Physics Canvas mounted once (empty suspense placeholder prevents static card flash) */}
        <div className="lg:col-span-5 flex items-center justify-center">
          {use3D ? (
            <Suspense fallback={<div className="h-[460px] sm:h-[520px] w-full" aria-hidden="true" />}>
              <LanyardScene ready={ready} />
            </Suspense>
          ) : (
            <LanyardFallback />
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
