import { ReactNode, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

interface MagneticProps {
  children: ReactNode
  strength?: number
  className?: string
}

/**
 * Applies smooth GSAP magnetic attraction toward the pointer on fine-pointer desktop devices.
 */
const Magnetic = ({ children, strength = 0.28, className = '' }: MagneticProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion, isTouchDevice } = useDeviceCapabilities()

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion || isTouchDevice) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const relX = e.clientX - (rect.left + rect.width / 2)
      const relY = e.clientY - (rect.top + rect.height / 2)
      xTo(relX * strength)
      yTo(relY * strength)
    }

    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)

    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
      gsap.set(el, { x: 0, y: 0 })
    }
  }, [strength, prefersReducedMotion, isTouchDevice])

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  )
}

export default Magnetic
