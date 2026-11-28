// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest'
import { heroDock, heroDockInNav } from './heroDock'

afterEach(() => { document.body.innerHTML = '' })

function setup() {
  document.body.innerHTML = '<main><div class="portrait-frame"></div></main>'
  const stage = document.querySelector('main')!
  const frame = document.querySelector<HTMLElement>('.portrait-frame')!
  stage.getBoundingClientRect = () => new DOMRect(0, 0, 390, 844)
  frame.getBoundingClientRect = () => new DOMRect(35, 900, 320, 364)
  return { stage, frame }
}

it('anchors Bloub to the portrait top-right corner, with scene-translation compensation', () => {
  const { stage, frame } = setup()
  expect(heroDock(stage, frame, 60)).toEqual({ x: 334, y: 879 })
  expect(heroDock(stage, frame, 60, 844)).toEqual({ x: 334, y: 35 })
})

it('hands Bloub to the navbar only after it fully leaves the scroll area, with hysteresis', () => {
  // portrait: not in nav while the mascot is still inside the scroll area
  expect(heroDockInNav(false, 200, 100)).toBe(false)
  // mascot bottom reaches the scroll-area top → join the navbar
  expect(heroDockInNav(false, 100, 100)).toBe(true)
  // stays in the navbar within the 16px tolerance to avoid flicker
  expect(heroDockInNav(true, 110, 100)).toBe(true)
  // clearly back inside → return to the portrait dock
  expect(heroDockInNav(true, 116, 100)).toBe(false)
  expect(heroDockInNav(true, 220, 100)).toBe(false)
})
