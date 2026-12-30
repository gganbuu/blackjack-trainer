import type { Card, Rank, Suit } from '../types/cards.ts'

let counter = 0

/** Test helper: builds cards from ranks, e.g. hand('A', 'K'). Suits default to spades. */
export function hand(...ranks: Rank[]): Card[] {
  return ranks.map((rank) => card(rank))
}

export function card(rank: Rank, suit: Suit = 'spades'): Card {
  counter += 1
  return { id: `t${counter}-${rank}`, rank, suit }
}
