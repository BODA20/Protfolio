import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Background from './components/Background'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Education from './components/Education'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Preloader from './components/Preloader'
import CustomCursor from './components/CustomCursor'
import ScrollProgress from './components/ScrollProgress'
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

function App() {
  const [preloaderDone, setPreloaderDone] = useState(false)
  const lenisRef = useRef<Lenis | null>(null)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    if (prefersReducedMotion) return

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true)
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
  }, [])

  const handleLockScroll = useCallback(() => {
    lenisRef.current?.stop()
  }, [])

  const handleUnlockScroll = useCallback(() => {
    lenisRef.current?.start()
  }, [])

  const handleNavigate = useCallback(
    (target: string) => {
      if (lenisRef.current && !prefersReducedMotion) {
        if (target === 'top') {
          lenisRef.current.scrollTo(0, { duration: 1.1 })
        } else {
          lenisRef.current.scrollTo(target, { offset: -64, duration: 1.1 })
        }
        return
      }

      if (target === 'top') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      } else {
        document
          .querySelector(target)
          ?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
      }
    },
    [prefersReducedMotion]
  )

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen relative font-sans bg-[#040711] text-slate-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:rounded-md focus:bg-cyan-400 focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-slate-950"
        >
          Skip to content
        </a>

        <Preloader onComplete={handlePreloaderComplete} />
        <CustomCursor />
        <ScrollProgress />
        <Background />

        {/* Subtle grain texture overlay */}
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-[5] opacity-[0.035]"
        />

        <Navbar onNavigate={handleNavigate} />

        <main id="main-content" className="relative z-10 pt-20">
          <Hero ready={preloaderDone} onNavigate={handleNavigate} />
          <About />
          <Skills />
          <Projects onLockScroll={handleLockScroll} onUnlockScroll={handleUnlockScroll} />
          <Education />
          <Contact />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}

export default App
