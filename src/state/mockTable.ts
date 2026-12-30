import type { Card, Rank, Suit } from '../types/cards.ts'
import type { HandView, SeatView, TableView } from '../types/display.ts'
import { handLabel, upCardLabel } from './handLabel.ts'

/**
 * Fixed table used until the game is wired up (Unit 07). Covers a hidden hole
 * card, empty seats, blackjack, a split with one hand finished, a pair and a bust.
 */

let nextId = 0
const c = (rank: Rank, suit: Suit): Card => ({ id: `mock-${nextId++}`, rank, suit })

const handView = (cards: Card[], bet: number, fromSplit = false): HandView => ({
  cards,
  bet,
  totalLabel: handLabel(cards, { fromSplit }),
})

const dealerUpCard = c('6', 'hearts')

const seats: SeatView[] = [
  { seatNumber: 1, occupant: 'bot', hands: [handView([c('10', 'clubs'), c('7', 'diamonds')], 10)], activeHandIndex: null },
  { seatNumber: 2, occupant: 'empty', hands: [], activeHandIndex: null },
  { seatNumber: 3, occupant: 'bot', hands: [handView([c('A', 'spades'), c('K', 'hearts')], 25)], activeHandIndex: null },
  {
    seatNumber: 4,
    occupant: 'user',
    hands: [
      handView([c('8', 'spades'), c('3', 'diamonds'), c('J', 'clubs')], 50, true),
      handView([c('8', 'hearts'), c('5', 'clubs')], 50, true),
    ],
    activeHandIndex: 1,
  },
  { seatNumber: 5, occupant: 'bot', hands: [handView([c('9', 'diamonds'), c('9', 'clubs')], 10)], activeHandIndex: null },
  { seatNumber: 6, occupant: 'empty', hands: [], activeHandIndex: null },
  {
    seatNumber: 7,
    occupant: 'bot',
    hands: [handView([c('Q', 'spades'), c('6', 'diamonds'), c('9', 'hearts')], 10)],
    activeHandIndex: null,
  },
]

const cardsOnTable = 2 + seats.reduce((n, s) => n + s.hands.reduce((m, h) => m + h.cards.length, 0), 0)
const discardCount = 120

export const mockTable: TableView = {
  dealer: {
    cards: [dealerUpCard, c('Q', 'clubs')],
    holeCardHidden: true,
    totalLabel: upCardLabel(dealerUpCard),
  },
  seats,
  shoe: { cardsRemaining: 312 - discardCount - cardsOnTable, totalCards: 312 },
  discardCount,
  bankroll: 1000,
}
