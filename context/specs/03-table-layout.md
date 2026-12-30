# Unit 03: Table layout with static hands

## Goal

Render the full blackjack table from hardcoded mock data: the dealer's hand with a face-down hole card, the shoe, the discard tray, 7 seats along the arc (user in the center seat), split hands, hand totals, and an empty action bar and betting area below the table. Playing cards come in two face styles, classic casino (default) and modern minimal, plus a diamond-lattice back.

## Design

- **Coordinate space:** `TableFelt` gives its children a 2:1 box matching the felt SVG's `viewBox` (1000 × 500) and makes it a CSS container. Everything on the table is positioned in percentages of that box and sized in `cqw`, so the layout scales with the table.
- **Cards:** 5:7 aspect, `rounded-md`, `bg-card-face`; hearts and diamonds use `card-red`, clubs and spades use `card-black`. Card width is 5cqw on the table. Suits are SVG paths (no font glyphs), so they look the same everywhere.
  - **Classic (default):** rank + suit in the top-left and bottom-right corners (the bottom one rotated 180°). A–10 show the traditional pip layout, with pips in the lower half inverted. J/Q/K show a framed panel with a large letter and suit (no court art).
  - **Minimal:** rank + suit in two corners plus a large rank and suit in the center.
  - **Back:** `card-back` maroon with a diamond lattice of fine diagonal lines (`--card-back-line`) inside a white (`card-face`) border.
- **Hands:** cards overlap horizontally (each card offset by 45% of a card width) and step up slightly. A total badge sits under the cards: `17`, `Soft 17`, `Blackjack`, `Bust 25`.
- **Dealer:** top center, labelled "Dealer". The badge shows only the up card's value while the hole card is hidden.
- **Shoe:** top right, with a tilted dark box and a card back peeking out. **Discard tray:** top left, a tray outline whose card stack height is proportional to the cards discarded. There is no number shown, so the user can practice estimating decks.
- **Seats:** 7 seats on an ellipse outside the printed arc, numbered 1 (first base, player's far right) to 7 (third base, far left). Each seat is rotated slightly toward the dealer and shows its hand(s) above a betting circle (`felt-line` ring) holding the bet in a gold chip, with a label underneath. The user's seat (4, center) is labelled "You" in `accent`, and its active hand gets an `accent` outline. Empty seats show a dashed, empty betting circle. Split hands sit side by side at 80% scale.
- **Below the table:** a controls panel with three centered rows: disabled action buttons (Hit, Stand, Double, Split, Surrender); Bankroll and Bet in large mono numbers; and chips (25, 50, 100, 200, 500, 1000, casino-colored with dashed edges) plus a Clear button. Chips add to the bet up to the bankroll (`src/state/betting.ts`); Clear resets it to 0. (Added on review.)

## Implementation

### Display types — `src/types/display.ts`

- `CardStyle = 'classic' | 'minimal'`, `DEFAULT_CARD_STYLE = 'classic'`.
- `TableView`, the read-only view model the table renders:
  - `dealer: { cards: Card[]; holeCardHidden: boolean; totalLabel: string | null }`
  - `seats: SeatView[]` (7), where `SeatView` is `{ seatNumber; occupant: 'user' | 'bot' | 'empty'; hands: HandView[]; activeHandIndex: number | null }`
  - `HandView` is `{ cards: Card[]; bet: number; totalLabel: string }`
  - `shoe: { cardsRemaining: number; totalCards: number }`, `discardCount: number`, `bankroll: number`

### Labels and mock data — `src/state/`

- `handLabel.ts`: `handLabel(cards, { fromSplit })` uses `evaluateHand` from the engine to produce `Blackjack` / `Bust N` / `Soft N` / `N`. `upCardLabel(card)` gives the value shown for the dealer's up card (`A` shows `Soft 11`).
- `mockTable.ts`: a fixed `TableView` with:
  - dealer 6♥ plus a hidden hole card;
  - seat 1, a bot on 17;
  - seats 2 and 6 empty;
  - seat 3, a bot with blackjack;
  - seat 4, you, with split eights: 8♠ 3♦ J♣ = 21 done, and 8♥ 5♣ = 13 active;
  - seat 5, a bot on a pair of nines;
  - seat 7, a bot that's bust;
  - 120 cards discarded from a 6-deck shoe.

### Cards — `src/components/cards/`

- `SuitIcon.tsx`: SVG suit shapes using `currentColor`.
- `pipLayouts.ts`: pip positions (x, y as fractions, plus whether each is inverted) for A–10.
- `PlayingCard.tsx`: props `{ card?: Card; faceDown?: boolean; cardStyle?: CardStyle; className? }`. Its width comes from the parent; inner sizes use `cqw` of the card itself (the card is its own container). It has an `aria-label` such as "8 of spades" or "Face-down card".

### Table — `src/components/table/`

- `TableFelt.tsx`: adds the 2:1 container box for its children.
- `seatLayout.ts`: `seatPositions()` returns, for seats 1–7, `{ x, y, rotation }` in percent/degrees on the ellipse centred (500, 120) with rx 440, ry 320, angles evenly spaced from 22° to 158°, and rotation `(θ − 90) × 0.6`. Covered by `seatLayout.test.ts`.
- `Hand.tsx`: overlapping cards plus a total badge; optional active outline.
- `Seat.tsx`: hands, betting circle with chip, and label; empty-seat state.
- `DealerArea.tsx`, `Shoe.tsx`, `DiscardTray.tsx`.
- `BlackjackTable.tsx`: composes all of the above from a `TableView` and `cardStyle`.
- `TableControls.tsx`: the betting area and disabled action bar under the table.

### App and dev page

- `App.tsx` renders `BlackjackTable` with `mockTable`, then `TableControls`, replacing the placeholder.
- `DevPage.tsx` gets a "Playing cards" section: a full suit in classic and in minimal, a red suit, the back, and a style toggle.

### Styles — `src/index.css`

- New token `--card-back-line` (lattice line color). New `.card-back-lattice` utility built from the tokens.

## Dependencies

None.

## Verify when done

- [x] `/` shows the dealer (one card up, one face down), shoe (right), discard tray (left) and 7 seats along the arc
- [x] The center seat is labelled "You"; its active split hand is outlined; empty seats look empty
- [x] Hand totals read correctly (17, Blackjack, 21, 13, 18, Bust)
- [x] Classic faces show correct pip counts for A–10 and framed J/Q/K; minimal faces show the large center rank
- [x] Card back shows the diamond lattice
- [x] The layout scales with the window (checked at 1440 and 1024 wide) without seats overlapping each other
- [x] Action bar and betting area show under the table; actions are disabled
- [x] `#dev` shows both card styles and the back
- [x] No hex values in components; `npm test` and `npm run build` pass; no console errors
