import { useState, useEffect } from 'react'
import Magnetic from './Magnetic'

/**
 * System Logs & Contact Console with animated ambient cyan gradient glow,
 * live system uptime counter, and interactive focus/hover protocol gateways.
 */
const Footer = () => {
  const [uptime, setUptime] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setUptime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h}h ${m}m ${s}s`
  }

  return (
    <footer
      id="system_logs"
      className="relative z-10 mt-24 border-t border-cyan-400/15 bg-[#060913]/90 overflow-hidden"
    >
      {/* Animated gradient glow backdrop */}
      <div
        aria-hidden="true"
        className="ambient-drift pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[min(90vw,780px)] rounded-full bg-gradient-to-r from-sky-500/15 via-cyan-400/20 to-sky-500/15 blur-[90px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 font-mono text-sm">
        <div
          tabIndex={0}
          className="rounded-2xl glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 transition-all duration-300 focus-within:border-cyan-400/60 focus-within:shadow-[0_0_32px_rgba(0,212,255,0.2)] focus:border-cyan-400/60 focus:shadow-[0_0_32px_rgba(0,212,255,0.2)]"
        >
          <div className="flex flex-col gap-1.5">
            <div className="text-slate-300">
              <span className="text-emerald-400">root@abdurrahman:</span>
              <span className="text-cyan-400">/var/log</span>$ tail -f system.log
            </div>
            <div className="text-slate-400 text-xs mt-1 leading-relaxed">
              <span className="text-emerald-400">[OK]</span> System online. Uptime:{' '}
              <span className="tabular-nums text-cyan-300">{formatUptime(uptime)}</span>
              <br />
              <span className="text-cyan-400">[INFO]</span> Ready for new connections.
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <Magnetic strength={0.2}>
              <a
                href="mailto:boda.saber.dev@gmail.com"
                className="group relative inline-flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-[#060913]/80 px-5 py-3 text-xs tracking-wider text-slate-300 transition-all duration-300 hover:border-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_24px_rgba(0,212,255,0.25)] focus-visible:border-cyan-400 focus-visible:text-cyan-300 focus-visible:shadow-[0_0_24px_rgba(0,212,255,0.3)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 transition-transform duration-300 group-hover:scale-150" />
                <span>EMAIL_PROTOCOL</span>
              </a>
            </Magnetic>

            <Magnetic strength={0.2}>
              <a
                href="https://www.linkedin.com/in/abdelrahman-fattouh-1165bb407"
                target="_blank"
                rel="noreferrer"
                className="group relative inline-flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-[#060913]/80 px-5 py-3 text-xs tracking-wider text-slate-300 transition-all duration-300 hover:border-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_24px_rgba(0,212,255,0.25)] focus-visible:border-cyan-400 focus-visible:text-cyan-300 focus-visible:shadow-[0_0_24px_rgba(0,212,255,0.3)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400 transition-transform duration-300 group-hover:scale-150" />
                <span>LINKEDIN_GATEWAY</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
