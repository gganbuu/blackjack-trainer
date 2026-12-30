import { describe, expect, it } from 'vitest'
import type { Rank } from '../types/cards.ts'
import { RANKS, SUITS, cardValue, createDeck } from './cards.ts'

describe('cardValue', () => {
  it('counts the ace as 1', () => {
    expect(cardValue('A')).toBe(1)
  })

  it('counts number cards at face value', () => {
    const numbers: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9']
    expect(numbers.map(cardValue)).toEqual([2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('counts 10, J, Q and K as 10', () => {
    const tens: Rank[] = ['10', 'J', 'Q', 'K']
    expect(tens.map(cardValue)).toEqual([10, 10, 10, 10])
  })
})

describe('createDeck', () => {
  const deck = createDeck(1)

  it('has 52 cards with unique ids', () => {
    expect(deck).toHaveLength(52)
    expect(new Set(deck.map((c) => c.id)).size).toBe(52)
  })

  it('has every rank in every suit exactly once', () => {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        expect(deck.filter((c) => c.suit === suit && c.rank === rank)).toHaveLength(1)
      }
    }
  })

  it('prefixes ids with the deck index', () => {
    expect(createDeck(3).every((c) => c.id.startsWith('3-'))).toBe(true)
    expect(deck.find((c) => c.rank === 'Q' && c.suit === 'hearts')?.id).toBe('1-QH')
  })
})
