# Unit 05: Settlement and payouts

## Goal

Pure engine functions that settle each player hand against the dealer's final hand, settle insurance and even money, and total a seat's result. Every outcome and bankroll change is covered by Vitest; there is no UI.

## Design

No visual changes. The logic lives in `src/engine/settlement.ts`, with its result types in `src/types/game.ts`. These are pure functions.

### Money model

- `PlayerHand.bet` is the **total amount wagered on that hand**. Doubling doubles it, and each split hand carries its own bet. The round logic (Unit 06) maintains this.
- Settlement returns `net`: the change to the bankroll relative to the amount wagered. For example, `+15` for a 3:2 win on 10, `0` for a push, and `−20` for a lost doubled 10. Whether stakes are deducted when bets are placed is the round logic's choice; `net` works either way.
- **Payouts are exact.** 3:2 on 25 pays 37.5, and insurance on 25 costs 12.5. Rounding down, as some casinos do, would distort the odds and EV figures shown later. The bankroll can hold halves.

### Settlement rules (checked in this order)

1. **Surrendered:** lose half the bet (`−bet / 2`).
2. **Player bust:** lose the bet, even if the dealer also busts.
3. **Player blackjack** (two-card 21, not on a split hand): a push against a dealer blackjack, otherwise wins 3:2 (`+1.5 × bet`).
4. **Dealer blackjack:** every other hand loses its bet, including a non-blackjack 21. With the dealer peek, the round ends before any doubles or splits, so this is only ever the original bet.
5. **Dealer bust:** win the bet.
6. **Otherwise compare totals:** the higher total wins `+bet`, the lower loses `−bet`, and equal totals push `0`.

### Insurance and even money

- **Insurance** is a side bet of up to half the original bet (`maxInsurance(bet) = bet / 2`). It pays 2:1 (`+2 × stake`) when the dealer has blackjack, and loses the stake otherwise.
- **Even money:** a player with blackjack against a dealer Ace may take an immediate 1:1 win (`+bet`), whatever the dealer holds. That hand is then finished.

## Implementation

### Types — `src/types/game.ts`

- `HandOutcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust' | 'surrender' | 'even-money'`.
- `HandSettlement`: `{ outcome: HandOutcome; net: number }`.

### Settlement — `src/engine/settlement.ts`

- Constants: `BLACKJACK_PAYOUT = 1.5`, `INSURANCE_PAYOUT = 2`.
- `settleHand(hand, dealerCards)` returns a `HandSettlement` by the rules above.
- `settleEvenMoney(hand)` returns `{ outcome: 'even-money', net: +bet }`. It throws if the hand isn't an unsplit blackjack.
- `maxInsurance(bet)` returns `bet / 2`.
- `settleInsurance(stake, dealerCards)` returns the net: `+2 × stake` if the dealer has blackjack, otherwise `−stake`. It throws on a negative stake.
- `seatNet(settlements, insuranceNet = 0)` sums a seat's results.

## Dependencies

None.

## Verify when done

- [x] Win, lose and push on totals; dealer bust wins for every standing hand
- [x] Player bust loses even when the dealer busts
- [x] Blackjack pays 3:2 (10 → +15, 25 → +37.5) and pushes against dealer blackjack
- [x] Dealer blackjack beats every non-blackjack hand, including a three-card 21; 21 on a split hand is not blackjack
- [x] Doubled hands win and lose their doubled bet
- [x] Each split hand settles independently
- [x] Surrender returns half the bet (25 → −12.5)
- [x] Insurance pays 2:1 on dealer blackjack, loses otherwise; max insurance is half the bet
- [x] Even money pays 1:1 and rejects non-blackjack or split hands
- [x] `seatNet` totals hands plus insurance
- [x] `npm test` and `npm run build` pass
