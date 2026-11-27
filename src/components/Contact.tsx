import { FormEvent, useState } from 'react'
import { Mail, Linkedin, Github, Send, Check, Copy } from 'lucide-react'
import Magnetic from './Magnetic'

/**
 * Contact section featuring animated aurora gradient glow, interactive input focus states,
 * mailto dispatch composer, and one-click email copy.
 */
const Contact = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(
      name ? `Portfolio Inquiry from ${name}` : 'Portfolio Inquiry'
    )
    const body = encodeURIComponent(
      `${message}\n\n---\nFrom: ${name || 'Visitor'}${email ? ` (${email})` : ''}`
    )
    window.location.href = `mailto:boda.saber.dev@gmail.com?subject=${subject}&body=${body}`
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('boda.saber.dev@gmail.com')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = 'mailto:boda.saber.dev@gmail.com'
    }
  }

  return (
    <section id="contact" className="relative z-10 py-24 md:py-32 max-w-7xl mx-auto px-6 overflow-hidden">
      {/* Animated gradient glow */}
      <div
        aria-hidden="true"
        className="aurora-drift pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 h-80 w-[min(92vw,760px)] rounded-full bg-gradient-to-r from-sky-500/15 via-cyan-400/20 to-sky-500/15 blur-[110px]"
      />

      <div className="relative z-10 flex items-center gap-4 mb-12">
        <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
          <span className="text-cyan-400 font-mono mr-2">05.</span>Contact
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <h3 className="font-display text-[clamp(1.8rem,3.4vw,2.75rem)] font-bold leading-tight text-white">
            Let&apos;s build resilient{' '}
            <span className="text-cyan-400">cloud backends</span>.
          </h3>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Open to backend engineering roles, distributed systems projects, and cloud
            architecture collaborations.
          </p>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between gap-3 rounded-xl glass-panel p-4">
              <a
                href="mailto:boda.saber.dev@gmail.com"
                className="flex items-center gap-3 text-slate-200 hover:text-cyan-300 transition-colors min-w-0"
              >
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="truncate">boda.saber.dev@gmail.com</span>
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1.5 text-[11px] text-cyan-300 hover:border-cyan-400 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Magnetic strength={0.2}>
                <a
                  href="https://www.linkedin.com/in/abdelrahman-fattouh-1165bb407"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl glass-panel px-4 py-3 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-300 transition-all"
                >
                  <Linkedin className="w-4 h-4 text-cyan-400" />
                  <span>LinkedIn</span>
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a
                  href="https://github.com/BODA20"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl glass-panel px-4 py-3 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-300 transition-all"
                >
                  <Github className="w-4 h-4 text-cyan-400" />
                  <span>GitHub</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl glass-panel p-6 sm:p-8 space-y-5 focus-within:border-cyan-400/45 focus-within:shadow-[0_0_40px_rgba(0,212,255,0.12)] transition-all duration-300"
        >
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="block space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/10 bg-[#040711]/85 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all duration-300 focus:border-cyan-400 focus:bg-[#060c1d] focus:shadow-[0_0_20px_rgba(0,212,255,0.2)] focus:outline-none"
              />
            </label>

            <label className="block space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-white/10 bg-[#040711]/85 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all duration-300 focus:border-cyan-400 focus:bg-[#060c1d] focus:shadow-[0_0_20px_rgba(0,212,255,0.2)] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
              Message
            </span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about your backend or cloud project..."
              className="w-full rounded-xl border border-white/10 bg-[#040711]/85 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all duration-300 focus:border-cyan-400 focus:bg-[#060c1d] focus:shadow-[0_0_20px_rgba(0,212,255,0.2)] focus:outline-none resize-none"
            />
          </label>

          <Magnetic strength={0.2}>
            <button
              type="submit"
              className="inline-flex items-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-widest text-slate-950 transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_26px_rgba(0,212,255,0.45)]"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </Magnetic>
        </form>
      </div>
    </section>
  )
}

export default Contact
