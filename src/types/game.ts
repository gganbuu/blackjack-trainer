import type { Card, Shoe } from './cards.ts'
import type { TableRules } from './rules.ts'

/** Seats are numbered 1 (first base, the player's far right) to 7 (third base). */
export type SeatNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7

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

export type GamePhase = 'betting' | 'insurance' | 'playerTurns' | 'roundOver'

export type SeatOccupant = 'user' | 'bot'

export interface SeatBet {
  seatNumber: SeatNumber
  occupant: SeatOccupant
  bet: number
}

export interface RoundSeat {
  seatNumber: SeatNumber
  occupant: SeatOccupant
  hands: PlayerHand[]
  /** Insurance stake: null until decided in the insurance phase, 0 when declined. */
  insurance: number | null
  /** A blackjack that took even money. */
  evenMoney: boolean
  /** One per hand once the round is settled; empty before. */
  settlements: HandSettlement[]
  insuranceNet: number
}

export interface ActiveHand {
  seatNumber: SeatNumber
  handIndex: number
}

export interface DealerState {
  cards: Card[]
  holeCardRevealed: boolean
}

export interface GameState {
  rules: TableRules
  phase: GamePhase
  shoe: Shoe
  /** Seed for the next shuffle; replaced after every shuffle so the reducer stays pure. */
  seed: number
  /** The user's money not currently on the table. */
  bankroll: number
  dealer: DealerState
  /** Seats in the current round, in seat order. */
  seats: RoundSeat[]
  active: ActiveHand | null
  roundNumber: number
  /** Increments on every shuffle (between rounds or mid-round); counting resets when it changes. */
  shoeNumber: number
  /** The shoe ran out during this round and the discards were reshuffled. */
  reshuffledThisRound: boolean
}

export type GameAction =
  | { type: 'deal'; bets: readonly SeatBet[] }
  | { type: 'insurance'; seatNumber: SeatNumber; take: boolean }
  | { type: 'act'; action: PlayerAction }
  | { type: 'newRound' }
