import { describe, expect, it } from 'vitest'
import { PIP_LAYOUTS } from './pipLayouts.ts'

describe('PIP_LAYOUTS', () => {
  it('has one pip per point for A–10 and none for face cards', () => {
    const expected = { A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10 } as const
    for (const [rank, count] of Object.entries(expected)) {
      expect(PIP_LAYOUTS[rank as keyof typeof expected]).toHaveLength(count)
    }
    expect(PIP_LAYOUTS.J).toBeUndefined()
    expect(PIP_LAYOUTS.Q).toBeUndefined()
    expect(PIP_LAYOUTS.K).toBeUndefined()
  })

  it('keeps pips inside the pip area, with lower-half pips inverted', () => {
    for (const pips of Object.values(PIP_LAYOUTS)) {
      for (const p of pips) {
        expect(p.x).toBeGreaterThanOrEqual(0)
        expect(p.x).toBeLessThanOrEqual(1)
        expect(p.y).toBeGreaterThanOrEqual(0)
        expect(p.y).toBeLessThanOrEqual(1)
        expect(p.inverted).toBe(p.y > 0.5)
      }
    }
  })

  it('places no two pips on the same spot', () => {
    for (const pips of Object.values(PIP_LAYOUTS)) {
      expect(new Set(pips.map((p) => `${p.x},${p.y}`)).size).toBe(pips.length)
    }
  })
})
