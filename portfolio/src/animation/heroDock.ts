export const DOCK_INSET = 0.35

/** Mobile keeps Bloub in the reserved header space while the portrait scrolls. */
export function heroDock(stage: HTMLElement, hero: HTMLElement, frame: HTMLElement, radius: number, heroY = 0) {
  const bounds = stage.getBoundingClientRect()
  const header = hero.querySelector<HTMLElement>('.hero-top')
  if (window.matchMedia('(max-width: 760px)').matches && header) {
    const top = header.getBoundingClientRect()
    return { x: top.right - bounds.left - radius - 4, y: top.bottom - bounds.top - heroY + radius + 16 }
  }
  const photo = frame.getBoundingClientRect()
  return { x: photo.right - bounds.left - radius * DOCK_INSET, y: photo.top - bounds.top - heroY - radius * DOCK_INSET }
}
