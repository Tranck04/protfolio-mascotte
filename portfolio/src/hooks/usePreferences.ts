import { useEffect, useState } from 'react'

const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* Private browsing can disable storage. */ } }

/** The portfolio is dark only; the motion preference is the single persisted setting. */
export function usePreferences() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches || read('portfolio-motion') === 'reduced')
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
  }, [reduced])
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches || read('portfolio-motion') === 'reduced')
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return { reduced, changeMotion: () => setReduced(v => { write('portfolio-motion', !v ? 'reduced' : 'full'); return !v }) }
}
