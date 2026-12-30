# Code Standards

## General

- Keep modules small and single-purpose.
- Fix root causes; do not layer workarounds.
- Respect the system boundaries in `architecture.md`. Game rules and math never live in components.
- Name files after the responsibility they contain (`trueCount.ts`, `dealerPlay.ts`), not the technology.

## TypeScript

- Strict mode is required throughout, including `noUncheckedIndexedAccess`.
- No `any`. Use explicit interfaces or narrowly scoped types.
- Model actions, round phases and worker messages as discriminated unions (e.g. `type Action = 'hit' | 'stand' | 'double' | 'split' | 'surrender'`).
- Use `interface` for object contracts and `type` for unions.
- Validate unknown input (localStorage data, worker messages) at the boundary before trusting it.

## Pure Logic Modules

These rules cover `src/engine/`, `src/counting/`, `src/strategy/`, `src/odds/` and `src/bots/`:

- Functions are pure: same input, same output, and no mutation of inputs.
- Randomness is injected. The shuffle takes an RNG function so tests can use a seeded RNG.
- No React, DOM, `window` or `localStorage` access.
- Card ranks use a single canonical representation shared via `src/types/` (ten-value cards are grouped as rank `10` for counting, strategy and odds).

## React

- Function components and hooks only.
- Components render state and dispatch actions. They do not compute counts, strategy, odds or payouts.
- Keep components presentational where possible; state wiring lives in `src/state/`.
- Talk to the odds worker only through the typed client in `src/state/`.

## Styling

- Use the CSS custom property tokens from `ui-context.md` through Tailwind theme names. No hardcoded hex values or raw palette classes. Hex values live only in `src/index.css`.
- Follow the border radius scale in `ui-context.md`.
- Numbers (counts, percentages, EV, chips) use `font-mono tabular-nums`.

## Strategy Data

- Basic strategy charts and deviation indices are typed TypeScript data in `src/strategy/data/`.
- Each data file has a header comment citing its published source and the exact rule variant.
- Data is keyed by variant (`H17-DAS-NLS`, etc.), never branched with ad hoc conditionals.

## Web Worker

- The worker message contract (request and response types) lives in `src/types/` and is shared by the worker and its client.
- Every request carries an id; the client ignores responses whose id is no longer current.

## Testing

- Vitest is required for every pure logic module.
- Engine: dealing order, hand totals, soft hands, blackjack, dealer H17/S17 play, legal actions, split/resplit limits, settlement and payouts.
- Counting: Hi-Lo tags, running count across a seeded shoe, true count and floor behavior, bet ramp output.
- Strategy: every chart cell matches its cited source; every I18/Fab4 entry triggers exactly at its index.
- Odds: probabilities per action sum to 1; neutral-deck EVs match published figures within tolerance; known count-dependent cases flip as expected.
- Tests live next to the code as `*.test.ts`. Use `createSeededRng(seed)` from `src/engine/rng.ts` for any randomness, and the `hand(...ranks)` / `card(rank, suit)` / `playerHand(ranks, overrides)` / `stackedShoe(...ranks)` helpers in `src/engine/testCards.ts` to build hands and shoes with a known card order.

## Scripts

- `npm run dev` — Vite dev server (`/` = table, `/#dev` = design system).
- `npm test` — Vitest, run once. `npm run test:watch` — watch mode.
- `npm run build` — type-check (`tsc -b`) and production build.

## Git

- `main` holds verified work. Each unit is built on a local branch `feat/NN-unit-name` and committed when its spec checklist passes.

## File Organization

- `src/engine/` — game logic.
- `src/counting/` — Hi-Lo, true count, bet ramp.
- `src/strategy/` — lookups; `src/strategy/data/` for chart and index tables.
- `src/odds/` — EV engine and `odds.worker.ts`.
- `src/bots/` — bot policies.
- `src/state/` — store, persistence, worker client.
- `src/components/` — feature UI; `src/components/ui/` — shared primitives; `src/components/table/` — table surfaces; `src/components/dev/` — design-system dev page (`/#dev`).
- `src/types/` — shared types and the worker contract.
