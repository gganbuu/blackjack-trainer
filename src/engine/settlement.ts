import type { Card } from '../types/cards.ts'
import type { HandSettlement, PlayerHand } from '../types/game.ts'
import { handTotal, isBlackjack } from './hand.ts'

/** Blackjack pays 3:2. Payouts are exact: 3:2 on 25 is 37.5. */
export const BLACKJACK_PAYOUT = 1.5

/** Insurance pays 2:1. */
export const INSURANCE_PAYOUT = 2

const playerHasBlackjack = (hand: PlayerHand) => isBlackjack(hand.cards, { fromSplit: hand.fromSplit })

/**
 * Settles one player hand against the dealer's final hand.
 * `hand.bet` is the total wagered on the hand (doubled if the hand was doubled).
 */
export function settleHand(hand: PlayerHand, dealerCards: readonly Card[]): HandSettlement {
  const { bet } = hand

  if (hand.status === 'surrendered') return { outcome: 'surrender', net: -bet / 2 }

  const player = handTotal(hand.cards).total
  if (player > 21) return { outcome: 'bust', net: -bet }

  const dealerBlackjack = isBlackjack(dealerCards)

  if (playerHasBlackjack(hand)) {
    return dealerBlackjack ? { outcome: 'push', net: 0 } : { outcome: 'blackjack', net: bet * BLACKJACK_PAYOUT }
  }

  if (dealerBlackjack) return { outcome: 'lose', net: -bet }

  const dealer = handTotal(dealerCards).total
  if (dealer > 21 || player > dealer) return { outcome: 'win', net: bet }
  if (player < dealer) return { outcome: 'lose', net: -bet }
  return { outcome: 'push', net: 0 }
}

/** Even money: a blackjack against a dealer Ace taken as an immediate 1:1 win. */
export function settleEvenMoney(hand: PlayerHand): HandSettlement {
  if (!playerHasBlackjack(hand)) throw new Error('Even money is only available on an unsplit blackjack')
  return { outcome: 'even-money', net: hand.bet }
}

/** Insurance is limited to half the original bet. */
export function maxInsurance(bet: number): number {
  return bet / 2
}

/** Net result of an insurance stake: wins 2:1 if the dealer has blackjack, otherwise lost. */
export function settleInsurance(stake: number, dealerCards: readonly Card[]): number {
  if (stake < 0) throw new RangeError('Insurance stake cannot be negative')
  if (stake === 0) return 0
  return isBlackjack(dealerCards) ? stake * INSURANCE_PAYOUT : -stake
}

/** A seat's total result: every hand plus any insurance. */
export function seatNet(settlements: readonly HandSettlement[], insuranceNet = 0): number {
  return settlements.reduce((sum, s) => sum + s.net, insuranceNet)
}
