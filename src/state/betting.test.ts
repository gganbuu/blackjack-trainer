import { describe, expect, it } from 'vitest'
import { CHIP_VALUES, addChip, canAddChip } from './betting.ts'

describe('CHIP_VALUES', () => {
  it('offers 25, 50, 100, 200, 500 and 1000', () => {
    expect(CHIP_VALUES).toEqual([25, 50, 100, 200, 500, 1000])
  })
})

describe('addChip', () => {
  it('adds chips to the bet', () => {
    expect(addChip(0, 25, 1000)).toBe(25)
    expect(addChip(25, 100, 1000)).toBe(125)
    expect(addChip(125, 500, 1000)).toBe(625)
  })

  it('allows betting the whole bankroll', () => {
    expect(addChip(0, 1000, 1000)).toBe(1000)
    expect(addChip(800, 200, 1000)).toBe(1000)
  })

  it('refuses a chip that would exceed the bankroll', () => {
    expect(addChip(900, 200, 1000)).toBe(900)
    expect(addChip(0, 1000, 999)).toBe(0)
  })
})

describe('canAddChip', () => {
  it('is true only while the bet stays within the bankroll', () => {
    expect(canAddChip(975, 25, 1000)).toBe(true)
    expect(canAddChip(976, 25, 1000)).toBe(false)
    expect(canAddChip(0, 25, 0)).toBe(false)
  })
})
