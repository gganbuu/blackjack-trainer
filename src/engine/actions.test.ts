import { describe, expect, it } from 'vitest'
import type { HandStatus } from '../types/game.ts'
import { isActionLegal, isHandFinished, legalActions, type ActionContext } from './actions.ts'
import { playerHand } from './testCards.ts'

const rules = (overrides: Partial<ActionContext['rules']> = {}): ActionContext['rules'] => ({
  doubleAfterSplit: true,
  lateSurrender: false,
  ...overrides,
})
const ctx = (handCount = 1, ruleOverrides: Partial<ActionContext['rules']> = {}): ActionContext => ({
  handCount,
  rules: rules(ruleOverrides),
})

describe('hit and stand', () => {
  it('are allowed while playing under 21', () => {
    expect(legalActions(playerHand(['10', '6']), ctx())).toEqual(expect.arrayContaining(['hit', 'stand']))
    expect(legalActions(playerHand(['5', '4', '3', '2']), ctx())).toEqual(['hit', 'stand'])
  })

  it('end once the hand reaches 21 or busts', () => {
    expect(legalActions(playerHand(['7', '7', '7']), ctx())).toEqual([])
    expect(legalActions(playerHand(['A', '5', '5']), ctx())).toEqual([]) // soft 21
    expect(legalActions(playerHand(['10', '6', 'K']), ctx())).toEqual([])
  })

  it.each<HandStatus>(['stood', 'doubled', 'surrendered', 'bust', 'blackjack'])(
    'are not allowed on a %s hand',
    (status) => {
      expect(legalActions(playerHand(['10', '6'], { status }), ctx())).toEqual([])
    },
  )

  it('a blackjack hand has no actions even if still marked playing', () => {
    expect(legalActions(playerHand(['A', 'K']), ctx())).toEqual([])
  })
})

describe('double', () => {
  it('is allowed on any first two cards', () => {
    for (const ranks of [['5', '6'], ['10', '6'], ['A', '7'], ['2', '3']] as const) {
      expect(isActionLegal('double', playerHand([...ranks]), ctx())).toBe(true)
    }
  })

  it('is not allowed on three or more cards', () => {
    expect(isActionLegal('double', playerHand(['2', '3', '4']), ctx())).toBe(false)
  })

  it('is allowed on a split hand only with DAS', () => {
    const split = playerHand(['8', '3'], { fromSplit: true })
    expect(isActionLegal('double', split, ctx(2, { doubleAfterSplit: true }))).toBe(true)
    expect(isActionLegal('double', split, ctx(2, { doubleAfterSplit: false }))).toBe(false)
  })
})

describe('split', () => {
  it('is allowed on pairs of the same value, including mixed ten-value cards', () => {
    expect(isActionLegal('split', playerHand(['8', '8']), ctx())).toBe(true)
    expect(isActionLegal('split', playerHand(['A', 'A']), ctx())).toBe(true)
    expect(isActionLegal('split', playerHand(['K', 'Q']), ctx())).toBe(true)
  })

  it('is not allowed on non-pairs or three cards', () => {
    expect(isActionLegal('split', playerHand(['8', '9']), ctx())).toBe(false)
    expect(isActionLegal('split', playerHand(['4', '4', '4']), ctx())).toBe(false)
  })

  it('allows resplitting up to 4 hands', () => {
    const resplit = playerHand(['8', '8'], { fromSplit: true })
    expect(isActionLegal('split', resplit, ctx(2))).toBe(true)
    expect(isActionLegal('split', resplit, ctx(3))).toBe(true)
    expect(isActionLegal('split', resplit, ctx(4))).toBe(false)
  })
})

describe('split aces', () => {
  const splitAce = (second: '9' | 'A' | 'K') =>
    playerHand(['A', second], { fromSplit: true, splitAces: true })

  it('take no actions once they have their one card', () => {
    expect(legalActions(splitAce('9'), ctx(2))).toEqual([])
    expect(isHandFinished(splitAce('9'))).toBe(true)
  })

  it('cannot be resplit when another ace arrives', () => {
    expect(isActionLegal('split', splitAce('A'), ctx(2))).toBe(false)
  })

  it('21 on a split ace is finished, not blackjack-eligible for actions', () => {
    expect(legalActions(splitAce('K'), ctx(2))).toEqual([])
  })

  it('a split ace still waiting for its card is not finished', () => {
    expect(isHandFinished(playerHand(['A'], { fromSplit: true, splitAces: true }))).toBe(false)
  })
})

describe('late surrender', () => {
  it('is allowed on the original two-card hand when enabled', () => {
    expect(legalActions(playerHand(['10', '6']), ctx(1, { lateSurrender: true }))).toEqual([
      'hit',
      'stand',
      'double',
      'surrender',
    ])
  })

  it('is not offered when disabled', () => {
    expect(isActionLegal('surrender', playerHand(['10', '6']), ctx(1, { lateSurrender: false }))).toBe(false)
  })

  it('is not allowed after a hit or a split', () => {
    const on = { lateSurrender: true }
    expect(isActionLegal('surrender', playerHand(['10', '3', '3']), ctx(1, on))).toBe(false)
    expect(isActionLegal('surrender', playerHand(['8', '8'], { fromSplit: true }), ctx(2, on))).toBe(false)
  })
})

describe('action order', () => {
  it('lists every legal action for a pair in fixed order', () => {
    expect(legalActions(playerHand(['8', '8']), ctx(1, { lateSurrender: true }))).toEqual([
      'hit',
      'stand',
      'double',
      'split',
      'surrender',
    ])
  })
})
