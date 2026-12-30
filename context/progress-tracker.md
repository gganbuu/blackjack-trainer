# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Planning complete. Phase 1: Foundation (not started).

## Current Goal

- Review the build plan, then write the spec for Unit 01.

## Completed

- Context files written from the planning session (2026-12-29).
- Build plan drafted: `context/specs/00-build-plan.md` (20 units, 7 phases), then revised to 21 units: settlement split out, debug-readout/odds-panel split clarified, bot styles defined.

## In Progress

- None yet.

## Next Up

- Unit 01: project scaffold and design system (`context/specs/01-scaffold-design-system.md`).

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
- **Odds worker verified with a temporary debug readout (unit 18) before the Odds panel (unit 19)**: separates worker and math bugs from UI bugs; the readout is removed in unit 19.

## Session Notes

- The planning session decisions are captured across the six context files. The build plan (21 units) is written. Next session: write the spec for unit 01. Units 01–10 are unblocked. Units 11–15 wait on the strategy-source questions (13–15 depend on the unit 11 charts), and 16–19 wait on the EV validation figures.
