// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { heroDock } from './heroDock'

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks() })

function setup(mobile: boolean) {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: mobile } as MediaQueryList)
  document.body.innerHTML = '<main><section><header class="hero-top"></header><div class="portrait-frame"></div></section></main>'
  const stage = document.querySelector('main')!
  const hero = document.querySelector('section')!
  const frame = document.querySelector<HTMLElement>('.portrait-frame')!
  stage.getBoundingClientRect = () => new DOMRect(0, 0, 390, 844)
  hero.querySelector('header')!.getBoundingClientRect = () => new DOMRect(26, 28, 338, 16)
  frame.getBoundingClientRect = () => new DOMRect(35, 900, 320, 364)
  return { stage, hero, frame }
}

it('keeps the mobile dock visible above the copy when the portrait is below the viewport or scrolled away', () => {
  const { stage, hero, frame } = setup(true)
  const dock = heroDock(stage, hero, frame, 32)
  expect(dock).toEqual({ x: 328, y: 92 })
  frame.getBoundingClientRect = () => new DOMRect(35, -200, 320, 364)
  expect(heroDock(stage, hero, frame, 32)).toEqual(dock)
  hero.querySelector('header')!.getBoundingClientRect = () => new DOMRect(26, -816, 338, 16)
  expect(heroDock(stage, hero, frame, 32, -844)).toEqual(dock)
})

it('preserves the desktop portrait dock and compensates for scene translation', () => {
  const { stage, hero, frame } = setup(false)
  expect(heroDock(stage, hero, frame, 60)).toEqual({ x: 334, y: 879 })
  expect(heroDock(stage, hero, frame, 60, 844)).toEqual({ x: 334, y: 35 })
})
