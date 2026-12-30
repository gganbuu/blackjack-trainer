# Architecture Context

## Stack

| Layer       | Technology            | Role                                                                   |
| ----------- | --------------------- | ---------------------------------------------------------------------- |
| Build       | Vite                  | Dev server, bundling, Web Worker bundling                              |
| Framework   | React + TypeScript    | Client-only single-page app, strict TypeScript                         |
| Styling     | Tailwind CSS          | Utility styling mapped to CSS custom property tokens (no shadcn/ui)    |
| Icons       | lucide-react          | Stroke icons for toolbar, toggles and settings                         |
| Computation | Web Worker            | Runs the odds/EV engine off the main thread                            |
| Persistence | localStorage          | Settings, toggle states, bet ramp and bankroll                         |
| Testing     | Vitest                | Unit tests for engine, counting, strategy, odds and bots               |

There is no backend, no authentication and no database.

## System Boundaries

- `src/engine/` — Pure game logic: card and shoe model, shuffling, cut card, hand evaluation (hard/soft totals, blackjack, bust), legal actions, dealer play (H17/S17), round state machine (betting → dealing → insurance/peek → player turns → dealer turn → settlement; a pure, seeded reducer `applyAction(state, action)` in `round.ts`), settlement and payouts. No React, no DOM.
- `src/counting/` — Hi-Lo tag values, running count, true count calculation, bet ramp calculation. No React, no DOM.
- `src/strategy/` — Hardcoded basic strategy charts (8 variants) and Illustrious 18 + Fab 4 index data per variant, plus lookup functions that return the basic strategy action and the deviation result for a hand, upcard, rule set and true count. No React, no DOM.
- `src/odds/` — Composition-dependent probability/EV engine (dealer outcome distribution, per-action win/push/lose/EV, approximate split EV, insurance EV) and `odds.worker.ts`, the Web Worker entry point that wraps it. No React, no DOM.
- `src/bots/` — Bot decision policies, one per play style: basic strategy (uses `src/strategy/`), random mistakes (20% non-optimal legal action), never bust, copy the dealer, and random style. Random style is resolved to a gambler style at each shuffle using the injected RNG. No React, no DOM.
- `src/state/` — App state store, the bridge between the pure modules and the UI, the odds-worker client, and localStorage persistence of settings and bankroll.
- `src/components/` — React UI only: table, seats, cards, chips, toggle bar, odds panel, strategy lookups, settings modal. No game rules or math.
  - `src/components/ui/` — shared primitives.
  - `src/components/table/` — the table: `TableFelt` (felt, rail, printed arc; children get a 2:1 container box matching the felt SVG), `BlackjackTable`, `DealerArea`, `Shoe`, `DiscardTray`, `Seat`, `Hand`, `TableControls`, and `seatLayout.ts`.
  - `src/components/cards/` — `PlayingCard` (classic/minimal faces, back), `SuitIcon`, `pipLayouts.ts`.
  - `src/components/dev/` — the design-system dev page, served at `/#dev` (hash-based view switch in `App.tsx`; no router).
- `src/types/` — Shared types: cards, ranks, rules, actions, round phases, odds results, worker messages, and the `TableView` display view model (`display.ts`) that the table renders.

## Storage Model

- **localStorage** (single versioned key, e.g. `blackjack-trainer:v1`): rule settings, bot seat count and per-seat play style, toggle states, bet ramp config, deal speed and bankroll. Validated on load; invalid or old-version data falls back to defaults.
- **In memory only**: the shoe, running count, current round and odds results. A reload starts a fresh shoe.
- **Source code (static data)**: basic strategy charts and deviation index tables live in `src/strategy/` as typed TypeScript data.

## Auth and Access Model

- None. The app is a single local user in one browser. There are no accounts, no network calls and no shared data.

## Rule Model

- Configurable: decks (4/6/8, default 6), dealer soft 17 (H17/S17, default H17), DAS (default on), late surrender (default off), penetration (default 75%).
- Fixed: US dealer peek, insurance / even money, resplit to 4 hands, split aces once with one card each and no resplitting aces, blackjack pays 3:2.
- A strategy variant key is derived from the rules as `{H17|S17}-{DAS|NDAS}-{LS|NLS}`. Deck count (4–8) shares one multi-deck chart family.

## Odds Model

- Input: the active rules, the player hand, the dealer upcard and a shoe composition (count of each of the 10 ranks).
- Computed twice per decision point: once on a fresh-shoe composition for the configured deck count (Neutral) and once on the actual remaining shoe (Exact).
- Dealer outcome probabilities are composition-dependent and conditioned on the dealer peek (no dealer blackjack, once the peek has happened).
- Split EV approximation: the EV of one post-split hand played from the current composition, × 2. No resplit recursion.
- Output per legal action: win %, push %, lose %, EV in units of the initial bet. Insurance EV is computed separately when insurance is offered.
- Requests are sent to the worker with a request id; stale responses (for a decision point that has passed) are discarded.

## Invariants

1. `src/engine/`, `src/counting/`, `src/strategy/`, `src/odds/` and `src/bots/` are pure TypeScript with no React or DOM imports.
2. The odds engine never runs on the main thread; the UI only talks to it through the typed worker message contract.
3. The running count changes only when a card becomes visible to the player. The dealer hole card is counted on reveal, never when it is dealt.
4. Every recommendation shown (basic strategy, deviation, bet hint, odds) is derived from the currently active rule set and shoe state, never from defaults or stale state.
5. Basic strategy charts and deviation indices are static data, never computed at runtime, and every table cites its published source.
6. Game rules and math never live in `src/components/`.
7. Persisted data is validated against the current schema version before use.
