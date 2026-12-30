import { describe, expect, it } from 'vitest'
import { seatPositions } from './seatLayout.ts'

describe('seatPositions', () => {
  const seats = seatPositions()

  it('returns 7 seats numbered 1–7', () => {
    expect(seats.map((s) => s.seatNumber)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('runs from first base (right) to third base (left)', () => {
    for (let i = 1; i < seats.length; i++) {
      expect(seats[i]!.x).toBeLessThan(seats[i - 1]!.x)
    }
    expect(seats[0]!.x).toBeGreaterThan(50)
    expect(seats[6]!.x).toBeLessThan(50)
  })

  it('puts the center seat at the bottom middle, untilted', () => {
    const center = seats[3]!
    expect(center.x).toBeCloseTo(50)
    expect(center.y).toBeCloseTo(88)
    expect(center.rotation).toBeCloseTo(0)
    expect(Math.max(...seats.map((s) => s.y))).toBe(center.y)
  })

  it('is mirror-symmetric around the center seat', () => {
    for (let i = 0; i < 3; i++) {
      const right = seats[i]!
      const left = seats[6 - i]!
      expect(right.x + left.x).toBeCloseTo(100)
      expect(right.y).toBeCloseTo(left.y)
      expect(right.rotation).toBeCloseTo(-left.rotation)
    }
  })

  it('stays inside the table box', () => {
    for (const s of seats) {
      expect(s.x).toBeGreaterThan(0)
      expect(s.x).toBeLessThan(100)
      expect(s.y).toBeGreaterThan(0)
      expect(s.y).toBeLessThan(100)
    }
  })
})
