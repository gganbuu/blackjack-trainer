import { describe, expect, it } from 'vitest'
import { card, hand } from '../engine/testCards.ts'
import { handLabel, upCardLabel } from './handLabel.ts'

describe('handLabel', () => {
  it('labels hard, soft, blackjack and bust hands', () => {
    expect(handLabel(hand('10', '7'))).toBe('17')
    expect(handLabel(hand('A', '6'))).toBe('Soft 17')
    expect(handLabel(hand('A', 'K'))).toBe('Blackjack')
    expect(handLabel(hand('Q', '6', '9'))).toBe('Bust 25')
  })

  it('does not call 21 on a split hand blackjack', () => {
    expect(handLabel(hand('A', 'K'), { fromSplit: true })).toBe('Soft 21')
  })
})

describe('upCardLabel', () => {
  it('shows the up card value, with an ace as soft 11', () => {
    expect(upCardLabel(card('6'))).toBe('6')
    expect(upCardLabel(card('K'))).toBe('10')
    expect(upCardLabel(card('A'))).toBe('Soft 11')
  })
})
