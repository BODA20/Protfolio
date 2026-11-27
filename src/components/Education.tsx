import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GraduationCap, Award, Calendar } from 'lucide-react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

gsap.registerPlugin(ScrollTrigger)

const COURSES = [
  {
    name: 'Node.js, Express, MongoDB & More: The Complete Bootcamp',
    provider: 'Udemy',
  },
  {
    name: "TypeScript: The Complete Developer's Guide",
    provider: 'Udemy',
  },
]

/**
 * Education & Certifications section displaying Abdurrahman's B.Sc. program
 * at October 6 University and completed technical bootcamps.
 */
const Education = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const { prefersReducedMotion } = useDeviceCapabilities()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.edu-reveal',
        { opacity: 0, y: 28 },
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
    <section ref={sectionRef} id="education" className="py-24 md:py-28 max-w-7xl mx-auto px-6 relative z-10">
      <div className="edu-reveal flex items-center gap-4 mb-12">
        <h2 className="font-display text-[clamp(1.4rem,2.5vw,2rem)] font-bold text-white tracking-tight">
          <span className="text-cyan-400 font-mono mr-2">04.</span>Education
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/30 via-sky-500/15 to-transparent" />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <article className="edu-reveal lg:col-span-7 rounded-2xl glass-panel p-7 sm:p-8 hover:border-cyan-400/50 transition-colors">
          <div className="flex items-center justify-between gap-4 mb-5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-cyan-400">
              <GraduationCap className="w-4 h-4" />
              Undergraduate Degree
            </span>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
              In Progress
            </span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
            Bachelor of Science in Computer Science and Engineering
          </h3>
          <p className="font-mono text-sm text-cyan-300/90 mb-6">
            October 6 University • 6 October
          </p>

          <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-400 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>09/2024 – 10/2028</span>
          </div>
        </article>

        <div className="edu-reveal lg:col-span-5 flex flex-col gap-4">
          {COURSES.map((course) => (
            <article
              key={course.name}
              className="rounded-2xl glass-panel p-6 flex items-start gap-4 hover:border-cyan-400/50 transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10">
                <Award className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-slate-100 leading-snug mb-1">
                  {course.name}
                </h3>
                <p className="font-mono text-xs text-slate-400">{course.provider}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Education
