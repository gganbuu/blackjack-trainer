import type { Card } from '../types/cards.ts'
import type {
  ActiveHand,
  GameAction,
  GameState,
  PlayerAction,
  PlayerHand,
  RoundSeat,
  SeatBet,
  SeatNumber,
} from '../types/game.ts'
import type { TableRules } from '../types/rules.ts'
import { legalActions } from './actions.ts'
import { cardValue } from './cards.ts'
import { dealerPeeks, dealerShouldHit, insuranceOffered } from './dealer.ts'
import { handTotal, isBlackjack } from './hand.ts'
import { createSeededRng, type Rng } from './rng.ts'
import { maxInsurance, settleEvenMoney, settleHand, settleInsurance } from './settlement.ts'
import { cardsRemaining, createShoe, drawCard, isCutCardReached, shuffle, type Shoe } from './shoe.ts'

/** Thrown when an action is not allowed in the current state. */
export class RoundError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RoundError'
  }
}

export interface CreateGameOptions {
  rules: TableRules
  bankroll: number
  seed: number
  /** Start from a specific shoe (tests); otherwise one is shuffled from the seed. */
  shoe?: Shoe
}

const nextSeed = (rng: Rng) => Math.floor(rng() * 2 ** 32)

export function createGame({ rules, bankroll, seed, shoe }: CreateGameOptions): GameState {
  let startSeed = seed
  let startShoe = shoe
  if (!startShoe) {
    const rng = createSeededRng(seed)
    startShoe = createShoe(rules.decks, rules.penetration, rng)
    startSeed = nextSeed(rng)
  }
  return {
    rules,
    phase: 'betting',
    shoe: startShoe,
    seed: startSeed,
    bankroll,
    dealer: { cards: [], holeCardRevealed: false },
    seats: [],
    active: null,
    roundNumber: 0,
    shoeNumber: 1,
    reshuffledThisRound: false,
  }
}

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------

export function activeHand(state: GameState): { seat: RoundSeat; hand: PlayerHand } | null {
  if (!state.active) return null
  const { seatNumber, handIndex } = state.active
  const seat = state.seats.find((s) => s.seatNumber === seatNumber)
  const hand = seat?.hands[handIndex]
  return seat && hand ? { seat, hand } : null
}

/** Legal actions for the active hand; double and split need the user to afford another bet. */
export function availableActions(state: GameState): PlayerAction[] {
  if (state.phase !== 'playerTurns') return []
  const current = activeHand(state)
  if (!current) return []
  const { seat, hand } = current
  const actions = legalActions(hand, { handCount: seat.hands.length, rules: state.rules })
  if (seat.occupant !== 'user' || state.bankroll >= hand.bet) return actions
  return actions.filter((a) => a !== 'double' && a !== 'split')
}

/** Seats still to answer the insurance offer. */
export function pendingInsuranceSeats(state: GameState): SeatNumber[] {
  if (state.phase !== 'insurance') return []
  return state.seats.filter((s) => s.insurance === null).map((s) => s.seatNumber)
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

/** Returns the next state. Never mutates `state`; throws RoundError on an illegal action. */
export function applyAction(state: GameState, action: GameAction): GameState {
  const draft = cloneState(state)
  switch (action.type) {
    case 'deal':
      deal(draft, action.bets)
      break
    case 'insurance':
      decideInsurance(draft, action.seatNumber, action.take)
      break
    case 'act':
      act(draft, action.action, state)
      break
    case 'newRound':
      newRound(draft)
      break
  }
  return draft
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    dealer: { ...state.dealer, cards: [...state.dealer.cards] },
    seats: state.seats.map((seat) => ({
      ...seat,
      hands: seat.hands.map((hand) => ({ ...hand, cards: [...hand.cards] })),
      settlements: [...seat.settlements],
    })),
    active: state.active ? { ...state.active } : null,
  }
}

// --- Drawing ---------------------------------------------------------------

function draw(st: GameState): Card {
  if (cardsRemaining(st.shoe) === 0) reshuffleDiscards(st)
  const { card, shoe } = drawCard(st.shoe)
  st.shoe = shoe
  return card
}

