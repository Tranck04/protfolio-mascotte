import { useEffect, useState } from 'react'

const MOBILE_QUERY = '(max-width: 760px)'

/** Tracks the same breakpoint as the mobile stylesheet, including live resizes. */
export function useMobileViewport() {
  const read = () => typeof window === 'undefined' ? false
    : typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_QUERY).matches
    : window.innerWidth <= 760
  const [mobile, setMobile] = useState(read)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      const update = () => setMobile(window.innerWidth <= 760)
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const media = window.matchMedia(MOBILE_QUERY)
    const update = () => setMobile(media.matches)
    update()
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', update)
      return () => media.removeEventListener('change', update)
    }
    media.addListener(update)
    return () => media.removeListener(update)
  }, [])
  return mobile
}
