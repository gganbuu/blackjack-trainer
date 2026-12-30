import { describe, expect, it } from 'vitest'
import type { Rank } from '../types/cards.ts'
import { evaluateHand, handTotal, isBlackjack, isBust, isPair } from './hand.ts'
import { hand } from './testCards.ts'

describe('handTotal', () => {
  it.each<[Rank[], number, boolean]>([
    [['2', '3'], 5, false],
    [['10', '7'], 17, false],
    [['K', 'Q'], 20, false],
    [['A', '6'], 17, true],
    [['A', 'K'], 21, true],
    [['A', 'A'], 12, true],
    [['A', 'A', '9'], 21, true],
    [['A', 'A', 'A', '8'], 21, true],
    [['A', 'A', 'A', 'A'], 14, true],
    [['A', '6', '10'], 17, false], // soft 17 turns hard 17
    [['A', '5', '5'], 21, true],
    [['A', '5', '6'], 12, false],
    [['A', 'A', 'K'], 12, false],
    [['A', '9', 'A'], 21, true],
    [['10', '6', 'K'], 26, false],
    [[], 0, false],
  ])('%j totals %i (soft: %s)', (ranks, total, soft) => {
    expect(handTotal(hand(...ranks))).toEqual({ total, soft })
  })
})

describe('isBlackjack', () => {
  it('is true for an ace and a ten-value card', () => {
    expect(isBlackjack(hand('A', 'K'))).toBe(true)
    expect(isBlackjack(hand('10', 'A'))).toBe(true)
  })

  it('is false for a three-card 21', () => {
    expect(isBlackjack(hand('7', '7', '7'))).toBe(false)
    expect(isBlackjack(hand('A', '5', '5'))).toBe(false)
  })

  it('is false for 21 on a split hand', () => {
    expect(isBlackjack(hand('A', 'Q'), { fromSplit: true })).toBe(false)
  })

  it('is false for other two-card hands', () => {
    expect(isBlackjack(hand('K', 'Q'))).toBe(false)
    expect(isBlackjack(hand('A', '9'))).toBe(false)
  })
})

describe('isBust', () => {
  it('is true only above 21', () => {
    expect(isBust(hand('10', '6', 'K'))).toBe(true)
    expect(isBust(hand('10', '6', '5'))).toBe(false)
    expect(isBust(hand('A', 'A', 'K', 'Q'))).toBe(true) // 22
  })

  it('never busts by counting an ace as 11', () => {
    expect(isBust(hand('A', '10', '10'))).toBe(false) // hard 21
  })
})

describe('isPair', () => {
  it('is true for two cards of the same value', () => {
    expect(isPair(hand('8', '8'))).toBe(true)
    expect(isPair(hand('A', 'A'))).toBe(true)
    expect(isPair(hand('K', 'Q'))).toBe(true)
    expect(isPair(hand('10', 'J'))).toBe(true)
  })

  it('is false for different values or more than two cards', () => {
    expect(isPair(hand('8', '9'))).toBe(false)
    expect(isPair(hand('A', 'K'))).toBe(false)
    expect(isPair(hand('8', '8', '8'))).toBe(false)
    expect(isPair(hand('8'))).toBe(false)
  })
})

describe('evaluateHand', () => {
  it('combines total, softness, blackjack, bust and pair', () => {
    expect(evaluateHand(hand('A', 'A'))).toEqual({
      total: 12,
      soft: true,
      blackjack: false,
      bust: false,
      pair: true,
    })
    expect(evaluateHand(hand('A', 'K'))).toEqual({
      total: 21,
      soft: true,
      blackjack: true,
      bust: false,
      pair: false,
    })
    expect(evaluateHand(hand('A', 'K'), { fromSplit: true }).blackjack).toBe(false)
    expect(evaluateHand(hand('10', '6', '9'))).toEqual({
      total: 25,
      soft: false,
      blackjack: false,
      bust: true,
      pair: false,
    })
  })
})
