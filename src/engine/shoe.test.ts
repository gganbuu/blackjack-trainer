import { describe, expect, it } from 'vitest'
import type { DeckCount } from '../types/rules.ts'
import { RANKS, SUITS } from './cards.ts'
import { createSeededRng } from './rng.ts'
import { cardsRemaining, createShoe, drawCard, isCutCardReached, shuffle, type Shoe } from './shoe.ts'

const seeded = (seed = 42) => createSeededRng(seed)

describe('createSeededRng', () => {
  it('is deterministic and stays in [0, 1)', () => {
    const a = seeded(7)
    const b = seeded(7)
    for (let i = 0; i < 1000; i++) {
      const x = a()
      expect(x).toBe(b())
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
})

describe('shuffle', () => {
  const items = Array.from({ length: 52 }, (_, i) => i)

  it('is deterministic for a seed and differs between seeds', () => {
    expect(shuffle(items, seeded(1))).toEqual(shuffle(items, seeded(1)))
    expect(shuffle(items, seeded(1))).not.toEqual(shuffle(items, seeded(2)))
  })

  it('keeps every item and leaves the input unchanged', () => {
    const copy = [...items]
    const result = shuffle(items, seeded())
    expect(items).toEqual(copy)
    expect([...result].sort((a, b) => a - b)).toEqual(items)
    expect(result).not.toEqual(items)
  })
})

describe('createShoe', () => {
  it.each<DeckCount>([4, 6, 8])('builds a full %i-deck shoe with correct composition', (decks) => {
    const shoe = createShoe(decks, 0.75, seeded())
    expect(shoe.cards).toHaveLength(52 * decks)
    expect(shoe.position).toBe(0)
    expect(new Set(shoe.cards.map((c) => c.id)).size).toBe(52 * decks)
    for (const rank of RANKS) {
      expect(shoe.cards.filter((c) => c.rank === rank)).toHaveLength(4 * decks)
    }
    for (const suit of SUITS) {
      expect(shoe.cards.filter((c) => c.suit === suit)).toHaveLength(13 * decks)
    }
  })

  it.each<[DeckCount, number, number]>([
    [6, 0.75, 234],
    [8, 0.75, 312],
    [4, 0.75, 156],
    [6, 0.5, 156],
    [6, 0.9, 281], // 280.8 rounds to 281
    [8, 0.85, 354], // 353.6 rounds to 354
  ])('places the cut card for %i decks at %f penetration at index %i', (decks, pen, index) => {
    expect(createShoe(decks, pen, seeded()).cutCardIndex).toBe(index)
  })

  it('is reproducible for a seed', () => {
    expect(createShoe(6, 0.75, seeded(9)).cards).toEqual(createShoe(6, 0.75, seeded(9)).cards)
  })

  it('rejects unsupported deck counts', () => {
    expect(() => createShoe(2 as DeckCount, 0.75, seeded())).toThrow(RangeError)
    expect(() => createShoe(5 as DeckCount, 0.75, seeded())).toThrow(RangeError)
  })

  it.each([0.49, 0.91, 0, 1, Number.NaN])('rejects penetration %f', (pen) => {
    expect(() => createShoe(6, pen, seeded())).toThrow(RangeError)
  })
})

describe('drawCard', () => {
  it('deals cards in shoe order and advances without mutating the old shoe', () => {
    const shoe = createShoe(6, 0.75, seeded())
    const first = drawCard(shoe)
    expect(first.card).toBe(shoe.cards[0])
    expect(first.shoe.position).toBe(1)
    expect(shoe.position).toBe(0)
    const second = drawCard(first.shoe)
    expect(second.card).toBe(shoe.cards[1])
    expect(second.shoe.position).toBe(2)
  })

  it('throws on an empty shoe', () => {
    const shoe = createShoe(4, 0.75, seeded())
    const empty: Shoe = { ...shoe, position: shoe.cards.length }
    expect(() => drawCard(empty)).toThrow(RangeError)
  })
})

describe('isCutCardReached and cardsRemaining', () => {
  const shoe = createShoe(6, 0.75, seeded())

  it('is false before the cut card and true from it onwards', () => {
    expect(isCutCardReached({ ...shoe, position: 233 })).toBe(false)
    expect(isCutCardReached({ ...shoe, position: 234 })).toBe(true)
    expect(isCutCardReached({ ...shoe, position: 300 })).toBe(true)
  })

  it('counts cards left in the shoe', () => {
    expect(cardsRemaining(shoe)).toBe(312)
    expect(cardsRemaining({ ...shoe, position: 234 })).toBe(78)
    expect(cardsRemaining({ ...shoe, position: 312 })).toBe(0)
  })

  it('allows dealing past the cut card until the shoe is empty', () => {
    let current: Shoe = { ...shoe, position: 233 }
    for (let i = 0; i < 79; i++) current = drawCard(current).shoe
    expect(cardsRemaining(current)).toBe(0)
    expect(() => drawCard(current)).toThrow(RangeError)
  })
})
