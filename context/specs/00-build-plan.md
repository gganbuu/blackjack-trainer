# 00 — Build Plan

The complete build, broken into ordered units. Each unit produces one visible, verifiable result, stays within one system boundary, and installs dependencies only when they first unlock real behavior. For pure-logic units, the visible result is a passing Vitest suite.

Each unit gets its own spec file (`context/specs/NN-unit-name.md`), written right before it is implemented.

## Build Order Rules Applied

- **Pure logic before UI.** Every engine, counting, strategy, odds and bot module ships with tests before any component displays it.
- **UI shells before real data.** The table renders mock hands before it is wired to the engine.
- **Core game before training overlays.** A correct, playable game comes first; counts, strategy and odds sit on top of it.
- **Data before lookups.** Strategy charts and indices are entered and verified before the UI exposes them.
- **Expensive work last.** The odds engine and worker come after everything else works, so the rest of the app is never blocked on it.

## Phase 1 — Foundation

### Unit 01: Project scaffold and design system

- **Builds:** Vite + React + TypeScript (strict, `noUncheckedIndexedAccess`) project; Tailwind wired to the CSS custom property tokens from `ui-context.md`; Inter and JetBrains Mono fonts; shared primitives in `src/components/ui/` (Button, Toggle, Panel, Modal, Slider, Select); Vitest configured with one smoke test; folder skeleton for every boundary in `architecture.md`.
- **Visible result:** a dev page showing the felt background, the rail, the token colors and every primitive.
- **Depends on:** nothing.
- **Dependencies:** `vite`, `react`, `react-dom`, `typescript`, `tailwindcss`, `vitest`, `lucide-react`.

### Unit 02: Cards, shoe and hand evaluation

- **Builds:** `src/types/` card, rank, suit and rules types; `src/engine/` shoe creation for 4/6/8 decks, seeded-RNG shuffle, cut card at penetration, draw; hand evaluation (hard/soft total, blackjack, bust, pair detection).
- **Visible result:** passing tests (shoe has 52 × decks cards with correct composition; cut card position; soft/hard totals incl. multiple aces; blackjack vs 21).
- **Depends on:** 01.

### Unit 03: Table layout with static hands

- **Builds:** `PlayingCard` component (CSS/SVG face in two styles, classic casino (default) and modern minimal, plus a diamond-lattice back; 5:7 ratio, overlap); table layout — dealer area, shoe, discard tray, 7 seat positions along the arc, user seat highlight, empty action bar and betting area.
- **Visible result:** a full table rendered from hardcoded mock hands, including a face-down hole card.
- **Depends on:** 01, 02 (types only).

## Phase 2 — Playable Game

### Unit 04: Player actions and dealer play

- **Builds:** `src/engine/` legal-action rules: hit, stand, double (first two cards; after split only if DAS), split (up to 4 hands; split aces once, one card each, no resplitting aces), late surrender (first two cards, only when enabled), insurance / even money offer when the dealer shows an Ace. Dealer peek on Ace or ten-value upcard. Dealer play for H17/S17.
- **Visible result:** passing tests covering every legal-action rule, the peek, and dealer drawing for H17 vs S17 (including soft 17 and multi-ace soft hands).
- **Depends on:** 02.

### Unit 05: Settlement and payouts

- **Builds:** `src/engine/` hand resolution and payouts: win / lose / push per hand; blackjack pays 3:2; blackjack vs dealer blackjack pushes; doubled bets; each split hand settled independently (21 on a split hand is not blackjack); late surrender returns half the bet; insurance pays 2:1; even money; dealer blackjack after peek ends the round with correct losses/pushes.
- **Visible result:** passing tests covering every settlement outcome and bankroll delta.
- **Depends on:** 04.

### Unit 06: Round state machine

- **Builds:** `src/engine/` round reducer: betting → dealing → insurance/peek → player turns (per hand, per seat) → dealer turn → settlement → next round; reshuffle when the cut card has been reached at round end.
- **Visible result:** passing tests that play full seeded rounds, including split hands, dealer blackjack, insurance, and a reshuffle.
- **Depends on:** 05.

