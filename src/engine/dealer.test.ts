import { describe, expect, it } from 'vitest'
import type { Rank } from '../types/cards.ts'
import {
  dealerPeeks,
  dealerShouldHit,
  evenMoneyOffered,
  insuranceOffered,
  playDealerHand,
} from './dealer.ts'
import { handTotal } from './hand.ts'
import { card, hand, stackedShoe } from './testCards.ts'

const H17 = { dealerHitsSoft17: true }
const S17 = { dealerHitsSoft17: false }

describe('dealerPeeks', () => {
  it('peeks on an Ace or a ten-value card only', () => {
    for (const rank of ['A', '10', 'J', 'Q', 'K'] as Rank[]) expect(dealerPeeks(card(rank))).toBe(true)
    for (const rank of ['2', '5', '6', '9'] as Rank[]) expect(dealerPeeks(card(rank))).toBe(false)
  })
})

describe('insurance and even money', () => {
  it('offers insurance only on an Ace', () => {
    expect(insuranceOffered(card('A'))).toBe(true)
    expect(insuranceOffered(card('K'))).toBe(false)
  })

  it('offers even money only to a blackjack against an Ace', () => {
    expect(evenMoneyOffered(card('A'), hand('A', 'K'))).toBe(true)
    expect(evenMoneyOffered(card('A'), hand('10', '9'))).toBe(false)
    expect(evenMoneyOffered(card('K'), hand('A', 'K'))).toBe(false)
  })
})

describe('dealerShouldHit', () => {
  it.each<[Rank[], boolean, boolean]>([
    [['10', '6'], true, true], // 16: both hit
    [['10', '7'], false, false], // hard 17: both stand
    [['A', '6'], true, false], // soft 17: H17 hits, S17 stands
    [['A', 'A', '5'], true, false], // soft 17 from three cards
    [['A', '2', '4'], true, false],
    [['A', '7'], false, false], // soft 18: both stand
    [['A', '6', '10'], false, false], // hard 17 after soft 17 turned hard
    [['5', 'A'], true, true], // soft 16: both hit
    [['10', '8'], false, false],
  ])('%j → H17 hits: %s, S17 hits: %s', (ranks, h17, s17) => {
    expect(dealerShouldHit(hand(...ranks), H17)).toBe(h17)
    expect(dealerShouldHit(hand(...ranks), S17)).toBe(s17)
  })
})

describe('playDealerHand', () => {
  it('stands immediately on 17 or more', () => {
    const shoe = stackedShoe('5')
    const result = playDealerHand(hand('10', '7'), shoe, H17)
    expect(result.cards).toHaveLength(2)
    expect(result.shoe.position).toBe(0)
  })

  it('draws until reaching 17', () => {
    const result = playDealerHand(hand('6', '4'), stackedShoe('3', '2', '5', 'K'), S17)
    expect(result.cards.map((c) => c.rank)).toEqual(['6', '4', '3', '2', '5'])
    expect(handTotal(result.cards).total).toBe(20)
    expect(result.shoe.position).toBe(3)
  })

  it('hits soft 17 under H17 and stands under S17', () => {
    const start = hand('A', '6')
    const h17 = playDealerHand(start, stackedShoe('4'), H17)
    expect(h17.cards.map((c) => c.rank)).toEqual(['A', '6', '4'])
    expect(handTotal(h17.cards)).toEqual({ total: 21, soft: true })

    const s17 = playDealerHand(start, stackedShoe('4'), S17)
    expect(s17.cards.map((c) => c.rank)).toEqual(['A', '6'])
  })

  it('can bust', () => {
    const result = playDealerHand(hand('10', '6'), stackedShoe('9'), H17)
    expect(handTotal(result.cards).total).toBe(25)
  })

  it('does not mutate its inputs', () => {
    const start = hand('6', '4')
    const shoe = stackedShoe('3', '2', '5')
    playDealerHand(start, shoe, H17)
    expect(start).toHaveLength(2)
    expect(shoe.position).toBe(0)
  })
})
