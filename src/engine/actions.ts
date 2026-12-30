import type { PlayerAction, PlayerHand } from '../types/game.ts'
import { MAX_HANDS_PER_SEAT } from '../types/game.ts'
import type { TableRules } from '../types/rules.ts'
import { handTotal, isPair } from './hand.ts'

export interface ActionContext {
  /** Hands the seat currently holds (1 before any split). */
  handCount: number
  rules: Pick<TableRules, 'doubleAfterSplit' | 'lateSurrender'>
}

/**
 * A hand is finished when it is no longer being played, has 21 or more,
 * or is a split-aces hand that has received its one card.
 */
export function isHandFinished(hand: PlayerHand): boolean {
  if (hand.status !== 'playing') return true
  if (handTotal(hand.cards).total >= 21) return true
  return hand.splitAces && hand.cards.length >= 2
}

/** Actions the hand may take now, in the order hit, stand, double, split, surrender. */
export function legalActions(hand: PlayerHand, { handCount, rules }: ActionContext): PlayerAction[] {
  if (isHandFinished(hand)) return []

  const actions: PlayerAction[] = ['hit', 'stand']
  const twoCards = hand.cards.length === 2

  if (twoCards && (!hand.fromSplit || rules.doubleAfterSplit)) actions.push('double')
  if (twoCards && isPair(hand.cards) && handCount < MAX_HANDS_PER_SEAT) actions.push('split')
  if (twoCards && rules.lateSurrender && !hand.fromSplit && handCount === 1) actions.push('surrender')

  return actions
}

export function isActionLegal(action: PlayerAction, hand: PlayerHand, context: ActionContext): boolean {
  return legalActions(hand, context).includes(action)
}
