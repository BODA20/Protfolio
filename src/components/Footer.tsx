import { useState, useEffect } from 'react'

/**
 * Compact infrastructure footer with live session uptime and copyright.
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
    <footer className="relative z-10 border-t border-cyan-400/15 bg-[#040711]/90">
      <div className="max-w-7xl mx-auto px-6 py-7 font-mono text-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400">
        <div>
          <span className="text-emerald-400">[OK]</span> Abdurrahman Saber Fatouh • System Uptime:{' '}
          <span className="tabular-nums text-cyan-300">{formatUptime(uptime)}</span>
        </div>
        <div className="text-slate-500">Backend &amp; Cloud Engineer</div>
      </div>
    </footer>
  )
}

export default Footer
