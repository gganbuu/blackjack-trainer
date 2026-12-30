import type { Card } from '../types/cards.ts'
import { evaluateHand, handTotal, type HandOptions } from '../engine/hand.ts'

/** Display label for a hand's total: "Blackjack", "Bust 25", "Soft 17" or "17". */
export function handLabel(cards: readonly Card[], options: HandOptions = {}): string {
  const hand = evaluateHand(cards, options)
  if (hand.blackjack) return 'Blackjack'
  if (hand.bust) return `Bust ${hand.total}`
  if (hand.soft) return `Soft ${hand.total}`
  return String(hand.total)
}

/** Label for the dealer's up card while the hole card is hidden. */
export function upCardLabel(upCard: Card): string {
  const { total, soft } = handTotal([upCard])
  return soft ? `Soft ${total}` : String(total)
}
