import type { Card } from './cards.ts'
import type { SeatNumber } from './game.ts'

export type { SeatNumber }

/** Card face style, chosen in settings (Unit 08). */
export type CardStyle = 'classic' | 'minimal'

export const DEFAULT_CARD_STYLE: CardStyle = 'classic'

/** The user always sits in the center seat. */
export const USER_SEAT: SeatNumber = 4

export interface HandView {
  cards: readonly Card[]
  bet: number
  /** e.g. "17", "Soft 17", "Blackjack", "Bust 25". */
  totalLabel: string
}

export interface SeatView {
  seatNumber: SeatNumber
  occupant: 'user' | 'bot' | 'empty'
  hands: readonly HandView[]
  /** Index into `hands` of the hand being played, or null. */
  activeHandIndex: number | null
}

export interface DealerView {
  cards: readonly Card[]
  /** When true, the second card is shown face down. */
  holeCardHidden: boolean
  totalLabel: string | null
}

/** Read-only view model the table renders. */
export interface TableView {
  dealer: DealerView
  seats: readonly SeatView[]
  shoe: { cardsRemaining: number; totalCards: number }
  discardCount: number
  bankroll: number
}