/** The shoe ran out mid-round: shuffle every card not on the table into a new shoe. */
function reshuffleDiscards(st: GameState) {
  const onTable = new Set([
    ...st.dealer.cards.map((c) => c.id),
    ...st.seats.flatMap((s) => s.hands.flatMap((h) => h.cards.map((c) => c.id))),
  ])
  const pool = st.shoe.cards.filter((c) => !onTable.has(c.id))
  if (pool.length === 0) throw new RoundError('No cards left to reshuffle')
  const rng = createSeededRng(st.seed)
  const cards = shuffle(pool, rng)
  st.seed = nextSeed(rng)
  st.shoe = { cards, position: 0, cutCardIndex: Math.round(cards.length * st.rules.penetration) }
  st.shoeNumber += 1
  st.reshuffledThisRound = true
}

// --- Deal ------------------------------------------------------------------

function validateBets(st: GameState, bets: readonly SeatBet[]) {
  if (bets.length === 0) throw new RoundError('At least one seat must bet')
  const seatNumbers = new Set(bets.map((b) => b.seatNumber))
  if (seatNumbers.size !== bets.length) throw new RoundError('Each seat can bet only once')
  if (bets.some((b) => !(b.bet > 0))) throw new RoundError('Bets must be positive')
  const userBets = bets.filter((b) => b.occupant === 'user')
  if (userBets.length > 1) throw new RoundError('The user can play only one seat')
  const userBet = userBets[0]?.bet ?? 0
  if (userBet > st.bankroll) throw new RoundError('Bet exceeds bankroll')
}

const newHand = (bet: number): PlayerHand => ({
  cards: [],
  bet,
  status: 'playing',
  fromSplit: false,
  splitAces: false,
})

function deal(st: GameState, bets: readonly SeatBet[]) {
  if (st.phase !== 'betting') throw new RoundError('Bets can only be placed before the deal')
  validateBets(st, bets)

  st.seats = [...bets]
    .sort((a, b) => a.seatNumber - b.seatNumber)
    .map((b) => ({
      seatNumber: b.seatNumber,
      occupant: b.occupant,
      hands: [newHand(b.bet)],
      insurance: null,
      evenMoney: false,
      settlements: [],
      insuranceNet: 0,
    }))
  for (const seat of st.seats) if (seat.occupant === 'user') st.bankroll -= seat.hands[0]!.bet

  st.dealer = { cards: [], holeCardRevealed: false }
  st.active = null
  st.reshuffledThisRound = false
  st.roundNumber += 1

  // One card each in seat order, dealer up card; again, dealer hole card.
  for (let pass = 0; pass < 2; pass++) {
    for (const seat of st.seats) {
      const hand = seat.hands[0]!
      hand.cards = [...hand.cards, draw(st)]
    }
    st.dealer.cards.push(draw(st))
  }

  for (const seat of st.seats) {
    const hand = seat.hands[0]!
    if (isBlackjack(hand.cards)) hand.status = 'blackjack'
  }

  if (insuranceOffered(upCard(st))) {
    st.phase = 'insurance'
  } else {
    peekAndContinue(st)
  }
}

const upCard = (st: GameState): Card => st.dealer.cards[0]!

// --- Insurance and peek ----------------------------------------------------

function decideInsurance(st: GameState, seatNumber: SeatNumber, take: boolean) {
  if (st.phase !== 'insurance') throw new RoundError('Insurance is not being offered')
  const seat = st.seats.find((s) => s.seatNumber === seatNumber)
  if (!seat) throw new RoundError(`Seat ${seatNumber} is not in this round`)
  if (seat.insurance !== null) throw new RoundError(`Seat ${seatNumber} has already decided`)

  const hand = seat.hands[0]!
  if (take && hand.status === 'blackjack') {
    seat.evenMoney = true
    seat.insurance = 0
  } else {
    seat.insurance = take ? maxInsurance(hand.bet) : 0
    if (seat.occupant === 'user') st.bankroll -= seat.insurance
  }

  if (st.seats.every((s) => s.insurance !== null)) peekAndContinue(st)
}

function peekAndContinue(st: GameState) {
  if (dealerPeeks(upCard(st)) && isBlackjack(st.dealer.cards)) {
    settleRound(st)
    return
  }
  st.phase = 'playerTurns'
  activateNext(st, null)
}

// --- Player turns ----------------------------------------------------------

/** Marks a hand finished when it busts, reaches 21, or is a split ace with its card. */
function finishIfDone(hand: PlayerHand) {
  if (hand.status !== 'playing') return
  const { total } = handTotal(hand.cards)
  if (total > 21) hand.status = 'bust'
  else if (total === 21 || (hand.splitAces && hand.cards.length >= 2)) hand.status = 'stood'
}

