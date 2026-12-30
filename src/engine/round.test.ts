import { describe, expect, it } from 'vitest'
import type { Rank } from '../types/cards.ts'
import type { GameAction, GameState, PlayerAction, SeatBet, SeatNumber } from '../types/game.ts'
import { DEFAULT_RULES, type TableRules } from '../types/rules.ts'
import { activeHand, applyAction, availableActions, createGame, pendingInsuranceSeats, RoundError } from './round.ts'
import { cardsRemaining } from './shoe.ts'
import { stackedShoe } from './testCards.ts'

const rules = (overrides: Partial<TableRules> = {}): TableRules => ({ ...DEFAULT_RULES, ...overrides })

/** A game whose shoe deals `ranks` in order. One seat: player 1st, dealer up, player 2nd, dealer hole, then draws. */
const stacked = (ranks: Rank[], opts: { bankroll?: number; rules?: Partial<TableRules> } = {}) =>
  createGame({ rules: rules(opts.rules), bankroll: opts.bankroll ?? 1000, seed: 1, shoe: stackedShoe(...ranks) })

const user = (bet = 10, seatNumber: SeatNumber = 4): SeatBet => ({ seatNumber, occupant: 'user', bet })
const bot = (seatNumber: SeatNumber, bet = 10): SeatBet => ({ seatNumber, occupant: 'bot', bet })

const run = (state: GameState, ...actions: GameAction[]) => actions.reduce(applyAction, state)
const deal = (...bets: SeatBet[]): GameAction => ({ type: 'deal', bets })
const act = (action: PlayerAction): GameAction => ({ type: 'act', action })
const insure = (seatNumber: SeatNumber, take: boolean): GameAction => ({ type: 'insurance', seatNumber, take })

const seat = (state: GameState, n: SeatNumber = 4) => state.seats.find((s) => s.seatNumber === n)!
const ranksOf = (cards: readonly { rank: Rank }[]) => cards.map((c) => c.rank)

describe('createGame', () => {
  it('starts in betting with a seeded shoe; same seed gives the same shoe', () => {
    const a = createGame({ rules: rules(), bankroll: 500, seed: 42 })
    const b = createGame({ rules: rules(), bankroll: 500, seed: 42 })
    const c = createGame({ rules: rules(), bankroll: 500, seed: 43 })
    expect(a.phase).toBe('betting')
    expect(cardsRemaining(a.shoe)).toBe(6 * 52)
    expect(a.shoe.cards).toEqual(b.shoe.cards)
    expect(a.seed).toBe(b.seed)
    expect(a.shoe.cards).not.toEqual(c.shoe.cards)
  })
})

describe('deal', () => {
  it('deals in seat order then dealer, twice, and takes the bet', () => {
    // seats 2 and 6: s2, s6, D-up, s2, s6, D-hole
    const s = run(stacked(['2', '3', '9', '4', '5', '7']), deal(bot(6), user(25, 2)))
    expect(s.seats.map((x) => x.seatNumber)).toEqual([2, 6])
    expect(ranksOf(seat(s, 2).hands[0]!.cards)).toEqual(['2', '4'])
    expect(ranksOf(seat(s, 6).hands[0]!.cards)).toEqual(['3', '5'])
    expect(ranksOf(s.dealer.cards)).toEqual(['9', '7'])
    expect(s.dealer.holeCardRevealed).toBe(false)
    expect(s.bankroll).toBe(975)
    expect(s.phase).toBe('playerTurns')
    expect(s.active).toEqual({ seatNumber: 2, handIndex: 0 })
    expect(s.roundNumber).toBe(1)
  })

  it('rejects bad bets', () => {
    const g = stacked(['2', '3', '4', '5'], { bankroll: 100 })
    expect(() => applyAction(g, deal())).toThrow(RoundError)
    expect(() => applyAction(g, deal(user(10), bot(4)))).toThrow(RoundError)
    expect(() => applyAction(g, deal(user(0)))).toThrow(RoundError)
    expect(() => applyAction(g, deal(user(-5)))).toThrow(RoundError)
    expect(() => applyAction(g, deal(user(150)))).toThrow(RoundError)
    expect(() => applyAction(g, deal(user(10, 1), user(10, 2)))).toThrow(RoundError)
  })

  it('cannot deal twice or act before dealing', () => {
    const g = stacked(['10', '9', '7', '8'])
    expect(() => applyAction(g, act('hit'))).toThrow(RoundError)
    expect(() => run(g, deal(user()), deal(user()))).toThrow(RoundError)
  })
})

