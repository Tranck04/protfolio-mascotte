import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, Ref } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import gsap from 'gsap'
import { chronologicalJourney, journeyCategories } from '../data/journey'
import { JourneyPanel } from '../components/journey/JourneyPanel'
import { JourneyOverlay } from '../components/journey/JourneyOverlay'

const MOBILE_QUERY = '(max-width: 760px)'

/** Tracks the same breakpoint as the mobile stylesheet, including live resizes. */
function useMobileViewport() {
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

export function JourneyScene({ sceneRef, active, visible, reduced, projects, skills, openProject }: {
  sceneRef: Ref<HTMLElement>; active: boolean; visible: boolean; reduced: boolean; projects: () => void; skills: () => void; openProject: (id: string) => void;
}) {
  const content = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const timelineElement = useRef<HTMLDivElement>(null)
  const mobile = useMobileViewport()
  const [selectedId, setSelectedId] = useState<string | null>(chronologicalJourney[0]?.id ?? null)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [overlayId, setOverlayId] = useState<string | null>(null)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)
  const restoreFocus = useRef(true)
  const savedScroll = useRef({ body: 0, timeline: 0 })
  const displayedId = previewId ?? selectedId
  const entry = chronologicalJourney.find(item => item.id === displayedId) ?? null
  const overlayEntry = overlayId ? chronologicalJourney.find(item => item.id === overlayId) ?? null : null

  useLayoutEffect(() => {
    if (!visible) return
    const ctx = gsap.context(() => {
      const line = content.current!.querySelector('[data-journey-line]')
      const milestones = [...content.current!.querySelectorAll<HTMLElement>('.journey-milestone')]
      const detail = content.current!.querySelector<HTMLElement>('.journey-detail-slot')
      if (reduced) { gsap.set([line, ...milestones, detail].filter(Boolean), { clearProps: 'all' }); return }
      gsap.timeline()
        .fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, .18)
        .fromTo(milestones, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: .06, duration: .42, ease: 'power2.out' }, .3)
        .fromTo(detail, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out' }, .36)
    }, content)
    return () => ctx.revert()
  }, [visible, reduced])

  // Close the sheet when the scene leaves or when a resize crosses into desktop.
  // The reset is deferred so the dialog is never shown for a stale frame.
  useEffect(() => {
    if (active && mobile) return
    if (overlayId === null) return
    restoreFocus.current = active
    queueMicrotask(() => setOverlayId(null))
  }, [active, mobile, overlayId])

  // Keep the selected milestone, its scroll offset and the keyboard focus after closing.
  useEffect(() => {
    if (overlayId !== null) return
    if (body.current) body.current.scrollTop = savedScroll.current.body
    if (timelineElement.current) timelineElement.current.scrollTop = savedScroll.current.timeline
    const trigger = lastTrigger.current
    lastTrigger.current = null
    if (trigger?.isConnected && restoreFocus.current) trigger.focus({ preventScroll: true })
    restoreFocus.current = true
  }, [overlayId])

  const openOverlay = (id: string, trigger: HTMLButtonElement) => {
    savedScroll.current = { body: body.current?.scrollTop ?? 0, timeline: timelineElement.current?.scrollTop ?? 0 }
    lastTrigger.current = trigger
    setPreviewId(null)
    setOverlayId(id)
  }
  const closeOverlay = useCallback((restore = true) => {
    restoreFocus.current = restore
    setOverlayId(null)
  }, [])
  const preview = (id: string) => setPreviewId(current => current === id ? current : id)
  const restore = () => setPreviewId(null)
  const commit = (id: string) => { setSelectedId(id); setPreviewId(null) }
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) restore() }

  const showOverlay = active && mobile && overlayEntry !== null
  return <section className="scene-panel journey-panel" ref={sceneRef} data-scene-scroll="" data-overlay-open={showOverlay ? 'true' : undefined} aria-labelledby="journey-title" aria-hidden={!active} inert={!active}>
    <div className="journey-shell" ref={content} inert={showOverlay}>
      <div className="journey-topline"><span className="eyebrow"><span className="tiny-dot" />03 — PARCOURS</span><span>APPRENDRE / PRATIQUER / ÉVOLUER</span></div>
      <div className="scene-body" ref={body} data-scene-scroll=""><div className="journey-heading"><h2 id="journey-title" tabIndex={-1}>Mon <em>parcours.</em></h2><p>Études, expériences et apprentissages.</p></div>
      <div className="journey-layout">
        <div className="journey-timeline" ref={timelineElement} data-scroll-region="" onPointerLeave={restore} onBlur={handleBlur}>
          <span className="journey-rail" aria-hidden="true" />
          <svg className="journey-line" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true"><path data-journey-line="" d="M1 0 V100" pathLength="1" /></svg>
          <ol aria-label="Parcours du plus récent au plus ancien">{chronologicalJourney.map(item => {
            const isSelected = item.id === selectedId
            const isActive = item.id === displayedId
            return <li key={item.id} className={`journey-milestone category-${item.category} ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''}`}>
              <button type="button" className="journey-trigger" data-journey-trigger={item.id} aria-pressed={isSelected}
                onPointerEnter={event => { if (event.pointerType !== 'touch') preview(item.id) }}
                onFocus={() => preview(item.id)}
                onClick={event => { commit(item.id); if (mobile) openOverlay(item.id, event.currentTarget) }}>
                <span className="journey-point" aria-hidden="true" />
                <span className="journey-event-label"><span className="journey-period">{item.displayPeriod}</span><span className="journey-event-title">{item.title}</span><span className="journey-event-organization">{item.organization}</span><span className="journey-event-category">{journeyCategories[item.category].shortLabel}</span></span>
              </button>
            </li>
          })}</ol>
        </div>
        {!mobile && <div className="journey-detail-slot">
          {entry && <JourneyPanel entry={entry} reduced={reduced} openProject={openProject} />}
        </div>}
      </div>
      </div><div className="journey-bottom"><button className="journey-return" onClick={projects}><ArrowUp size={14} />Projets</button><button className="journey-return" onClick={skills}>Compétences <ArrowDown size={14}/></button></div>
    </div>
    {showOverlay && overlayEntry && <JourneyOverlay entry={overlayEntry} reduced={reduced} onClose={() => closeOverlay()} openProject={id => { closeOverlay(false); openProject(id) }} />}
  </section>
}
