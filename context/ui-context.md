# UI Context

## Theme

A classic casino table on dark tooling. The center of the screen is a green felt blackjack table with a dark wood rail. Around it, the training controls (toggle bar, odds panel, strategy lookups, settings) sit on dark, slightly translucent panels so they read as overlays on top of the table rather than part of the game. There is no light mode.

All colors are CSS custom properties defined in `src/index.css` and mapped to Tailwind theme tokens. Components use these tokens only: no hardcoded hex values and no raw Tailwind palette classes like `green-700` or `zinc-900`.

## Colors

| Role                  | CSS Variable          | Value                      |
| --------------------- | --------------------- | -------------------------- |
| Page background       | `--bg-page`           | `#0b0f0d`                  |
| Panel surface         | `--bg-panel`          | `rgba(17, 20, 19, 0.92)`   |
| Elevated panel        | `--bg-elevated`       | `#1b201e`                  |
| Felt                  | `--felt`              | `#0f5132`                  |
| Felt highlight        | `--felt-light`        | `#167045`                  |
| Felt line             | `--felt-line`         | `rgba(255, 255, 255, 0.35)`|
| Felt print (text)     | `--felt-print`        | `#ffffff`                  |
| Table rail            | `--rail`              | `#3b2416`                  |
| Default border        | `--border-default`    | `#2b322f`                  |
| Primary text          | `--text-primary`      | `#f2f4f3`                  |
| Secondary text        | `--text-secondary`    | `#b8c2bd`                  |
| Muted text            | `--text-muted`        | `#7d8a84`                  |
| Accent (gold)         | `--accent-primary`    | `#d4a843`                  |
| Accent dim            | `--accent-dim`        | `rgba(212, 168, 67, 0.15)` |
| Text on accent        | `--color-on-accent`   | `var(--bg-page)`           |
| Card face             | `--card-face`         | `#fbfaf7`                  |
| Card back             | `--card-back`         | `#7a1f2b`                  |
| Card suit red         | `--card-red`          | `#c62828`                  |
| Card suit black       | `--card-black`        | `#1a1a1a`                  |
| Card back lattice     | `--card-back-line`    | `rgba(255, 255, 255, 0.22)`|
| Chip 25 / 50 / 100    | `--chip-25` / `--chip-50` / `--chip-100` | `#1f8a4c` / `#2563eb` / `#1c1c1c` |
| Chip 200 / 500 / 1000 | `--chip-200` / `--chip-500` / `--chip-1000` | `#c62828` / `#6d28d9` / `#e0b232` |
| Chip edge / text      | `--chip-edge`         | `#fbfaf7`                  |
| Win / positive EV     | `--state-win`         | `#34d399`                  |
| Push / neutral        | `--state-push`        | `#fbbf24`                  |
| Lose / negative EV    | `--state-lose`        | `#f87171`                  |
| Positive count        | `--count-positive`    | `#34d399`                  |
| Negative count        | `--count-negative`    | `#f87171`                  |

Tailwind names (defined in `@theme inline` in `src/index.css`): `page`, `panel`, `elevated`, `felt`, `felt-light`, `felt-line`, `felt-print`, `rail`, `border-default`, `copy-primary`, `copy-secondary`, `copy-muted`, `accent`, `accent-dim`, `on-accent`, `card-face`, `card-back`, `card-back-line`, `card-red`, `card-black`, `win`, `push`, `lose`, `count-pos`, `count-neg`. Never name a color token after an existing Tailwind utility value (e.g. `base`, `sm`, `lg`), because classes like `text-base` then become ambiguous.

The best-EV action in the odds panel is highlighted with `--accent-primary` on `--accent-dim`.

## Typography

| Role             | Font           | Variable      |
| ---------------- | -------------- | ------------- |
| UI text          | Inter          | `--font-sans` |
| Numbers / counts | JetBrains Mono | `--font-mono` |

Counts, percentages, EVs and chip amounts always use the mono font with tabular numerals, so values don't shift width as they change.

## Border Radius

