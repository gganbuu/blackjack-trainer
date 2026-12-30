import { describe, expect, it } from 'vitest'
import type { Rank } from '../types/cards.ts'
import type { PlayerHand } from '../types/game.ts'
import {
  BLACKJACK_PAYOUT,
  maxInsurance,
  seatNet,
  settleEvenMoney,
  settleHand,
  settleInsurance,
} from './settlement.ts'
import { hand, playerHand } from './testCards.ts'

const stood = (ranks: Rank[], bet = 10, extra: Partial<PlayerHand> = {}) =>
  playerHand(ranks, { status: 'stood', bet, ...extra })

describe('settleHand: comparing totals', () => {
  it('wins with the higher total', () => {
    expect(settleHand(stood(['10', '9']), hand('10', '8'))).toEqual({ outcome: 'win', net: 10 })
  })

  it('loses with the lower total', () => {
    expect(settleHand(stood(['10', '7']), hand('10', '9'))).toEqual({ outcome: 'lose', net: -10 })
  })

  it('pushes on equal totals', () => {
    expect(settleHand(stood(['10', '8']), hand('9', '9'))).toEqual({ outcome: 'push', net: 0 })
    expect(settleHand(stood(['7', '7', '7']), hand('10', '5', '6'))).toEqual({ outcome: 'push', net: 0 })
  })

  it('wins when the dealer busts', () => {
    expect(settleHand(stood(['10', '2']), hand('10', '6', '9'))).toEqual({ outcome: 'win', net: 10 })
  })

  it('counts soft totals correctly', () => {
    expect(settleHand(stood(['A', '7']), hand('10', '7'))).toEqual({ outcome: 'win', net: 10 }) // 18 v 17
    expect(settleHand(stood(['A', '6']), hand('A', '7'))).toEqual({ outcome: 'lose', net: -10 }) // 17 v 18
  })
})

describe('settleHand: busts', () => {
  it('loses on a player bust even if the dealer also busts', () => {
    const bust = playerHand(['10', '6', 'K'], { status: 'bust', bet: 10 })
    expect(settleHand(bust, hand('10', '6', '9'))).toEqual({ outcome: 'bust', net: -10 })
  })
})

describe('settleHand: blackjack', () => {
  const bj = (bet: number) => playerHand(['A', 'K'], { status: 'blackjack', bet })

  it('pays 3:2, exactly', () => {
    expect(BLACKJACK_PAYOUT).toBe(1.5)
    expect(settleHand(bj(10), hand('10', '7'))).toEqual({ outcome: 'blackjack', net: 15 })
    expect(settleHand(bj(25), hand('10', '7'))).toEqual({ outcome: 'blackjack', net: 37.5 })
  })

  it('beats a dealer three-card 21', () => {
    expect(settleHand(bj(10), hand('7', '7', '7'))).toEqual({ outcome: 'blackjack', net: 15 })
  })

  it('pushes against a dealer blackjack', () => {
    expect(settleHand(bj(10), hand('A', 'Q'))).toEqual({ outcome: 'push', net: 0 })
  })

  it('is not paid on a 21 from a split hand', () => {
    const split21 = stood(['A', 'K'], 10, { fromSplit: true, splitAces: true })
    expect(settleHand(split21, hand('10', '9'))).toEqual({ outcome: 'win', net: 10 })
    expect(settleHand(split21, hand('7', '7', '7'))).toEqual({ outcome: 'push', net: 0 })
  })
})

describe('settleHand: dealer blackjack', () => {
  it('beats every non-blackjack hand, including a three-card 21', () => {
    expect(settleHand(stood(['10', '9']), hand('K', 'A'))).toEqual({ outcome: 'lose', net: -10 })
    expect(settleHand(stood(['7', '7', '7']), hand('K', 'A'))).toEqual({ outcome: 'lose', net: -10 })
  })

  it('a dealer three-card 21 is not blackjack', () => {
    expect(settleHand(stood(['10', 'A']), hand('7', '7', '7'))).toEqual({ outcome: 'blackjack', net: 15 })
    expect(settleHand(stood(['5', '6', 'K']), hand('7', '7', '7'))).toEqual({ outcome: 'push', net: 0 })
  })
})

