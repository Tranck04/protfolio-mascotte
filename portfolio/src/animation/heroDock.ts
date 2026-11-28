export const DOCK_INSET = 0.35

/** Bloub is anchored to the portrait's top-right corner; the opaque frame masks the overlapped part. */
export function heroDock(stage: HTMLElement, frame: HTMLElement, radius: number, heroY = 0) {
  const bounds = stage.getBoundingClientRect()
  const photo = frame.getBoundingClientRect()
  return { x: photo.right - bounds.left - radius * DOCK_INSET, y: photo.top - bounds.top - heroY - radius * DOCK_INSET }
}

/**
 * Hysteresis for the mobile portrait → navbar handoff.
 * Bloub joins the navbar once it is fully above the scroll area, and returns to
 * the portrait only when it is clearly back inside it (16px of tolerance).
 */
export function heroDockInNav(inNav: boolean, mascotBottom: number, viewportTop: number): boolean {
  if (!inNav && mascotBottom <= viewportTop) return true
  if (inNav && mascotBottom >= viewportTop + 16) return false
  return inNav
}
