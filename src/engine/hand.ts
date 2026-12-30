import type { Card } from '../types/cards.ts'
import { cardValue } from './cards.ts'

export interface HandTotal {
  total: number
  /** True when an ace is being counted as 11. */
  soft: boolean
}

export interface HandOptions {
  /** A hand created by splitting can total 21 on two cards but is never blackjack. */
  fromSplit?: boolean
}

export interface HandEvaluation extends HandTotal {
  blackjack: boolean
  bust: boolean
  pair: boolean
}

/** Best total: aces count 1, and one ace counts 11 when that doesn't bust the hand. */
export function handTotal(cards: readonly Card[]): HandTotal {
  let hard = 0
  let hasAce = false
  for (const card of cards) {
    const value = cardValue(card.rank)
    hard += value
    if (value === 1) hasAce = true
  }
  if (hasAce && hard + 10 <= 21) return { total: hard + 10, soft: true }
  return { total: hard, soft: false }
}

/** Two cards totalling 21, not on a split hand. */
export function isBlackjack(cards: readonly Card[], options: HandOptions = {}): boolean {
  return !options.fromSplit && cards.length === 2 && handTotal(cards).total === 21
}

export function isBust(cards: readonly Card[]): boolean {
  return handTotal(cards).total > 21
}

/** Two cards of the same value. Any two ten-value cards (e.g. K + Q) count as a pair. */
export function isPair(cards: readonly Card[]): boolean {
  const [first, second] = cards
  return (
    cards.length === 2 &&
    first !== undefined &&
    second !== undefined &&
    cardValue(first.rank) === cardValue(second.rank)
  )
}

export function evaluateHand(cards: readonly Card[], options: HandOptions = {}): HandEvaluation {
  const { total, soft } = handTotal(cards)
  return {
    total,
    soft,
    blackjack: isBlackjack(cards, options),
    bust: total > 21,
    pair: isPair(cards),
  }
}