| Context                  | Class          |
| ------------------------ | -------------- |
| Buttons, toggles, chips  | `rounded-lg`   |
| Panels, cards in panels  | `rounded-xl`   |
| Modals                   | `rounded-2xl`  |
| Playing cards            | `rounded-md`   |
| Table rail (outer)       | `rounded-t-[2rem] rounded-b-[50%]` (half-oval, rounded top corners) |
| Table felt (inner)       | `rounded-t-[1rem] rounded-b-[50%]` (outer radius minus the 1rem rail) |

## Component Library

None. Tailwind only, with hand-built components in `src/components/`. Shared primitives (Button, Toggle, Panel, Modal, Slider, Select, and the `cx` class helper) live in `src/components/ui/` and are imported from `src/components/ui/index.ts`. Reuse them instead of re-implementing per feature.

The design-system dev page at `/#dev` (`src/components/dev/DevPage.tsx`) shows every token and primitive. Add any new token or primitive to it.

## Playing Cards

- Rendered with CSS/SVG only: no image assets.
- Two face styles, chosen in settings (`CardStyle`):
  - **Classic casino (default):** rank + suit in the top-left and bottom-right corners; traditional pip layouts for A–10 (lower-half pips inverted); J/Q/K as a framed panel with a large letter and suit (no court art).
  - **Modern minimal:** rank + suit in two corners plus a large rank and suit in the center.
- Red (`card-red`) for hearts/diamonds, black (`card-black`) for clubs/spades. Suits are SVG paths, not font glyphs.
- Back: `card-back` maroon with a diamond lattice of `--card-back-line` lines inside a `card-face` border (`.card-back-lattice`). Used for the dealer hole card until reveal.
- Fixed aspect ratio of 5:7, `rounded-md`, 5cqw wide on the table (sized from the table container so they scale with it). Cards in a hand overlap horizontally (45% card-width offset) and step up slightly.
- The deal animation slides a card from the shoe position to its seat. Duration comes from the deal speed slider; "instant" skips the animation.

## Layout Patterns

- Full-viewport layout. A top toolbar holds the app title, overlay toggles (Running Count, True Count, Odds, Bet hint) and a Settings button.
- The table sits near the top of the page (`pt-6` below the navbar) and is 60% of the viewport height, keeping its 2:1 aspect (it shrinks only when the window is too narrow for a 2:1 table that tall) and centered. The printed arc line and the curved table text ("Blackjack pays 3 to 2 · Insurance pays 2 to 1", solid `felt-print` white) are one SVG inside `TableFelt`. Inside the table: the dealer's hand at the top center, the shoe top right (an opaque body over the next card, which sticks out toward the dealer) and the discard tray top left (upright, square to the table; its stack height shows cards played, with no number, for deck-estimation practice), and 7 seats along the bottom arc numbered 1 (first base, far right) to 7 (third base, far left). The user sits in seat 4 (center), labelled "You" in accent; the active hand gets an accent outline.
- Count overlays sit as small badges on the table near the shoe.
- The action bar (Hit, Stand, Double, Split, Surrender, Insurance) sits below the user's seat; illegal actions are hidden or disabled. "Basic Strategy" and "Deviation" lookup buttons sit beside it and open small popovers above it.
- The Odds panel is a collapsible right-side panel with a table of actions × (Neutral | Exact) columns.
- Under the table, one controls panel (sized to its contents, `w-fit`, centered) in three centered rows: (1) action buttons (Hit, Stand, Double, Split, Surrender); (2) Bankroll and Bet in large mono numbers (`text-3xl`); (3) chips 25, 50, 100, 200, 500, 1000 plus a Clear button. Clicking a chip adds it to the bet; chips that would push the bet above the bankroll are disabled. The recommended bet (if on) joins row 2 in Unit 10.
- Settings open in a centered modal with a backdrop blur.
- Minimum supported viewport width is 1024px for v1.

## Icons

lucide-react. Stroke icons only. Sizes: `h-4 w-4` inline, `h-5 w-5` in buttons.
