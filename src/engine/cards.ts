import type { Card, CardValue, Rank, Suit } from '../types/cards.ts'

export const SUITS: readonly Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']

export const RANKS: readonly Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const SUIT_INITIAL: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }

const RANK_VALUE: Record<Rank, CardValue> = {
  A: 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 10,
  Q: 10,
  K: 10,
}

/** Canonical value of a rank: Ace = 1, ten-value cards = 10. */
export function cardValue(rank: Rank): CardValue {
  return RANK_VALUE[rank]
}

/** The 52 cards of one deck, in suit then rank order. `deckIndex` keeps ids unique in a shoe. */
export function createDeck(deckIndex: number): Card[] {
  return SUITS.flatMap((suit) =>
    RANKS.map((rank) => ({ id: `${deckIndex}-${rank}${SUIT_INITIAL[suit]}`, rank, suit })),
  )
}
