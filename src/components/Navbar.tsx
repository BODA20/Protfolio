import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, Github, Menu, X } from 'lucide-react'
import Magnetic from './Magnetic'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

interface NavbarProps {
  onNavigate?: (target: string) => void
}

const NAV_ITEMS = [
  { id: 'architecture', label: '/ARCHITECTURE' },
  { id: 'infrastructure', label: '/INFRASTRUCTURE' },
  { id: 'system_logs', label: '/SYSTEM_LOGS' },
]

/**
 * Sticky glassmorphic navbar that hides on scroll down and reveals on scroll up,
 * featuring animated link underlines, magnetic triggers, and an animated mobile drawer.
 */
const Navbar = ({ onNavigate }: NavbarProps) => {
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    let lastY = window.scrollY
    let rafId = 0

    const updateNav = () => {
      const currentY = window.scrollY
      setScrolled(currentY > 24)

      if (!mobileOpen) {
        if (currentY > lastY && currentY > 110) {
          setHidden(true)
        } else if (currentY < lastY || currentY <= 60) {
          setHidden(false)
        }
      }

      lastY = currentY
      rafId = 0
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateNav)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [mobileOpen])

  const handleNavClick = (id: string) => {
    setMobileOpen(false)
    if (onNavigate) {
      onNavigate(`#${id}`)
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleTopClick = () => {
    setMobileOpen(false)
    if (onNavigate) {
      onNavigate('top')
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <motion.header
      initial={prefersReducedMotion ? false : { y: -80, opacity: 0 }}
      animate={{
        y: hidden ? -100 : 0,
        opacity: 1,
      }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#060913]/80 backdrop-blur-xl border-b border-cyan-400/15 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-[#060913]/40 backdrop-blur-md border-b border-white/5'
      }`}
    >
      <nav aria-label="Primary" className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Magnetic strength={0.2}>
          <button
            type="button"
            onClick={handleTopClick}
            className="flex items-center gap-2.5 text-cyan-400 font-mono font-bold tracking-wider text-xs sm:text-sm cursor-pointer hover:text-cyan-300 transition-colors"
          >
            <Terminal size={18} className="shrink-0" />
            <span>AWS_REGION=&quot;us-east-1&quot;</span>
          </button>
        </Magnetic>

        <div className="flex items-center gap-6 md:gap-8">
          <ul className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest text-slate-400">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Magnetic strength={0.22}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      handleNavClick(item.id)
                    }}
                    className="group relative py-1 text-slate-400 hover:text-cyan-300 transition-colors duration-200 inline-block"
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[1.5px] w-full origin-right scale-x-0 bg-gradient-to-r from-cyan-400 to-sky-400 transition-transform duration-300 ease-expo-out group-hover:origin-left group-hover:scale-x-100"
                    />
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>

          <Magnetic strength={0.3}>
            <a
              href="https://github.com/BODA20"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:text-cyan-300 hover:border-cyan-400/50 hover:shadow-[0_0_16px_rgba(0,212,255,0.3)] transition-all duration-300"
              aria-label="GitHub Profile"
            >
              <Github size={18} />
            </a>
          </Magnetic>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40 transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-cyan-400/15 bg-[#060913]/95 backdrop-blur-xl"
          >
            <ul className="flex flex-col px-6 py-5 gap-4 font-mono text-sm tracking-widest">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.25 }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      handleNavClick(item.id)
                    }}
                    className="block py-2 text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