/**
 * Moves to the next hand still being played after `from` (or the first one),
 * dealing a split hand its second card when it becomes active. With none left,
 * the dealer plays.
 */
function activateNext(st: GameState, from: ActiveHand | null) {
  let started = from === null
  for (const seat of st.seats) {
    for (let i = 0; i < seat.hands.length; i++) {
      if (!started) {
        if (seat.seatNumber === from!.seatNumber && i === from!.handIndex) started = true
        continue
      }
      const hand = seat.hands[i]!
      if (hand.status !== 'playing') continue
      if (hand.cards.length === 1) hand.cards = [...hand.cards, draw(st)]
      finishIfDone(hand)
      if (hand.status === 'playing') {
        st.active = { seatNumber: seat.seatNumber, handIndex: i }
        return
      }
    }
  }
  st.active = null
  dealerTurn(st)
}

function act(st: GameState, action: PlayerAction, before: GameState) {
  if (st.phase !== 'playerTurns' || !st.active) throw new RoundError('No hand is being played')
  if (!availableActions(before).includes(action)) throw new RoundError(`"${action}" is not allowed now`)

  const position = st.active
  const seat = st.seats.find((s) => s.seatNumber === position.seatNumber)!
  const hand = seat.hands[position.handIndex]!
  const isUser = seat.occupant === 'user'

  switch (action) {
    case 'hit':
      hand.cards = [...hand.cards, draw(st)]
      finishIfDone(hand)
      break
    case 'stand':
      hand.status = 'stood'
      break
    case 'double':
      if (isUser) st.bankroll -= hand.bet
      hand.bet *= 2
      hand.cards = [...hand.cards, draw(st)]
      hand.status = handTotal(hand.cards).total > 21 ? 'bust' : 'doubled'
      break
    case 'split': {
      if (isUser) st.bankroll -= hand.bet
      const [first, second] = hand.cards
      const aces = cardValue(first!.rank) === 1
      const split = (card: Card): PlayerHand => ({
        cards: [card],
        bet: hand.bet,
        status: 'playing',
        fromSplit: true,
        splitAces: aces,
      })
      seat.hands.splice(position.handIndex, 1, split(first!), split(second!))
      // The first split hand gets its second card now; the other when it becomes active.
      const current = seat.hands[position.handIndex]!
      current.cards = [...current.cards, draw(st)]
      finishIfDone(current)
      break
    }
    case 'surrender':
      hand.status = 'surrendered'
      break
  }

  const current = seat.hands[position.handIndex]!
  if (current.status !== 'playing') activateNext(st, position)
}

// --- Dealer and settlement -------------------------------------------------

function dealerTurn(st: GameState) {
  st.dealer.holeCardRevealed = true
  const liveHand = st.seats.some(
    (s) => !s.evenMoney && s.hands.some((h) => h.status === 'stood' || h.status === 'doubled'),
  )
  if (liveHand) {
    while (dealerShouldHit(st.dealer.cards, st.rules)) st.dealer.cards.push(draw(st))
  }
  settleRound(st)
}

function settleRound(st: GameState) {
  st.dealer.holeCardRevealed = true
  for (const seat of st.seats) {
    seat.settlements = seat.hands.map((h) =>
      seat.evenMoney ? settleEvenMoney(h) : settleHand(h, st.dealer.cards),
    )
    const stake = seat.insurance ?? 0
    seat.insuranceNet = settleInsurance(stake, st.dealer.cards)
    if (seat.occupant === 'user') {
      const handsReturn = seat.hands.reduce((sum, h, i) => sum + h.bet + seat.settlements[i]!.net, 0)
      st.bankroll += handsReturn + stake + seat.insuranceNet
    }
  }
  st.active = null
  st.phase = 'roundOver'
}

// --- Next round ------------------------------------------------------------

function newRound(st: GameState) {
  if (st.phase !== 'roundOver') throw new RoundError('The current round is not over')
  if (isCutCardReached(st.shoe)) {
    const rng = createSeededRng(st.seed)
    st.shoe = createShoe(st.rules.decks, st.rules.penetration, rng)
    st.seed = nextSeed(rng)
    st.shoeNumber += 1
  }
  st.phase = 'betting'
  st.seats = []
  st.dealer = { cards: [], holeCardRevealed: false }
  st.active = null
  st.reshuffledThisRound = false
}
