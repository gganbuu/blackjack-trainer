# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Phase 1: Foundation (in progress).

## Current Goal

- Unit 07: game store and wiring the table to the engine.

## Completed

- Context files written from the planning session (2026-12-29).
- Build plan drafted: `context/specs/00-build-plan.md` (20 units, 7 phases), then revised to 21 units: settlement split out, debug-readout/odds-panel split clarified, bot styles defined.
- Unit 01: project scaffold and design system (2026-12-30). Vite 8 + React 19 + TypeScript 7 (strict, `noUncheckedIndexedAccess`), Tailwind 4 with tokens in `src/index.css` via `@theme inline`, Inter + JetBrains Mono via @fontsource, Vitest 5 (`cx` smoke test). Primitives in `src/components/ui/`: Button, Toggle, Panel, Modal, Slider, Select, `cx`. `TableFelt` in `src/components/table/`. Folder skeleton for every boundary. `/` shows a placeholder felt table; `/#dev` shows the design-system page. Merged via PR #1.

- Unit 02: cards, shoe and hand evaluation (2026-12-30). Types in `src/types/` (`Card`, `Rank`, `Suit`, `CardValue`, `TableRules`, `DEFAULT_RULES`). Engine in `src/engine/`: `cards.ts` (`cardValue`, `createDeck`), `rng.ts` (seeded mulberry32, `defaultRng`), `shoe.ts` (Fisher–Yates `shuffle`, `createShoe` with cut card and validation, `drawCard`, `isCutCardReached`, `cardsRemaining`), `hand.ts` (`handTotal`, `isBlackjack`, `isBust`, `isPair`, `evaluateHand`). 55 new tests (58 total). Merged via PR #2.
- Unit 03: table layout with static hands (2026-12-30). `PlayingCard` with classic (default) and minimal faces, SVG suits, traditional pip layouts, framed J/Q/K, diamond-lattice back. `TableFelt` now gives children a 2:1 container box matching the felt SVG (positions in %, sizes in `cqw`). Table pieces in `src/components/table/`: `BlackjackTable`, `DealerArea` (hole card face down), `Shoe` (right), `DiscardTray` (left, height-only stack), `Seat` ×7 on an ellipse (user in seat 4, split hands, betting circle + chip, tilt toward dealer), `Hand` (overlap + total badge), `TableControls` (bankroll/bet + disabled actions). `TableView` view model in `src/types/display.ts`; `handLabel` and `mockTable` in `src/state/`. `#dev` shows both card styles. 69 tests. Merged via PR #3. The three-row betting controls (actions / bankroll + bet / chips 25–1000 + Clear) followed in PR #4.
- Unit 04: player actions and dealer play (2026-12-30). `src/types/game.ts` (`PlayerAction`, `HandStatus`, `PlayerHand`, `MAX_HANDS_PER_SEAT`). `src/engine/actions.ts` (`legalActions`, `isActionLegal`, `isHandFinished`): hit/stand under 21, double on any two cards (split hands only with DAS), split same-value pairs to 4 hands, split aces one card each, late surrender on the original two cards only. `src/engine/dealer.ts` (`dealerPeeks`, `insuranceOffered`, `evenMoneyOffered`, `dealerShouldHit`, `playDealerHand`). 39 new tests. Merged via PR #5. UI fixes followed in PR #6 (opaque shoe body, upright discard tray, controls panel sized to its contents).
- Unit 05: settlement and payouts (2026-12-30). `HandOutcome` / `HandSettlement` in `src/types/game.ts`. `src/engine/settlement.ts`: `settleHand` (surrender → bust → player blackjack → dealer blackjack → dealer bust → compare), `settleEvenMoney`, `maxInsurance`, `settleInsurance`, `seatNet`, `BLACKJACK_PAYOUT` 1.5, `INSURANCE_PAYOUT` 2. 24 new tests (137 total). Merged via PR #7.
- Unit 06: round state machine (2026-12-30). Round types in `src/types/game.ts` (`GameState`, `GamePhase`, `RoundSeat`, `SeatBet`, `GameAction`; `SeatNumber` moved here from `display.ts`, `Shoe` moved to `types/cards.ts`). `src/engine/round.ts`: `createGame`, pure reducer `applyAction` (deal → insurance → peek → player turns in seat order → dealer → settle → `newRound`), selectors `activeHand` / `availableActions` / `pendingInsuranceSeats`, `RoundError`. Seeded and deterministic; mid-round reshuffle of discards when the shoe runs out. 31 new tests (168 total). Branch `feat/06-round-state-machine`.

## In Progress

- None.

## Next Up

- Unit 07: game store and table wiring (spec to be written: `context/specs/07-*.md`).

## Open Questions

- Blackjack payout is assumed fixed at 3:2; 6:5 is out of scope. Confirm.
- Cite the published source for each of the 8 basic strategy chart variants and for the I18/Fab4 indices per variant (H17 vs S17, with and without surrender).
- Pick the published neutral-deck EV figures used to validate the odds engine.
- Mobile / narrow layouts are not supported in v1 (minimum 1024px). Confirm whether that is acceptable.

