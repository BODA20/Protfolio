import { useState, useEffect } from 'react'

export interface DeviceCapabilities {
  prefersReducedMotion: boolean
  isTouchDevice: boolean
}

/**
 * Tracks user motion preferences and pointer capabilities so heavy effects
 * (custom cursor, 3D tilt, magnetic attraction) disable cleanly on touch
 * or reduced-motion environments.
 */
export function useDeviceCapabilities(): DeviceCapabilities {
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() => {
    if (typeof window === 'undefined') {
      return { prefersReducedMotion: false, isTouchDevice: false }
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches
    return { prefersReducedMotion: reduced, isTouchDevice: coarse }
  })

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(hover: none), (pointer: coarse)')

    const update = () => {
      setCapabilities({
        prefersReducedMotion: motionQuery.matches,
        isTouchDevice: pointerQuery.matches,
      })
    }

    motionQuery.addEventListener('change', update)
    pointerQuery.addEventListener('change', update)
    return () => {
      motionQuery.removeEventListener('change', update)
      pointerQuery.removeEventListener('change', update)
    }
  }, [])

  return capabilities
}
