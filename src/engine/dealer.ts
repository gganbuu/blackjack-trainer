import type { Card } from '../types/cards.ts'
import type { TableRules } from '../types/rules.ts'
import { cardValue } from './cards.ts'
import { handTotal, isBlackjack } from './hand.ts'
import { drawCard, type Shoe } from './shoe.ts'

/** The dealer checks the hole card for blackjack when showing an Ace or a ten-value card. */
export function dealerPeeks(upCard: Card): boolean {
  const value = cardValue(upCard.rank)
  return value === 1 || value === 10
}

/** Insurance is offered only when the dealer shows an Ace. */
export function insuranceOffered(upCard: Card): boolean {
  return cardValue(upCard.rank) === 1
}

/** Even money: insurance offered to a player holding blackjack against a dealer Ace. */
export function evenMoneyOffered(upCard: Card, playerCards: readonly Card[]): boolean {
  return insuranceOffered(upCard) && isBlackjack(playerCards)
}

/** Dealer draws below 17; on soft 17 draws only under H17. */
export function dealerShouldHit(cards: readonly Card[], rules: Pick<TableRules, 'dealerHitsSoft17'>): boolean {
  const { total, soft } = handTotal(cards)
  if (total < 17) return true
  return total === 17 && soft && rules.dealerHitsSoft17
}

/** Plays out the dealer's hand from the shoe. Returns new cards and shoe; inputs are unchanged. */
export function playDealerHand(
  cards: readonly Card[],
  shoe: Shoe,
  rules: Pick<TableRules, 'dealerHitsSoft17'>,
): { cards: Card[]; shoe: Shoe } {
  let hand = [...cards]
  let current = shoe
  while (dealerShouldHit(hand, rules)) {
    const drawn = drawCard(current)
    hand = [...hand, drawn.card]
    current = drawn.shoe
  }
  return { cards: hand, shoe: current }
}
