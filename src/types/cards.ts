export type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades'

/** Display rank, as rendered on the card face. */
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

/**
 * Canonical card value shared by counting, strategy and odds.
 * Ace = 1; 10, J, Q and K are all 10.
 */
export type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export interface Card {
  /** Unique within a shoe, e.g. `3-QH` (deck 3, queen of hearts). Usable as a React key. */
  readonly id: string
  readonly rank: Rank
  readonly suit: Suit
}

/** An immutable shoe. `position` is the index of the next card to deal. */
export interface Shoe {
  readonly cards: readonly Card[]
  readonly position: number
  /** Index at which the cut card sits; reaching it triggers a reshuffle after the round. */
  readonly cutCardIndex: number
}