## Architecture Decisions

- **Client-only SPA (Vite + React + TS)**: all logic is local math; no accounts or sync are needed, so there is no backend, auth or database.
- **Tailwind only, no shadcn/ui**: user preference; shared primitives are hand-built in `src/components/ui/`.
- **Hi-Lo only**: the I18/Fab4 deviation sets are published for Hi-Lo; other systems are out of scope.
- **Multi-deck only (4/6/8)**: one chart family covers all three, giving 8 variants (H17/S17 × DAS × LS). Single- and double-deck strategies differ too much for v1.
- **Hardcoded strategy charts**: deterministic and testable against published sources, instead of generating them from the EV engine.
- **I18 + Fab 4 deviations**: small, well-documented, and they capture most of the counting gain.
- **True count uses exact cards remaining, floored for lookups**: floor is the Hi-Lo index convention; shown to one decimal for learning.
- **Odds shown as win/push/lose % + EV per action, neutral and exact side by side**: EV is what strategy decisions are based on, and the comparison shows the effect of the count.
- **Approximate split EV (one split hand × 2)**: exact resplit EV is combinatorially expensive; the approximation is close and is labelled "approx." in the UI.
- **Odds engine in a Web Worker**: keeps the table responsive during calculation.
- **Sandbox only**: grading, quizzes and drills are deferred to future work.
- **localStorage for settings + bankroll only**: the shoe resets on reload; there is no session history.
- **Per-seat bot play styles (basic strategy, random mistakes at a fixed 20%, never bust, copy the dealer, random style re-rolled each shoe), all flat-betting**: realistic and varied card consumption, the user controls the table make-up, and betting stays simple.
- **Settlement split from player actions (units 04 and 05)**: payout logic has many edge cases (3:2, split hands, surrender, insurance, even money) and is verified on its own.
- **Cards keep a display `Rank` plus a canonical `CardValue` (A = 1, ten-value = 10)**: the UI needs J/Q/K faces; counting, strategy and odds only need values.
- **Any two ten-value cards (e.g. K + Q) form a splittable pair**: standard multi-deck rule and matches the strategy charts' 10,10 row.
- **Shoe is immutable with a `position` index; dealing past the cut card is allowed**: pure, cheap draws; the reshuffle happens between rounds (Unit 06).
- **Penetration limited to 0.5–0.9**: keeps the shoe realistic; enforced by `createShoe`.
- **Two card face styles, classic casino by default, minimal as an option**: user preference; the player-facing setting arrives with the settings modal (Unit 08).
- **User sits in seat 4 (center); shoe on the right, discard tray on the left**: standard casino layout from the player's view.
- **Discard tray shows stack height only, no number**: practices deck estimation the way a real counter does it.
- **Table renders a `TableView` view model**: components stay presentational; the store (Unit 07) will build the same shape from engine state.
- **A hand at 21 is finished automatically (no hitting 21)**: standard play, and keeps `legalActions` simple.
- **Affordability (enough bankroll to double/split) is checked in the round logic (Unit 06), not in `legalActions`**: legality is a table-rule question; money is round state.
- **Payouts are exact, no rounding (3:2 on 25 = 37.5; insurance on 25 = 12.5)**: rounding would distort the odds/EV shown later; the bankroll can hold halves.
- **`PlayerHand.bet` is the total wagered on that hand (doubled when doubled); settlement returns `net` change**: works whether or not stakes are deducted when bets are placed (Unit 06 decides).
- **The reducer carries its own seed; every shuffle stores a new one**: same seed + same actions = same game, and React StrictMode's double-run reducers stay correct.
- **The user's stake leaves the bankroll when committed (bet, double, split, insurance) and returns at settlement**: the bankroll always shows money not on the table. Bots flat-bet with untracked funds.
- **A split hand receives its second card when it becomes active**: matches casino dealing order and the count.
- **If the shoe runs out mid-round, the discards are reshuffled and `shoeNumber` increments**: counting (Unit 09) resets on that change.
- **Hash-based dev page (`/#dev`), no router**: the app has one real screen, so a router dependency isn't justified.
- **Fonts self-hosted via @fontsource**: works offline, no requests to Google.
- **Page background token named `page`, not `base`**: `base` collided with Tailwind's `text-base` font-size class and made text invisible.
- **Local git, one branch per unit, no remote yet**: matches the methodology's per-unit branches; a remote can be added later.
- **Odds worker verified with a temporary debug readout (unit 18) before the Odds panel (unit 19)**: separates worker and math bugs from UI bugs; the readout is removed in unit 19.

## Session Notes

- Unit 06 is complete on branch `feat/06-round-state-machine`, awaiting PR review. Next: Unit 07 (game store, wiring the table and controls to the engine). Units 01–10 are unblocked; 11–15 wait on the strategy-source questions and 16–19 on the EV validation figures.