### Unit 07: Playable single-seat game

- **Builds:** `src/state/` store wiring the round reducer to the UI; chip selector, bet placement, bankroll, Deal button; action bar showing only legal actions; dealer reveal and settlement display. No bots, counts or animation yet.
- **Visible result:** the user can play unlimited rounds against the dealer in the browser, with the bankroll updating correctly.
- **Depends on:** 03, 06.

### Unit 08: Settings modal and persistence

- **Builds:** settings modal (decks, H17/S17, DAS, late surrender, penetration, table min/max, starting bankroll / reset, card face style: classic / minimal); `src/state/` versioned localStorage persistence with validation and defaults.
- **Visible result:** changing rules changes the game (e.g. S17 dealer stands on soft 17, surrender button appears); settings and bankroll survive a reload; the shoe does not.
- **Depends on:** 07.

## Phase 3 — Counting

### Unit 09: Hi-Lo counting and bet ramp logic

- **Builds:** `src/counting/` Hi-Lo tags, running count from visible cards (hole card counted on reveal), true count (exact cards remaining, one decimal, floored integer for lookups), bet ramp (table min/max, unit, spread, default 1–8 ramp).
- **Visible result:** passing tests, including running count across a full seeded shoe, the hole-card rule, negative true count flooring (e.g. −1.5 → −2), and ramp output per TC.
- **Depends on:** 02.

### Unit 10: Toggle bar, count overlays and bet hint

- **Builds:** toolbar toggles for Running Count, True Count and Bet hint; count badges near the shoe (positive/negative colors); recommended bet in the betting area; bet ramp settings added to the settings modal; toggle states persisted.
- **Visible result:** each toggle shows/hides its overlay; values match a hand count; the count resets on shuffle.
- **Depends on:** 08, 09.

## Phase 4 — Strategy

### Unit 11: Basic strategy charts