describe('simple hands', () => {
  it('stand: dealer draws to 17 and the user wins', () => {
    // P 10,9 = 19; D 10 up, 6 hole, draws 2 → 18
    const s = run(stacked(['10', '10', '9', '6', '2']), deal(user()), act('stand'))
    expect(s.phase).toBe('roundOver')
    expect(s.dealer.holeCardRevealed).toBe(true)
    expect(ranksOf(s.dealer.cards)).toEqual(['10', '6', '2'])
    expect(seat(s).settlements).toEqual([{ outcome: 'win', net: 10 }])
    expect(s.bankroll).toBe(1010)
  })

  it('hit to bust ends the hand; dealer does not draw when every hand is bust', () => {
    // P 10,6; D 9,5; hit K → bust; dealer would draw but no live hand
    const s = run(stacked(['10', '9', '6', '5', 'K', '8']), deal(user()), act('hit'))
    expect(seat(s).hands[0]!.status).toBe('bust')
    expect(ranksOf(s.dealer.cards)).toEqual(['9', '5'])
    expect(s.bankroll).toBe(990)
  })

  it('hitting to 21 finishes the hand automatically', () => {
    const s = run(stacked(['10', '9', '6', '8', '5']), deal(user()), act('hit'))
    expect(seat(s).hands[0]!.status).toBe('stood')
    expect(s.phase).toBe('roundOver')
    expect(s.bankroll).toBe(1010) // 21 v 17
  })

  it('double: doubles the bet, draws one card, finishes', () => {
    // P 6,5 = 11; D 10,7; double → K = 21
    const s = run(stacked(['6', '10', '5', '7', 'K']), deal(user(20)), act('double'))
    const h = seat(s).hands[0]!
    expect(h.status).toBe('doubled')
    expect(h.bet).toBe(40)
    expect(ranksOf(h.cards)).toEqual(['6', '5', 'K'])
    expect(s.bankroll).toBe(1040)
  })

  it('double to a bust loses the doubled bet', () => {
    const s = run(stacked(['10', '10', '5', '7', 'Q']), deal(user(20)), act('double'))
    expect(seat(s).hands[0]!.status).toBe('bust')
    expect(s.bankroll).toBe(960)
  })

  it('surrender returns half the bet when enabled', () => {
    const g = stacked(['10', '10', '6', '8'], { rules: { lateSurrender: true } })
    const s = run(g, deal(user(20)), act('surrender'))
    expect(seat(s).settlements[0]).toEqual({ outcome: 'surrender', net: -10 })
    expect(s.bankroll).toBe(990)
  })

  it('rejects illegal actions', () => {
    const s = run(stacked(['10', '10', '6', '8', '2']), deal(user()))
    expect(() => applyAction(s, act('surrender'))).toThrow(RoundError) // surrender off
    expect(() => applyAction(s, act('split'))).toThrow(RoundError) // not a pair
    expect(() => applyAction(s, deal(user()))).toThrow(RoundError)
    expect(() => applyAction(s, { type: 'newRound' })).toThrow(RoundError)
  })
})

describe('blackjacks and the peek', () => {
  it('player blackjack pays 3:2 and the dealer does not draw', () => {
    const s = run(stacked(['A', '9', 'K', '5', '7']), deal(user(10)))
    expect(s.phase).toBe('roundOver')
    expect(ranksOf(s.dealer.cards)).toEqual(['9', '5'])
    expect(seat(s).settlements[0]).toEqual({ outcome: 'blackjack', net: 15 })
    expect(s.bankroll).toBe(1015)
  })

  it('ten up with dealer blackjack ends the round at once', () => {
    const s = run(stacked(['10', 'K', '9', 'A']), deal(user()))
    expect(s.phase).toBe('roundOver')
    expect(s.dealer.holeCardRevealed).toBe(true)
    expect(seat(s).settlements[0]).toEqual({ outcome: 'lose', net: -10 })
    expect(s.bankroll).toBe(990)
  })

  it('ten up without blackjack plays on', () => {
    const s = run(stacked(['10', 'K', '9', '7']), deal(user()))
    expect(s.phase).toBe('playerTurns')
  })
})

