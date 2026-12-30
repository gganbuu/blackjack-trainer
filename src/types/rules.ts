export type DeckCount = 4 | 6 | 8

export interface TableRules {
  decks: DeckCount
  /** H17 when true, S17 when false. */
  dealerHitsSoft17: boolean
  doubleAfterSplit: boolean
  lateSurrender: boolean
  /** Fraction of the shoe dealt before the cut card, 0.5–0.9. */
  penetration: number
}

export const DEFAULT_RULES: Readonly<TableRules> = {
  decks: 6,
  dealerHitsSoft17: true,
  doubleAfterSplit: true,
  lateSurrender: false,
  penetration: 0.75,
}

export const DECK_COUNTS: readonly DeckCount[] = [4, 6, 8]
export const MIN_PENETRATION = 0.5
export const MAX_PENETRATION = 0.9
