# Unit 04: Player actions and dealer play

## Goal

Pure engine rules for which actions a player hand may take, the dealer's peek and insurance offer, and how the dealer plays out a hand under H17/S17. Everything is covered by Vitest; there is no UI. Moving between hands and seats is Unit 06, and payouts are Unit 05.

## Design

No visual changes. Types live in `src/types/game.ts`; logic lives in `src/engine/actions.ts` and `src/engine/dealer.ts`. These are pure functions: they never mutate their inputs, and the dealer draws from an immutable `Shoe`.

### Rule decisions

These are the standard multi-deck rules, matching the rule model in `architecture.md`.

- **Hit / stand:** allowed while the hand is being played and its total is under 21. A hand that reaches 21 is finished automatically: there's no hitting a 21.
- **Double:** on any first two cards, for one more card. It is allowed on a split hand only when DAS is on, and never on a split-aces hand. Whether the player can afford it is checked by the round logic (Unit 06), not here.
- **Split:** two cards of the same value (any two ten-value cards count), up to 4 hands per seat. Aces split once only: each split ace gets exactly one card and the hand is finished, with no hitting, doubling or resplitting.
- **Late surrender:** only when enabled, only on the original two-card hand (never after a split or a hit), and only after the dealer has peeked without blackjack. The round logic guarantees the peek; this unit checks the rest.
- **Insurance / even money:** offered only when the dealer's up card is an Ace. Even money is insurance offered to a player holding blackjack.
- **Dealer peek:** the dealer checks the hole card when the up card is an Ace or a ten-value card.
- **Dealer play:** hits below 17 and stands on hard 17 or more. On soft 17 the dealer hits under H17 and stands under S17. Whether the dealer plays out the hand at all (e.g. every player hand already bust) is decided by the round logic (Unit 06).

## Implementation

### Types — `src/types/game.ts`

- `PlayerAction = 'hit' | 'stand' | 'double' | 'split' | 'surrender'`.
- `HandStatus = 'playing' | 'stood' | 'doubled' | 'surrendered' | 'bust' | 'blackjack'`.
- `PlayerHand`: `{ cards; bet; status; fromSplit: boolean; splitAces: boolean }`.

### Actions — `src/engine/actions.ts`

- `legalActions(hand, { handCount, rules })` returns the actions allowed now, in a fixed order (hit, stand, double, split, surrender). It returns `[]` for any finished hand: one whose status isn't `playing`, whose total is 21 or more, or a split-aces hand that already has its second card.
- `isActionLegal(action, hand, context)` is a convenience check.
- `isHandFinished(hand)` is true for those same finished cases.

### Dealer — `src/engine/dealer.ts`

- `dealerPeeks(upCard)`: Ace or ten-value.
- `insuranceOffered(upCard)`: Ace.
- `evenMoneyOffered(upCard, playerCards)`: Ace up and the player has blackjack.
- `dealerShouldHit(cards, rules)`: H17/S17 drawing rule.
- `playDealerHand(cards, shoe, rules)` draws until the dealer stands and returns `{ cards, shoe }`. The inputs are left unchanged.

### Test helper

- `src/engine/testCards.ts` gains `playerHand(ranks, overrides)` for building `PlayerHand`s, and `stackedShoe(ranks)` for building a shoe with a known card order.

## Dependencies

None.

## Verify when done

- [x] Hit/stand only while playing and under 21; nothing on 21, bust, blackjack, stood, doubled or surrendered hands
- [x] Double on any first two cards; not on 3+ cards; split hands only with DAS; never on split aces
- [x] Split on same-value pairs (incl. K+Q) up to 4 hands; never on a split-aces hand; not on non-pairs or 3+ cards
- [x] Surrender only with late surrender on, on the original two-card hand; not after a split or a hit
- [x] Split aces: one card each, then no actions
- [x] Peek on Ace and ten-value up cards only; insurance and even money only on an Ace
- [x] Dealer draws to 17; H17 hits soft 17 (incl. A+6, A+A+5, A+2+4) and S17 stands; both stand on hard 17 and soft 18+
- [x] `playDealerHand` draws the right cards from a stacked shoe and doesn't mutate its inputs
- [x] `npm test` and `npm run build` pass
