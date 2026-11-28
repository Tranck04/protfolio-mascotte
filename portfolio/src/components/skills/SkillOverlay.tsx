import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { X } from 'lucide-react'
import type { SkillDomain } from '../../data/skills'
import { SkillDetailPanel } from './SkillDetailPanel'

const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Mobile consultation sheet for a skill domain.
 * The outer envelope is shared with ProjectOverlay and JourneyOverlay through
 * `overlays.css`; the fiche itself is the same `SkillDetailPanel` used as the
 * detached desktop panel.
 *
 * When a project case study is stacked above it, `suspended` releases the
 * keyboard so only the top dialog answers. The fiche itself stays mounted and
 * untouched, so closing the project returns to the consulted domain.
 */
export function SkillOverlay({ domain, reduced, suspended = false, onClose, openProject }: {
  domain: SkillDomain
  reduced: boolean
  suspended?: boolean
  onClose: () => void
  openProject: (id: string) => void
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const closingRef = useRef(false)

  useLayoutEffect(() => {
    const panel = panelRef.current
    const backdrop = backdropRef.current
    if (!panel || !backdrop) return
    const focusClose = () => closeRef.current?.focus({ preventScroll: true })
    if (reduced) {
      gsap.set([panel, backdrop], { autoAlpha: 1, clearProps: 'transform' })
      focusClose()
      return
    }
    gsap.set(backdrop, { autoAlpha: 0 })
    gsap.set(panel, { autoAlpha: 0, scale: .97 })
    const timeline = gsap.timeline({ onComplete: focusClose })
      .to(backdrop, { autoAlpha: 1, duration: .2, ease: 'power1.out' }, 0)
      .to(panel, { autoAlpha: 1, scale: 1, duration: .3, ease: 'power2.out' }, 0)
    return () => { timeline.kill() }
  }, [reduced])

  const close = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    const panel = panelRef.current
    const backdrop = backdropRef.current
    if (reduced || !panel || !backdrop) {
      onClose()
      return
    }
    gsap.timeline({ onComplete: onClose })
      .to(backdrop, { autoAlpha: 0, duration: .15, ease: 'power1.in' }, 0)
      .to(panel, { autoAlpha: 0, scale: .97, duration: .22, ease: 'power2.in' }, 0)
  }, [onClose, reduced])

  // Keep the fixed navigation and the page behind the dialog out of reach.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.floating-nav')
    const navWasInert = nav?.hasAttribute('inert') ?? false
    if (nav && !navWasInert) nav.setAttribute('inert', '')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      if (nav && !navWasInert) nav.removeAttribute('inert')
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    // A project study layered above owns the keyboard: leave Escape and Tab to it.
    if (suspended) return
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close()
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(element =>
        !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true' && element.tabIndex !== -1,
      )
      if (!focusables.length) { event.preventDefault(); return }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      if (event.shiftKey) {
        if (current === first || !panel.contains(current)) { event.preventDefault(); last.focus() }
      } else if (current === last || !panel.contains(current)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [close, suspended])

  return <div className="skills-overlay overlay-layer" data-scene-gesture-ignore="" data-skill-overlay="">
    <div className="skills-overlay-backdrop overlay-backdrop" ref={backdropRef} aria-hidden="true" onClick={close} />
    <div className="skills-overlay-panel overlay-panel" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="skill-domain-title" tabIndex={-1}>
      <button ref={closeRef} type="button" className="overlay-close" aria-label="Fermer la fiche compétence" onClick={close}><X size={18} strokeWidth={1.7} /></button>
      <div className="overlay-scroll" data-scroll-region="">
        <SkillDetailPanel domain={domain} reduced={reduced} openProject={openProject} />
      </div>
    </div>
  </div>
}
