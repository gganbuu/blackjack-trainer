# Unit 06: Round state machine

## Goal

A pure reducer that runs whole rounds: take bets, deal, offer insurance / even money, peek, play every hand in seat order (hit, stand, double, split, surrender), play the dealer, settle, and start the next round, reshuffling when the cut card has been reached. Seeded full rounds are covered by Vitest; there is no UI (Unit 07 wires it up).

## Design

No visual changes. Types go in `src/types/game.ts`; the reducer goes in `src/engine/round.ts`.

### State and actions

- `GameState`:
  - `phase`: `'betting' | 'insurance' | 'playerTurns' | 'roundOver'`
  - `rules`, `shoe`, `seed`, and the user's `bankroll`
  - `dealer`: `{ cards, holeCardRevealed }`
  - `seats`: in seat order
  - `active`: `{ seatNumber, handIndex } | null`
  - `roundNumber`, `shoeNumber`, `reshuffledThisRound`
- `RoundSeat`: `{ seatNumber, occupant: 'user' | 'bot', hands, insurance: number | null, evenMoney, settlements, insuranceNet }`.
- `GameAction` is one of:
  - `{ type: 'deal', bets }`
  - `{ type: 'insurance', seatNumber, take }`
  - `{ type: 'act', action }`
  - `{ type: 'newRound' }`
- `createGame({ rules, bankroll, seed, shoe? })` starts a game. `applyAction(state, action)` returns the next state. It never mutates its input and throws a `RoundError` on an illegal action. The store (Unit 07) checks `availableActions` first.

### Purity and randomness

The state holds a numeric `seed`. Every shuffle builds a seeded RNG from it and stores a new seed, so the same seed and the same actions always produce the same game. This also stays correct under React StrictMode's double-invoked reducers.

### Money

The user's stake leaves the bankroll when it's committed: the bet at deal, the extra bet on a double or split, and the insurance stake. At settlement each hand returns `bet + net`, and insurance returns `stake + insuranceNet`. The bankroll therefore always shows money not on the table. A user can double or split only if the bankroll covers another `hand.bet`. Bots are not tracked: they flat-bet with unlimited funds.

### Round flow

1. **Deal** (`betting` → …): validate the bets. There must be at least one seat; seats must be unique; bets must be positive; at most one user seat; the user's bet can't exceed the bankroll. Deal one card to each seat in seat order (1 = first base … 7), then the dealer's up card, then a second card to each seat, then the hole card. Two-card 21s become `blackjack`.
2. **Insurance:** if the dealer shows an Ace, the phase is `insurance`. Every seat must answer. Taking it stakes half the bet. A player with blackjack who takes it gets even money instead.
3. **Peek:** with an Ace (after insurance) or a ten-value up card, the dealer checks for blackjack. If the dealer has it, the hole card is revealed and the round settles immediately.
4. **Player turns:** play goes seat by seat, hand by hand. Each action is checked with `legalActions` (Unit 04) plus affordability for the user.
   - **Hit** draws a card. A bust or 21 finishes the hand.
   - **Double** doubles the bet, draws exactly one card, and finishes the hand.
   - **Split** turns the pair into two hands of one card each. A split hand gets its second card when it becomes active. Split aces get one card each and finish.
   - **Stand** and **surrender** finish the hand.
5. **Dealer turn:** the hole card is revealed. The dealer draws (H17/S17) only if some hand is still live (stood or doubled). It doesn't draw if every hand is bust, surrendered, blackjack or even money.
6. **Settle** (Unit 05) → `roundOver`.
7. **New round:** clear the table. If the cut card has been reached, shuffle a new shoe and increment `shoeNumber`.

### Running out of cards mid-round

If the shoe empties during a round, which is rare and needs deep penetration with a full table, the discards are shuffled into a new shoe and play continues. Cards still on the table stay out. `shoeNumber` increments and `reshuffledThisRound` is set, so counting (Unit 09) can reset.

### Selectors

- `activeHand(state)`
- `availableActions(state)`: the legal actions for the active hand, minus double/split when the user can't afford them.
- `pendingInsuranceSeats(state)`

## Dependencies

None.

## Verify when done

- [x] Deal order, blackjack marking, and bet validation (empty, duplicate seat, non-positive, over bankroll, two user seats)
- [x] Stand / hit / bust / double / surrender flows with correct bankroll
- [x] Split, DAS double on a split hand, split aces (one card each), resplit to 4 hands and no further
- [x] Ten-value up card with dealer blackjack ends the round at once; Ace up goes through insurance first
- [x] Insurance taken and won / declined; even money
- [x] Player blackjack pays 3:2 without the dealer drawing; dealer doesn't draw when every hand is bust
- [x] Bots play in seat order before and after the user; their bets don't touch the bankroll
- [x] Double/split unavailable when the user can't afford them
- [x] Same seed → same shoe; `newRound` reshuffles only after the cut card; running out mid-round reshuffles the discards
- [x] Illegal actions throw `RoundError`; inputs are never mutated
- [x] `npm test` and `npm run build` pass
