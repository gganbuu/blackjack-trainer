# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Phase 1: Foundation (in progress).

## Current Goal

- Unit 02: cards, shoe and hand evaluation.

## Completed

- Context files written from the planning session (2026-12-29).
- Build plan drafted: `context/specs/00-build-plan.md` (20 units, 7 phases), then revised to 21 units: settlement split out, debug-readout/odds-panel split clarified, bot styles defined.
- Unit 01: project scaffold and design system (2026-12-30). Vite 8 + React 19 + TypeScript 7 (strict, `noUncheckedIndexedAccess`), Tailwind 4 with tokens in `src/index.css` via `@theme inline`, Inter + JetBrains Mono via @fontsource, Vitest 5 (`cx` smoke test). Primitives in `src/components/ui/`: Button, Toggle, Panel, Modal, Slider, Select, `cx`. `TableFelt` in `src/components/table/`. Folder skeleton for every boundary. `/` shows a placeholder felt table; `/#dev` shows the design-system page. Branch `feat/01-scaffold-design-system`.

## In Progress

- None.

## Next Up

- Unit 02: cards, shoe and hand evaluation (spec to be written: `context/specs/02-cards-shoe-hand-evaluation.md`).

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
- **Hash-based dev page (`/#dev`), no router**: the app has one real screen, so a router dependency isn't justified.
- **Fonts self-hosted via @fontsource**: works offline, no requests to Google.
- **Page background token named `page`, not `base`**: `base` collided with Tailwind's `text-base` font-size class and made text invisible.
- **Local git, one branch per unit, no remote yet**: matches the methodology's per-unit branches; a remote can be added later.
- **Odds worker verified with a temporary debug readout (unit 18) before the Odds panel (unit 19)**: separates worker and math bugs from UI bugs; the readout is removed in unit 19.

## Session Notes

- Unit 01 is complete on branch `feat/01-scaffold-design-system`, awaiting review/merge into `main`. Final checks (2026-12-30): `npm test` 3/3, `npm run build` clean, no hardcoded colors, and a scripted headless-Chrome pass of 24 UI checks (navigation, toggles incl. keyboard, slider, select, modal open/close/focus, table at 60% height with 2:1 shape and 32px top corners, no console errors). Later polish on the branch: table 60% of viewport height placed below the navbar, rounded top corners, curved white felt text. Next: write the Unit 02 spec. Units 01–10 are unblocked; 11–15 wait on the strategy-source questions and 16–19 on the EV validation figures.
