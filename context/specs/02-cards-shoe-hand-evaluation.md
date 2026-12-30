# Unit 02: Cards, shoe and hand evaluation

## Goal

Create the shared card and rules types and the pure engine functions for building and shuffling a 4/6/8-deck shoe with a cut card, drawing from it, and evaluating a hand (hard/soft total, blackjack, bust, pair). Everything is covered by Vitest; there is no UI in this unit.

## Design

No visual changes. All code lives in `src/types/` and `src/engine/`. It is pure TypeScript with no React or DOM, and its randomness is injected.

## Implementation

### Types — `src/types/cards.ts`, `src/types/rules.ts`

- `Suit`: `'clubs' | 'diamonds' | 'hearts' | 'spades'`.
- `Rank`: `'A' | '2' | … | '10' | 'J' | 'Q' | 'K'`. This is the display rank the UI renders.
- `Card`: `{ id: string; rank: Rank; suit: Suit }`. `id` is unique within a shoe (`<deck>-<rank><suit initial>`, e.g. `3-QH`) so the UI can use it as a React key.
- `CardValue`: `1 | 2 | … | 10`, the canonical value shared by counting, strategy and odds. Ace = 1; 10, J, Q, K = 10.
- `TableRules`: `{ decks: 4 | 6 | 8; dealerHitsSoft17: boolean; doubleAfterSplit: boolean; lateSurrender: boolean; penetration: number }`.
- `DEFAULT_RULES`: 6 decks, H17, DAS on, late surrender off, penetration 0.75.

### Cards — `src/engine/cards.ts`

- `SUITS`, `RANKS` constants, in a fixed order.
- `cardValue(rank)` returns the `CardValue`.
- `createDeck(deckIndex)` returns the 52 cards of one deck.

### RNG — `src/engine/rng.ts`

- `type Rng = () => number`, returning a float in [0, 1).
- `createSeededRng(seed)` is a deterministic mulberry32 generator, used by tests and for reproducible shoes.
- `defaultRng` is `Math.random`.

### Shoe — `src/engine/shoe.ts`

- `Shoe` (immutable): `{ cards: readonly Card[]; position: number; cutCardIndex: number }`. `position` is the index of the next card.
- `shuffle(cards, rng)` is a Fisher–Yates shuffle that returns a new array and leaves the input unchanged.
- `createShoe(decks, penetration, rng)` builds and shuffles `decks × 52` cards. `cutCardIndex = Math.round(total × penetration)`. It throws a `RangeError` for an unsupported deck count or a penetration outside 0.5–0.9.
- `drawCard(shoe)` returns `{ card, shoe }` with the position advanced. It throws if the shoe is empty. Drawing past the cut card is allowed; the round finishes and the reshuffle happens between rounds (Unit 06).
- `isCutCardReached(shoe)` returns `position >= cutCardIndex`.
- `cardsRemaining(shoe)` returns `cards.length − position`.

### Hand evaluation — `src/engine/hand.ts`

- `handTotal(cards)` returns `{ total, soft }`. Aces count 1, and one ace counts as 11 when that doesn't bust the hand; `soft` is true exactly when an ace is being counted as 11.
- `isBlackjack(cards, { fromSplit })`: exactly two cards totalling 21 and not from a split hand (21 on a split hand is not blackjack).
- `isBust(cards)`: total over 21.
- `isPair(cards)`: exactly two cards of the same `CardValue`, so any two ten-value cards (e.g. K + Q) count as a pair. This matches standard multi-deck rules and the strategy charts' 10,10 row.
- `evaluateHand(cards, options)` combines the above into `{ total, soft, blackjack, bust, pair }`.

## Dependencies

None.

## Verify when done

- [x] Each deck has 52 unique cards; a shoe has `52 × decks` cards with 4 × decks of every rank and 13 × decks of every suit
- [x] Card ids are unique within a shoe
- [x] Shuffling is deterministic for a given seed, differs between seeds, and leaves its input unchanged
- [x] Cut card index is correct for each deck count and penetration; invalid deck counts and penetrations throw
- [x] `drawCard` advances the position without mutating the old shoe, and throws on an empty shoe
- [x] `isCutCardReached` and `cardsRemaining` are correct before and after the cut card
- [x] Hard and soft totals are correct, including multiple aces (A+A, A+A+9, A+A+A+8) and soft hands turning hard
- [x] Blackjack vs a three-card 21 vs a 21 on a split hand
- [x] Bust, and pair detection (8+8, K+Q, A+A; not 8+9; not three cards)
- [x] `npm test` and `npm run build` pass