describe('insurance and even money', () => {
  it('ace up asks every seat before the peek', () => {
    const s = run(stacked(['10', '9', 'A', '8', '7', 'K']), deal(user(10, 2), bot(5)))
    expect(s.phase).toBe('insurance')
    expect(pendingInsuranceSeats(s)).toEqual([2, 5])
    expect(availableActions(s)).toEqual([])
    expect(() => applyAction(s, act('stand'))).toThrow(RoundError)
    const after = run(s, insure(2, false))
    expect(pendingInsuranceSeats(after)).toEqual([5])
    expect(() => applyAction(after, insure(2, true))).toThrow(RoundError)
    expect(() => applyAction(after, insure(3, true))).toThrow(RoundError)
  })

  it('insurance taken pays 2:1 when the dealer has blackjack', () => {
    // P 10,9; D A up, K hole
    const s = run(stacked(['10', 'A', '9', 'K']), deal(user(20)), insure(4, true))
    expect(s.phase).toBe('roundOver')
    expect(seat(s).insurance).toBe(10)
    expect(seat(s).insuranceNet).toBe(20)
    expect(s.bankroll).toBe(1000) // -20 hand, +20 insurance
  })

  it('insurance is lost when the dealer has no blackjack, and play continues', () => {
    const i = run(stacked(['10', 'A', '9', '6', '2']), deal(user(20)), insure(4, true))
    expect(i.phase).toBe('playerTurns')
    expect(i.bankroll).toBe(970) // bet 20 + insurance 10 on the table
    const s = run(i, act('stand')) // D A,6 soft 17 → H17 hits 2 → 19
    expect(ranksOf(s.dealer.cards)).toEqual(['A', '6', '2'])
    expect(seat(s).insuranceNet).toBe(-10)
    expect(s.bankroll).toBe(990) // 19 v 19 push returns the bet; insurance lost
  })

  it('S17 stands on soft 17', () => {
    const s = run(stacked(['10', 'A', '10', '6', '2'], { rules: { dealerHitsSoft17: false } }), deal(user()), insure(4, false), act('stand'))
    expect(ranksOf(s.dealer.cards)).toEqual(['A', '6'])
    expect(s.bankroll).toBe(1010)
  })

  it('even money pays 1:1 even against a dealer blackjack', () => {
    const s = run(stacked(['A', 'A', 'K', 'Q']), deal(user(20)), insure(4, true))
    expect(seat(s).evenMoney).toBe(true)
    expect(seat(s).settlements[0]).toEqual({ outcome: 'even-money', net: 20 })
    expect(s.bankroll).toBe(1020)
  })

  it('a declined blackjack pushes against a dealer blackjack', () => {
    const s = run(stacked(['A', 'A', 'K', 'Q']), deal(user(20)), insure(4, false))
    expect(seat(s).settlements[0]).toEqual({ outcome: 'push', net: 0 })
    expect(s.bankroll).toBe(1000)
  })
})

describe('splits', () => {
  it('splits a pair into two hands, each with its own bet, played in order', () => {
    // P 8,8; D 10,7; split: hand1 gets 3 (11), double → K (21); hand2 gets 10 (18), stand
    let s = run(stacked(['8', '10', '8', '7', '3', 'K', '10']), deal(user(10)), act('split'))
    expect(seat(s).hands).toHaveLength(2)
    expect(s.bankroll).toBe(980)
    expect(ranksOf(seat(s).hands[0]!.cards)).toEqual(['8', '3'])
    expect(ranksOf(seat(s).hands[1]!.cards)).toEqual(['8'])
    expect(availableActions(s)).toContain('double') // DAS
    s = run(s, act('double'))
    expect(s.active).toEqual({ seatNumber: 4, handIndex: 1 })
    expect(ranksOf(seat(s).hands[1]!.cards)).toEqual(['8', '10']) // second card dealt on activation
    s = run(s, act('stand'))
    expect(s.phase).toBe('roundOver')
    expect(seat(s).settlements.map((x) => x.outcome)).toEqual(['win', 'win'])
    expect(s.bankroll).toBe(1000 + 20 + 10)
  })

  it('no double after split without DAS', () => {
    const s = run(stacked(['8', '10', '8', '7', '3', 'K'], { rules: { doubleAfterSplit: false } }), deal(user()), act('split'))
    expect(availableActions(s)).not.toContain('double')
  })

  it('split aces get one card each and finish', () => {
    const s = run(stacked(['A', '10', 'A', '7', '9', 'K']), deal(user()), act('split'))
    expect(s.phase).toBe('roundOver')
    expect(seat(s).hands.map((h) => ranksOf(h.cards))).toEqual([['A', '9'], ['A', 'K']])
    expect(seat(s).settlements.map((x) => x.outcome)).toEqual(['win', 'win']) // 20 and 21 (not blackjack) v 17
    expect(s.bankroll).toBe(1020)
  })

  it('resplits up to four hands and no further', () => {
    let s = run(stacked(['8', '10', '8', '7', '8', '8', '8', '2', '2', '2', '2']), deal(user()), act('split'))
    expect(seat(s).hands).toHaveLength(2)
    s = run(s, act('split'))
    expect(seat(s).hands).toHaveLength(3)
    s = run(s, act('split'))
    expect(seat(s).hands).toHaveLength(4)
    expect(ranksOf(activeHand(s)!.hand.cards)).toEqual(['8', '8'])
    expect(availableActions(s)).not.toContain('split')
    expect(s.bankroll).toBe(960)
  })

  it('double and split are unavailable when the user cannot afford them', () => {
    const s = run(stacked(['8', '10', '8', '7'], { bankroll: 15 }), deal(user(10)))
    expect(s.bankroll).toBe(5)
    expect(availableActions(s)).toEqual(['hit', 'stand'])
    expect(() => applyAction(s, act('split'))).toThrow(RoundError)
  })
})

