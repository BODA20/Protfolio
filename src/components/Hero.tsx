import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Activity } from 'lucide-react'
import DownloadCVButton from './DownloadCVButton'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

interface HeroProps {
  ready: boolean
  onNavigate?: (target: string) => void
}

const HEADLINE_LINE_1 = ['Backend', '&', 'Aspiring']
const HEADLINE_LINE_2 = ['Cloud', 'Engineer']

/**
 * Kinetic Hero with GSAP split-text reveal, subtle scroll parallax,
 * cloud telemetry aura, and magnetic action buttons.
 */
const Hero = ({ ready, onNavigate }: HeroProps) => {
  const [text, setText] = useState('')
  const fullText = '> root@abdurrahman-server:~$ initializing system...'
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const auraRef = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    if (!ready) return
    if (prefersReducedMotion) {
      setText(fullText)
      return
    }

    let i = 0
    const timer = setInterval(() => {
      setText(fullText.slice(0, i))
      i++
      if (i > fullText.length) clearInterval(timer)
    }, 34)
    return () => clearInterval(timer)
  }, [ready, prefersReducedMotion])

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
        '.hero-name',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.1 }
      )
        .fromTo(
          '.hero-word',
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.075 },
          '-=0.45'
        )
        .fromTo(
          '.hero-fade',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.12 },
          '-=0.55'
        )

      // Subtle scroll-linked parallax on hero aura & content
      if (auraRef.current) {
        gsap.to(auraRef.current, {
          y: 90,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }

      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -36,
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

  const handleDeployClick = () => {
    if (onNavigate) {
      onNavigate('#infrastructure')
    } else {
      document.getElementById('infrastructure')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[88vh] flex flex-col justify-center items-start max-w-7xl mx-auto px-6 py-16 overflow-hidden"
    >
      {/* Ambient electric-cyan cloud infrastructure glow */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 right-[-10%] h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[130px] will-change-transform"
      />

      <div ref={contentRef} className="relative z-10 w-full will-change-transform">
        <div className="font-mono text-cyan-400 text-xs sm:text-sm md:text-base min-h-[1.5rem] mb-6 tracking-wide">
          <span>{text}</span>
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="inline-block w-2 h-4 bg-cyan-400 ml-1 align-middle"
          />
        </div>

        <div className="hero-name mb-3 opacity-0">
          <h2 className="text-[clamp(1.1rem,2vw,1.5rem)] font-mono text-slate-300 tracking-wide">
            Abdurrahman Saber Fatouh
          </h2>
        </div>

        <h1 className="font-display text-[clamp(2.65rem,6.6vw,5.25rem)] font-bold tracking-tight leading-[1.04] mb-6 text-white">
          <span className="flex flex-wrap gap-x-[0.28em]">
            {HEADLINE_LINE_1.map((word) => (
              <span key={word} className="inline-block overflow-hidden py-1">
                <span className="hero-word inline-block will-change-transform opacity-0">
                  {word}
                </span>
              </span>
            ))}
          </span>
          <span className="flex flex-wrap gap-x-[0.28em] text-cyan-400 drop-shadow-[0_0_28px_rgba(0,212,255,0.35)]">
            {HEADLINE_LINE_2.map((word) => (
              <span key={word} className="inline-block overflow-hidden py-1">
                <span className="hero-word inline-block will-change-transform opacity-0">
                  {word}
                </span>
              </span>
            ))}
          </span>
        </h1>

        <p className="hero-fade opacity-0 text-slate-400 font-mono text-[clamp(0.875rem,1.1vw,1rem)] max-w-2xl mb-10 leading-relaxed">
          Architecting secure, scalable systems that don&apos;t break under pressure. Currently
          migrating mental models from monolithic APIs to distributed cloud infrastructures.
        </p>

        <div className="hero-fade opacity-0 flex flex-col sm:flex-row items-start sm:items-center gap-5 mt-2">
          <Magnetic strength={0.22}>
            <motion.button
              type="button"
              onClick={handleDeployClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative flex items-center gap-3 rounded-lg bg-[#0b1222]/90 border border-emerald-400/45 px-8 py-4 font-mono text-emerald-400 text-sm overflow-hidden backdrop-blur-md transition-all duration-300 hover:border-emerald-400 hover:shadow-[0_0_28px_rgba(52,211,153,0.28)]"
            >
              <div className="absolute inset-0 bg-emerald-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <Activity size={18} className="relative z-10 animate-pulse text-emerald-400" />
              <span className="relative z-10">DEPLOY_SYSTEM()</span>
              <div className="absolute right-0 top-0 w-1 h-full bg-emerald-400 animate-pulse glow-green" />
            </motion.button>
          </Magnetic>

          <DownloadCVButton />
        </div>
      </div>
    </section>
  )
}

export default Hero