- **Builds:** `src/strategy/data/` 8 multi-deck charts (H17/S17 × DAS/NDAS × LS/NLS), each citing its source; lookup returning the action for hand + upcard + rules, with fallbacks (e.g. double → hit when doubling isn't allowed, surrender → hit when not allowed).
- **Visible result:** passing tests asserting every chart cell against the cited source and every fallback.
- **Depends on:** 04.
- **Blocked by:** open question — cited source for each chart variant.

### Unit 12: Illustrious 18 + Fab 4 deviations

- **Builds:** `src/strategy/data/` I18 + Fab 4 index tables per variant, each citing its source; deviation lookup returning the deviation action, the triggering index, and whether the floored TC meets it; insurance at TC ≥ +3.
- **Visible result:** passing tests that every entry triggers exactly at its index and not one below.
- **Depends on:** 09, 11.
- **Blocked by:** open question — cited source for indices per variant.

### Unit 13: Strategy lookup UI

- **Builds:** "Basic Strategy" and "Deviation" buttons beside the action bar opening popovers; deviation popover shows action, index and current TC; insurance deviation shown when insurance is offered.
- **Visible result:** during the user's turn, both lookups show correct advice for the current hand, including split hands.
- **Depends on:** 07, 11, 12.

## Phase 5 — Bots

### Unit 14: Bot policies

- **Builds:** `src/bots/` five play styles, all flat-betting the table minimum and only ever choosing legal actions:
  - **Basic strategy** — always plays the unit 11 chart action.
  - **Random mistakes** — 20% of decisions (fixed) pick a random legal action other than the basic strategy one; otherwise basic strategy.
  - **Never bust** — never hits or doubles a hard 12 or higher; otherwise basic strategy (pairs and soft hands follow the chart).
  - **Copy the dealer** — hits until 17 or more, stands on 17+; never doubles, splits or surrenders; declines insurance.
  - **Random style** — resolved to one of the three gambler styles (Random mistakes, Never bust, Copy the dealer) at each shuffle, using the injected RNG.
- **Visible result:** passing seeded-RNG tests: Basic strategy always matches the chart; Random mistakes deviates at ~20% over many decisions and never picks an illegal action; Never bust never busts on a hit; Copy the dealer follows dealer drawing rules; Random style changes only at a shuffle.
- **Depends on:** 11.

### Unit 15: Multi-seat table

- **Builds:** settings for 0–6 bot seats with a per-seat style dropdown (Basic strategy / Random mistakes / Never bust / Copy the dealer / Random style; default Basic strategy), persisted; random-style seats re-rolled at each shuffle; each bot seat shows its current style as a small label; bots act in seat order before/after the user; their cards count toward the running count.
- **Visible result:** a full table plays out, each bot acts according to its chosen style, and the count includes every visible card at the table.
- **Depends on:** 10, 14.

## Phase 6 — Odds

### Unit 16: Dealer outcome and stand/hit/double EV

- **Builds:** `src/odds/` composition-dependent dealer final-total distribution (H17/S17, conditioned on peek); stand, hit and double win/push/lose % and EV for any composition.
- **Visible result:** passing tests: probabilities sum to 1; neutral-deck values match published figures within tolerance.
- **Depends on:** 04.
- **Blocked by:** open question — published EV figures used for validation.

### Unit 17: Split, surrender and insurance EV; neutral vs exact

- **Builds:** `src/odds/` approximate split EV (one split hand × 2, honoring DAS and split-aces rules), surrender EV, insurance EV; a single entry point returning results for all legal actions for both the neutral and the exact composition.
- **Visible result:** passing tests, including a known count-dependent case where the best action flips between neutral and exact (e.g. 16 vs 10 in a ten-rich shoe).
- **Depends on:** 16.

### Unit 18: Odds Web Worker and client

- **Builds:** `src/odds/odds.worker.ts`; typed request/response contract in `src/types/`; client in `src/state/` with request ids and stale-response discarding; a **temporary, unstyled debug readout** — one plain text line under the table dumping the worker's result for the current hand (e.g. `stand: W 41.2 / P 8.1 / L 50.7 / EV -0.095`). No design work.
- **Visible result:** the debug readout updates for every decision point, proving the worker runs off the main thread, answers for the right hand, and drops stale responses; the table stays responsive while computing.
- **Depends on:** 07, 17.

### Unit 19: Odds panel

- **Builds:** **removes the unit 18 debug readout** and replaces it with the finished panel: Odds toggle in the toolbar; collapsible right panel with actions × (Neutral | Exact) showing win/push/lose % and EV; best-EV highlight; "approx." label on split; insurance row when offered; loading state.
- **Visible result:** the panel updates on every decision point and matches the worker output; no debug readout remains.
- **Depends on:** 10, 18.

## Phase 7 — Polish

### Unit 20: Deal animation and speed slider

- **Builds:** card slide animation from shoe to seat, hole card flip on reveal, speed slider (slow → instant) in settings, persisted. Count overlays update when each card lands, not before.
- **Visible result:** dealing is animated at the chosen speed; "instant" has no animation; counts stay correct at every speed.
- **Depends on:** 15.

### Unit 21: End-to-end verification pass

- **Builds:** nothing new. Walk through every success criterion in `project-overview.md`, fix defects found, and update the context files.
- **Visible result:** every success criterion checked off in `progress-tracker.md`.
- **Depends on:** all previous units.

## Dependency Overview

```
01 ─┬─ 02 ─┬─ 04 ─┬─ 05 ── 06 ── 07 ── 08 ── 10 ── 15 ── 20 ── 21
    │      │      ├─ 11 ─┬─ 12 ── 13           ▲
    │      │      │      └─ 14 ────────────────┘
    │      │      └─ 16 ── 17 ── 18 ── 19
    │      └─ 09 ── 10
    └─ 03 ── 07
```

## Open Questions Gating Units

| Unit | Needs before starting                                     |
| ---- | --------------------------------------------------------- |
| 11   | Cited source for each of the 8 basic strategy charts      |
| 12   | Cited source for I18 + Fab 4 indices per variant          |
| 16   | Published neutral-deck EV figures for validation          |