describe('bots', () => {
  it('play in seat order around the user, and their money is not tracked', () => {
    // seats 1 (bot), 4 (user), 7 (bot): s1 s4 s7 D, s1 s4 s7 D
    let s = run(stacked(['10', '10', '10', '9', '6', '8', '5', '8', 'K']), deal(bot(1), user(10), bot(7)))
    expect(s.active?.seatNumber).toBe(1)
    s = run(s, act('hit')) // bot 1: 16 + K → bust
    expect(seat(s, 1).hands[0]!.status).toBe('bust')
    expect(s.active?.seatNumber).toBe(4)
    s = run(s, act('stand'), act('stand'))
    expect(s.phase).toBe('roundOver')
    expect(s.bankroll).toBe(1010) // 18 v 17; bots don't change it
    expect(seat(s, 7).settlements[0]!.outcome).toBe('lose') // 15 v 17
  })

  it('a bots-only round leaves the bankroll alone', () => {
    const s = run(stacked(['10', '9', '9', '8']), deal(bot(3, 500)), act('stand'))
    expect(s.bankroll).toBe(1000)
  })
})

describe('shoes and reshuffling', () => {
  it('newRound clears the table and keeps the shoe before the cut card', () => {
    const g = createGame({ rules: rules(), bankroll: 1000, seed: 7 })
    let s = run(g, deal(user()))
    while (s.phase === 'playerTurns') s = applyAction(s, act('stand'))
    while (s.phase === 'insurance') s = applyAction(s, insure(4, false))
    while (s.phase === 'playerTurns') s = applyAction(s, act('stand'))
    const position = s.shoe.position
    s = run(s, { type: 'newRound' })
    expect(s.phase).toBe('betting')
    expect(s.seats).toEqual([])
    expect(s.dealer.cards).toEqual([])
    expect(s.shoe.position).toBe(position)
    expect(s.shoeNumber).toBe(1)
  })

  it('newRound shuffles a new shoe once the cut card is reached, deterministically', () => {
    const g = createGame({ rules: rules(), bankroll: 1000, seed: 7 })
    const atCut = { ...g, phase: 'roundOver' as const, shoe: { ...g.shoe, position: g.shoe.cutCardIndex } }
    const a = applyAction(atCut, { type: 'newRound' })
    const b = applyAction(atCut, { type: 'newRound' })
    expect(a.shoeNumber).toBe(2)
    expect(a.shoe.position).toBe(0)
    expect(cardsRemaining(a.shoe)).toBe(312)
    expect(a.shoe.cards).toEqual(b.shoe.cards)
    expect(a.seed).not.toBe(g.seed)
  })

  it('running out mid-round reshuffles the discards, keeping table cards out', () => {
    // Round 1 uses 4 cards (P 10,9 v D 10,8). Round 2 empties the shoe: P 10,2 +3 = 15, D 10,2 = 12.
    const g = stacked(['10', '10', '9', '8', '10', '10', '2', '2', '3'])
    let s = run(g, deal(user()), act('stand'), { type: 'newRound' })
    expect(s.shoeNumber).toBe(1)
    s = run(s, deal(user()), act('hit'))
    expect(cardsRemaining(s.shoe)).toBe(0)
    s = run(s, act('stand')) // dealer needs a card: round 1's four discards are reshuffled
    expect(s.reshuffledThisRound).toBe(true)
    expect(s.shoeNumber).toBe(2)
    expect(s.shoe.cards).toHaveLength(4)
    // The cards on the table at the reshuffle (player's three, dealer's first two) stay out of the new shoe.
    const onTable = new Set([...seat(s).hands[0]!.cards, ...s.dealer.cards.slice(0, 2)].map((c) => c.id))
    expect(s.shoe.cards.some((c) => onTable.has(c.id))).toBe(false)
    expect(s.phase).toBe('roundOver')
    expect(run(s, { type: 'newRound' }).reshuffledThisRound).toBe(false)
  })

  it('never mutates its input', () => {
    const g = stacked(['8', '10', '8', '7', '3', 'K', '10'])
    const dealt = applyAction(g, deal(user()))
    const snapshot = structuredClone(dealt)
    run(dealt, act('split'), act('double'), act('stand'))
    expect(dealt).toEqual(snapshot)
  })
})
