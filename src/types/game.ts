import type { Card } from './cards.ts'

export type PlayerAction = 'hit' | 'stand' | 'double' | 'split' | 'surrender'

/** Fixed display/evaluation order of actions. */
export const PLAYER_ACTIONS: readonly PlayerAction[] = ['hit', 'stand', 'double', 'split', 'surrender']

export type HandStatus = 'playing' | 'stood' | 'doubled' | 'surrendered' | 'bust' | 'blackjack'

export interface PlayerHand {
  cards: readonly Card[]
  bet: number
  status: HandStatus
  /** Created by splitting a pair. Its 21 is never blackjack; doubling needs DAS. */
  fromSplit: boolean
  /** Created by splitting aces: gets exactly one card, then no further actions. */
  splitAces: boolean
}

/** Maximum hands one seat can hold through splitting. */
export const MAX_HANDS_PER_SEAT = 4

export type HandOutcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust' | 'surrender' | 'even-money'

export interface HandSettlement {
  outcome: HandOutcome
  /** Change to the bankroll relative to the amount wagered on the hand. */
  net: number
}