describe('settleHand: doubles and splits', () => {
  it('wins and loses the doubled bet', () => {
    const doubled = (ranks: Rank[]) => playerHand(ranks, { status: 'doubled', bet: 20 })
    expect(settleHand(doubled(['5', '6', 'K']), hand('10', '9'))).toEqual({ outcome: 'win', net: 20 })
    expect(settleHand(doubled(['5', '6', '2']), hand('10', '9'))).toEqual({ outcome: 'lose', net: -20 })
    expect(settleHand(playerHand(['6', '5', 'Q', '9'], { status: 'bust', bet: 20 }), hand('10', '9'))).toEqual({
      outcome: 'bust',
      net: -20,
    })
  })

  it('settles each split hand independently', () => {
    const dealer = hand('10', '8')
    const hands = [
      stood(['8', '3', 'J'], 10, { fromSplit: true }), // 21 wins
      stood(['8', '10'], 10, { fromSplit: true }), // 18 pushes
      playerHand(['8', '6', '9'], { status: 'bust', bet: 10, fromSplit: true }), // bust
      playerHand(['8', '2', 'K'], { status: 'doubled', bet: 20, fromSplit: true }), // doubled 20 wins
    ]
    const results = hands.map((h) => settleHand(h, dealer))
    expect(results.map((r) => r.outcome)).toEqual(['win', 'push', 'bust', 'win'])
    expect(seatNet(results)).toBe(10 + 0 - 10 + 20)
  })
})

describe('settleHand: surrender', () => {
  it('returns half the bet, exactly', () => {
    const surrendered = (bet: number) => playerHand(['10', '6'], { status: 'surrendered', bet })
    expect(settleHand(surrendered(10), hand('10', '9'))).toEqual({ outcome: 'surrender', net: -5 })
    expect(settleHand(surrendered(25), hand('10', '9'))).toEqual({ outcome: 'surrender', net: -12.5 })
  })

  it('loses only half even if the dealer would have busted', () => {
    const surrendered = playerHand(['10', '6'], { status: 'surrendered', bet: 10 })
    expect(settleHand(surrendered, hand('10', '6', 'K')).net).toBe(-5)
  })
})

describe('insurance', () => {
  it('is limited to half the bet', () => {
    expect(maxInsurance(10)).toBe(5)
    expect(maxInsurance(25)).toBe(12.5)
  })

  it('pays 2:1 when the dealer has blackjack', () => {
    expect(settleInsurance(5, hand('A', 'K'))).toBe(10)
    expect(settleInsurance(12.5, hand('A', 'Q'))).toBe(25)
  })

  it('loses the stake when the dealer has no blackjack', () => {
    expect(settleInsurance(5, hand('A', '9'))).toBe(-5)
    expect(settleInsurance(5, hand('A', '5', '5'))).toBe(-5)
  })

  it('handles no insurance and rejects negative stakes', () => {
    expect(settleInsurance(0, hand('A', 'K'))).toBe(0)
    expect(() => settleInsurance(-1, hand('A', 'K'))).toThrow(RangeError)
  })

  it('insured hand loses but insurance pays: net zero on the original bet', () => {
    const lost = settleHand(stood(['10', '9'], 10), hand('A', 'K'))
    expect(seatNet([lost], settleInsurance(maxInsurance(10), hand('A', 'K')))).toBe(0)
  })
})

describe('even money', () => {
  it('pays 1:1 on a blackjack', () => {
    expect(settleEvenMoney(playerHand(['A', 'K'], { status: 'blackjack', bet: 25 }))).toEqual({
      outcome: 'even-money',
      net: 25,
    })
  })

  it('is only available on an unsplit blackjack', () => {
    expect(() => settleEvenMoney(playerHand(['10', '9']))).toThrow()
    expect(() => settleEvenMoney(playerHand(['A', 'K'], { fromSplit: true }))).toThrow()
  })
})

describe('seatNet', () => {
  it('sums hands and insurance', () => {
    expect(seatNet([])).toBe(0)
    expect(seatNet([{ outcome: 'win', net: 10 }, { outcome: 'lose', net: -20 }], -5)).toBe(-15)
  })
})
