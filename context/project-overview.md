# Blackjack Trainer

## Overview

Blackjack Trainer is a browser-based blackjack table simulator that teaches Hi-Lo card counting. The user plays one seat at a multi-deck table, optionally alongside bot players, and can toggle live overlays: running count, true count, a recommended bet from a count-based bet ramp, and an odds panel. The odds panel shows the win/push/lose probability and expected value (EV) of every legal action, both for a neutral deck and for the exact remaining shoe. For every hand the user can look up the basic strategy action and the Hi-Lo count-based deviation action. It is a sandbox: nothing is graded, and the user decides when to peek at the counts and the advice.

## Goals

1. Simulate a realistic multi-deck blackjack game (4/6/8 decks, configurable rules) with correct dealing, playing and settlement.
2. Track the Hi-Lo running count and true count exactly as a counter would see them, and show them on demand.
3. For any player hand, give the correct basic strategy action for the active rule set.
4. For any player hand, give the correct Illustrious 18 / Fab 4 deviation action for the current true count, with the index that triggers it.
5. Show the win/push/lose % and EV of every legal action, for both a neutral (full) shoe and the exact remaining shoe, so the user can see how the count changes the edge.
6. Recommend a bet size from a configurable true-count bet ramp, and track a chip bankroll.

## Core User Flow

1. User opens the app. Saved settings, toggles and bankroll load from localStorage; a freshly shuffled shoe is created.
2. User optionally opens Settings to configure rules (decks, H17/S17, DAS, late surrender, penetration), bot seats (0–6) and each seat's play style, bet ramp and deal speed.
3. User optionally toggles overlays: Running Count, True Count, Odds panel, Bet hint.
4. User places a bet (the Bet hint, if on, shows the ramp's recommended bet for the current true count).
5. User deals. Cards are dealt with animation at the chosen speed; the running count updates as each card becomes visible.
6. If the dealer shows an Ace, insurance / even money is offered. The dealer peeks for blackjack on an Ace or ten-value upcard.
7. Bots before the user act according to their play style.
8. On the user's turn, the user may open "Basic Strategy" and/or "Deviation" lookups and view the Odds panel, then chooses an action (hit, stand, double, split, surrender, as allowed).
9. Remaining bots act, then the dealer reveals the hole card (now counted) and plays out per the H17/S17 rule.
10. Hands are settled and the bankroll updates.
11. Play continues round after round until the cut card is reached; the shoe is then reshuffled and the running count resets to 0.

## Features

### Table and Game

- Multi-deck shoe (4, 6 or 8 decks) with a cut card at the configured penetration (default 75%).
- One user seat plus 0–6 bot seats.
- US dealer peek (hole card), insurance and even money.
- Hit, stand, double (any first two cards; after split if DAS is on), split (resplit to 4 hands; split aces once, one card each, no resplitting aces), late surrender (when enabled).
- Blackjack pays 3:2.
- Animated dealing with a speed slider from slow to instant.

### Counting

- Hi-Lo tags: 2–6 = +1, 7–9 = 0, 10–A = −1.
- Running count updated only when a card becomes visible (the dealer hole card is counted on reveal).
- True count = running count ÷ (exact cards remaining / 52), shown to one decimal; the floored integer is used for index lookups.
- Running Count and True Count overlays toggle independently.

### Strategy

- Basic strategy lookup for the current hand, from hardcoded published charts for the active rule variant (H17/S17 × DAS × LS).
- Deviation lookup using Illustrious 18 + Fab 4 Hi-Lo indices for the active variant: shows the deviation action, the triggering index, and whether the current (floored) true count meets it. Falls back to "no deviation, play basic strategy" when none applies.
- Insurance deviation (take insurance at TC ≥ +3) shown when insurance is offered.

### Odds and EV

- For every legal action on the current hand: win %, push %, lose % and EV (in units of the initial bet).
- Two columns side by side: Neutral deck (fresh shoe of the configured deck count) and Exact remaining shoe.
- Split EV is an approximation (one split hand × 2) and is labelled "approx." in the UI.
- Insurance EV shown when insurance is offered.
- Calculation runs in a Web Worker so the table stays responsive.

### Betting and Bankroll

- Chip bankroll that persists between visits, with a reset option.
- Configurable bet ramp: table minimum, table maximum, unit size and spread (default 1–8). Default ramp: 1 unit at TC ≤ 1, otherwise TC − 1 units, capped at the spread maximum.
- The Bet hint shows the recommended bet; it is never enforced.

### Bots

- Each bot seat has its own play style, chosen in settings:
  - **Basic strategy**: plays perfect basic strategy.
  - **Random mistakes**: 20% of decisions (fixed) are a random legal non-optimal action; otherwise basic strategy.
  - **Never bust**: never hits or doubles a hard 12 or higher; otherwise basic strategy.
  - **Copy the dealer**: hits until 17, never doubles, splits or surrenders, and declines insurance.
  - **Random style**: one of the three gambler styles above, re-rolled at each shuffle.
- Each bot seat shows its current style as a label.
- Bots flat-bet the table minimum.

### Settings and Persistence

- Settings modal for rules, bot seats and their styles, bet ramp, deal speed and card face style (classic casino by default, or modern minimal).
- Settings, toggle states, bet ramp and bankroll persist in localStorage. The shoe does not persist; a reload starts a fresh shoe.

## Scope

### In Scope

- Single-user, client-only web app (Vite + React + TypeScript).
- Multi-deck games (4, 6, 8 decks) with the configurable rules listed above.
- Hi-Lo running count and true count.
- Hardcoded basic strategy charts for 8 rule variants (H17/S17 × DAS on/off × LS on/off).
- Illustrious 18 + Fab 4 deviations per rule variant.
- Composition-dependent odds/EV engine (neutral and exact shoe) in a Web Worker, with approximate split EV.
- Bot seats with per-seat play styles (basic strategy, random mistakes, never bust, copy the dealer, random style).
- Bankroll and count-based bet ramp hint.
- Animated dealing with speed control.
- localStorage persistence of settings and bankroll.

### Out of Scope

- Decision grading and accuracy statistics (future).
- Count quizzes where the count is hidden and the user must enter it (future).
- Standalone drills: running-count card-flip drill, deck-estimation drill, strategy chart flashcards (future).
- Single-deck and double-deck games.
- Counting systems other than Hi-Lo (KO, Omega II, Zen, etc.).
- Full Hi-Lo index tables beyond Illustrious 18 + Fab 4.
- 6:5 blackjack payout.
- European no-hole-card (ENHC) dealing.
- Side bets.
- Exact (fully recursive) split EV or Monte Carlo simulation.
- Accounts, authentication, server, database or cross-device sync.
- Session history and long-term statistics.
- Mobile-native applications.

## Success Criteria

1. A user can play complete rounds (bet, deal, act, dealer plays, settle) with 4, 6 or 8 decks, and every supported rule toggle changes game behavior correctly.
2. With the Running Count and True Count toggles on, the displayed values match a hand calculation from the visible cards and exact cards remaining at every point in the shoe.
3. For every hand, the Basic Strategy lookup matches the published chart for the active rule variant.
4. For every Illustrious 18 / Fab 4 situation, the Deviation lookup returns the deviation action exactly when the floored true count meets the index.
5. The Odds panel shows win/push/lose % and EV for every legal action in both columns, and the neutral-deck EVs agree with published basic-strategy EV figures within a small tolerance.
6. The table stays responsive (no visible frame drops) while odds are being computed.
7. The Bet hint matches the configured ramp for the current true count.
8. Settings and bankroll survive a page reload; the shoe does not.
