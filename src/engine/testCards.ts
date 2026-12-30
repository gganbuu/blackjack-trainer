import type { Card, Rank, Suit } from '../types/cards.ts'
import type { PlayerHand } from '../types/game.ts'
import type { Shoe } from './shoe.ts'

let counter = 0

/** Test helper: builds cards from ranks, e.g. hand('A', 'K'). Suits default to spades. */
export function hand(...ranks: Rank[]): Card[] {
  return ranks.map((rank) => card(rank))
}

export function card(rank: Rank, suit: Suit = 'spades'): Card {
  counter += 1
  return { id: `t${counter}-${rank}`, rank, suit }
}

/** Test helper: a player hand that is still being played, with optional overrides. */
export function playerHand(ranks: Rank[], overrides: Partial<PlayerHand> = {}): PlayerHand {
  return { cards: hand(...ranks), bet: 10, status: 'playing', fromSplit: false, splitAces: false, ...overrides }
}

/** Test helper: a shoe that deals the given ranks in order (cut card at the end). */
export function stackedShoe(...ranks: Rank[]): Shoe {
  const cards = hand(...ranks)
  return { cards, position: 0, cutCardIndex: cards.length }
}
