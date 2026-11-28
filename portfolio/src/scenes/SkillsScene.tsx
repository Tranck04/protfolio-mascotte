import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { skillDomains, skillLevels } from '../data/skills'
import { SkillRadar } from '../components/skills/SkillRadar'
import { SkillDetailPanel } from '../components/skills/SkillDetailPanel'
import { SkillOverlay } from '../components/skills/SkillOverlay'
import { SkillLevelLegend } from '../components/skills/SkillLevelLegend'
import { useSkillSelection } from '../components/skills/useSkillSelection'
import { useMobileViewport } from '../hooks/useMobileViewport'
import { polygonPoints, radarValues } from '../components/skills/radarGeometry'
import { createSkillsEntrance } from '../animation/skillsAnimations'

const polygon = polygonPoints(radarValues(skillDomains.map(domain => domain.level)))

export function SkillsScene({ sceneRef, active, visible, reduced, journey, contact, openProject, projectOpen = false }: {
  sceneRef: Ref<HTMLElement>; active: boolean; visible: boolean; reduced: boolean; journey: () => void; contact: () => void; openProject: (id: string) => void; projectOpen?: boolean;
}) {
  const content = useRef<HTMLDivElement>(null)
  const selection = useSkillSelection(skillDomains)
  const restore = selection.restore
  const mobile = useMobileViewport()
  const [openId, setOpenId] = useState<string | null>(null)
  const hadOverlay = useRef(false)
  const restoreFocus = useRef(true)
  useEffect(() => () => restore(), [active, restore])
  useLayoutEffect(() => {
    if (!visible) return
    const ctx = createSkillsEntrance(content.current!, polygon, reduced)
    return () => ctx.revert()
  }, [visible, reduced])
  const { selected, displayed } = selection
  const overlayDomain = openId ? skillDomains.find(domain => domain.id === openId) ?? null : null
  const showOverlay = active && mobile && overlayDomain !== null

  // Commit the domain and, on mobile, reveal its fiche as a sheet above the radar.
  const selectDomain = (id: string) => {
    selection.select(id)
    if (mobile) setOpenId(id)
  }
  const closeOverlay = () => { restoreFocus.current = true; setOpenId(null) }

  // Close the sheet when the scene leaves or when a resize crosses into desktop.
  useEffect(() => {
    if (active && mobile) return
    if (openId === null) return
    restoreFocus.current = active
    queueMicrotask(() => setOpenId(null))
  }, [active, mobile, openId])

  // Hand keyboard focus back to the consulted radar axis once the sheet is gone.
  useEffect(() => {
    if (openId !== null) { hadOverlay.current = true; return }
    if (!hadOverlay.current) return
    hadOverlay.current = false
    if (!restoreFocus.current) { restoreFocus.current = true; return }
    document.querySelector<HTMLButtonElement>(`.radar-axis-label[data-skill-control="${selected.id}"]`)?.focus({ preventScroll: true })
  }, [openId, selected.id])

  return <section className="scene-panel skills-panel" ref={sceneRef} data-scene-scroll="" data-overlay-open={showOverlay ? 'true' : undefined} aria-labelledby="skills-title" aria-hidden={!active} inert={!active}>
    <div className="skills-shell" ref={content} inert={showOverlay}>
      <div className="skills-topline"><span className="eyebrow"><span className="tiny-dot" />04 — COMPÉTENCES</span><span>COMPRENDRE / CONCEVOIR / CONSTRUIRE</span></div>
      <div className="scene-body" data-scene-scroll=""><div className="skills-heading"><h2 id="skills-title" tabIndex={-1}>Mes <em>compétences.</em></h2><p>Ce que je maîtrise, ce que je construis, ce que j’explore.</p></div>
      <div className="skills-layout"><div className="skills-chart-column"><figure className="skills-chart"><SkillRadar domains={skillDomains} activeId={displayed.id} selectedId={selected.id} preview={selection.preview} select={selectDomain} restore={selection.restore} /></figure><p className="skills-touch-hint">Touchez un domaine pour découvrir mes compétences.</p><div className="skills-chart-footer"><SkillLevelLegend active={active} /></div></div>
        {!mobile && <SkillDetailPanel domain={displayed} reduced={reduced} openProject={id => { selection.select(displayed.id); openProject(id) }} />}
      </div>
      </div><div className="skills-bottom"><button type="button" onClick={journey}><ArrowUp size={14} />Parcours</button><button type="button" onClick={contact}>Contact <ArrowDown size={14} /></button></div>
      <p className="skills-sr-only" role="status" aria-live="polite">Domaine sélectionné : {selected.name}. {skillLevels[selected.level].label}, niveau {selected.level} sur 5. Autoévaluation indicative.</p>
    </div>
    {showOverlay && overlayDomain && <SkillOverlay domain={overlayDomain} reduced={reduced} suspended={projectOpen} onClose={closeOverlay} openProject={openProject} />}
  </section>
}
