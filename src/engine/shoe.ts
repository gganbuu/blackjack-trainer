import type { Card } from '../types/cards.ts'
import { DECK_COUNTS, MAX_PENETRATION, MIN_PENETRATION, type DeckCount } from '../types/rules.ts'
import { createDeck } from './cards.ts'
import type { Rng } from './rng.ts'

/** An immutable shoe. `position` is the index of the next card to deal. */
export interface Shoe {
  readonly cards: readonly Card[]
  readonly position: number
  /** Index at which the cut card sits; reaching it triggers a reshuffle after the round. */
  readonly cutCardIndex: number
}

/** Fisher–Yates shuffle. Returns a new array; the input is not modified. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const a = result[i] as T
    result[i] = result[j] as T
    result[j] = a
  }
  return result
}

/** Builds and shuffles a shoe of `decks` decks with the cut card at `penetration`. */
export function createShoe(decks: DeckCount, penetration: number, rng: Rng): Shoe {
  if (!DECK_COUNTS.includes(decks)) {
    throw new RangeError(`Unsupported deck count: ${decks}`)
  }
  if (!(penetration >= MIN_PENETRATION && penetration <= MAX_PENETRATION)) {
    throw new RangeError(
      `Penetration must be between ${MIN_PENETRATION} and ${MAX_PENETRATION}, got ${penetration}`,
    )
  }
  const unshuffled = Array.from({ length: decks }, (_, i) => createDeck(i + 1)).flat()
  return {
    cards: shuffle(unshuffled, rng),
    position: 0,
    cutCardIndex: Math.round(unshuffled.length * penetration),
  }
}

/**
 * Deals the next card. Returns a new shoe; the old one is unchanged.
 * Dealing past the cut card is allowed: the round finishes and the reshuffle happens between rounds.
 */
export function drawCard(shoe: Shoe): { card: Card; shoe: Shoe } {
  const card = shoe.cards[shoe.position]
  if (!card) throw new RangeError('Cannot draw from an empty shoe')
  return { card, shoe: { ...shoe, position: shoe.position + 1 } }
}

export function isCutCardReached(shoe: Shoe): boolean {
  return shoe.position >= shoe.cutCardIndex
}

export function cardsRemaining(shoe: Shoe): number {
  return shoe.cards.length - shoe.position
}
