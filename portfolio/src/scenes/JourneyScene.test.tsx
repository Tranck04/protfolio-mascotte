// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { JourneyScene } from './JourneyScene'

let root: Root
let host: HTMLDivElement
let openProject: (id: string) => void
let mobile = false
let mediaListeners: Array<() => void> = []

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('innerWidth', 1280)
  vi.stubGlobal('innerHeight', 800)
  mobile = false
  mediaListeners = []
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
    get matches() { return query === '(max-width: 760px)' ? mobile : false },
    media: query,
    onchange: null,
    addEventListener: (_type: string, listener: () => void) => { mediaListeners.push(listener) },
    removeEventListener: (_type: string, listener: () => void) => { mediaListeners = mediaListeners.filter(entry => entry !== listener) },
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })))
  openProject = vi.fn()
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(async () => {
  await act(() => root.unmount())
  host.remove()
  document.querySelectorAll('.floating-nav').forEach(node => node.remove())
  vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals()
})
const trigger = (id: string) => host.querySelector<HTMLButtonElement>(`[data-journey-trigger="${id}"]`)!
const title = () => host.querySelector<HTMLElement>('#journey-panel-title')!.textContent
const render = () => act(() => root.render(<JourneyScene sceneRef={() => {}} active visible reduced projects={() => {}} skills={() => {}} openProject={openProject} />))
const setMobile = async (value: boolean) => {
  mobile = value
  await act(async () => {
    [...mediaListeners].forEach(listener => listener())
    await Promise.resolve()
  })
  await act(async () => { await Promise.resolve() })
}

it('selects the most recent entry by default and keeps the permanent panel visible', async () => {
  await render()
  expect(host.querySelector('#journey-detail-panel')).not.toBeNull()
  expect(title()).toBe('Développeur full-stack')
  expect(trigger('emlink').getAttribute('aria-pressed')).toBe('true')
  expect([...host.querySelectorAll<HTMLElement>('[data-journey-trigger]')].map(node => node.dataset.journeyTrigger)).toEqual(['emlink', 'master-sup2i', 'ecom', 'odc', 'gdsc', 'uptodate', 'licence-ulc'])
})

it('previews a milestone on hover and restores the selection when leaving the timeline', async () => {
  await render()
  const timeline = host.querySelector<HTMLElement>('.journey-timeline')!
  await act(() => trigger('ecom').dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })))
  expect(title()).toBe('Développeur logiciel — Intégration de paiements')
  expect(trigger('emlink').getAttribute('aria-pressed')).toBe('true')
  await act(() => timeline.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' })))
  expect(title()).toBe('Développeur full-stack')
})

it('commits a durable selection on click and renders the populated sections', async () => {
  await render()
  await act(() => trigger('odc').click())
  expect(trigger('odc').getAttribute('aria-pressed')).toBe('true')
  expect(title()).toBe('Programme AWS re/Start')
  expect(host.querySelector('.journey-detail-location')).not.toBeNull()
  expect(host.querySelector('.journey-detail-description')).not.toBeNull()
  expect(host.querySelector('.journey-section h4')?.textContent).toBe('Compétences')
})

it('opens the associated case study when the link is activated', async () => {
  await render()
  await act(() => trigger('emlink').click())
  const link = host.querySelector<HTMLButtonElement>('.journey-panel-link')
  expect(link?.textContent).toContain('Explorer le projet')
  await act(() => link!.click())
  expect(openProject).toHaveBeenCalledWith('projecthub')
})

it('makes focused milestones consultable and keeps keyboard selection accessible', async () => {
  await render()
  await act(() => trigger('master-sup2i').focus())
  expect(title()).toBe('Master en Génie Logiciel')
  await act(() => trigger('master-sup2i').click())
  expect(trigger('master-sup2i').getAttribute('aria-pressed')).toBe('true')
  expect(title()).toBe('Master en Génie Logiciel')
})

it('keeps the permanent desktop panel and never opens a dialog above the breakpoint', async () => {
  await render()
  await act(() => trigger('odc').click())
  expect(host.querySelector('.journey-detail-slot')).not.toBeNull()
  expect(host.querySelector('#journey-detail-panel')).not.toBeNull()
  expect(document.querySelector('.journey-overlay')).toBeNull()
})

it('opens a mobile dialog from a milestone, traps the title and restores focus on Escape', async () => {
  mobile = true
  await render()
  expect(host.querySelector('.journey-detail-slot')).toBeNull()
  await act(() => trigger('odc').click())
  const dialog = document.querySelector<HTMLElement>('.journey-overlay [role="dialog"]')
  expect(dialog).not.toBeNull()
  expect(dialog!.getAttribute('aria-modal')).toBe('true')
  expect(dialog!.getAttribute('aria-labelledby')).toBe('journey-panel-title')
  expect(document.getElementById('journey-panel-title')!.textContent).toBe('Programme AWS re/Start')
  expect(document.activeElement).toBe(document.querySelector('.journey-overlay .overlay-close'))
  expect(trigger('odc').getAttribute('aria-pressed')).toBe('true')
  await act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
  expect(document.querySelector('.journey-overlay')).toBeNull()
  expect(document.activeElement).toBe(trigger('odc'))
})

it('closes the mobile dialog from the backdrop and preserves the timeline selection and scroll', async () => {
  mobile = true
  await render()
  const body = host.querySelector<HTMLElement>('.scene-body')!
  const timeline = host.querySelector<HTMLElement>('.journey-timeline')!
  body.scrollTop = 120
  timeline.scrollTop = 40
  await act(() => trigger('ecom').click())
  expect(document.querySelector('.journey-overlay')).not.toBeNull()
  await act(() => document.querySelector<HTMLElement>('.journey-overlay-backdrop')!.click())
  expect(document.querySelector('.journey-overlay')).toBeNull()
  expect(trigger('ecom').getAttribute('aria-pressed')).toBe('true')
  expect(trigger('ecom').closest('li')!.className).toContain('is-selected')
  expect(body.scrollTop).toBe(120)
  expect(timeline.scrollTop).toBe(40)
})

it('closes the mobile dialog when a resize crosses into desktop and releases every lock', async () => {
  mobile = true
  await render()
  const nav = document.createElement('nav')
  nav.className = 'floating-nav'
  document.body.appendChild(nav)
  const baselineOverflow = document.body.style.overflow
  await act(() => trigger('emlink').click())
  expect(document.querySelector('.journey-overlay')).not.toBeNull()
  expect(nav.hasAttribute('inert')).toBe(true)
  expect(document.body.style.overflow).toBe('hidden')
  await setMobile(false)
  expect(document.querySelector('.journey-overlay')).toBeNull()
  expect(nav.hasAttribute('inert')).toBe(false)
  expect(document.body.style.overflow).toBe(baselineOverflow)
  expect(host.querySelector('.journey-detail-slot')).not.toBeNull()
})
