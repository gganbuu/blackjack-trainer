import type { Rank } from '../../types/cards.ts'

/** A pip position as fractions of the pip area, and whether it is drawn upside down. */
export interface Pip {
  x: number
  y: number
  inverted: boolean
}

const L = 0.22
const C = 0.5
const R = 0.78
const TOP = 0.08
const BOTTOM = 0.92
const UPPER_THIRD = 0.36
const LOWER_THIRD = 0.64

const pip = (x: number, y: number): Pip => ({ x, y, inverted: y > 0.5 })

/** Traditional pip arrangements for the number cards. Face cards have none. */
export const PIP_LAYOUTS: Partial<Record<Rank, readonly Pip[]>> = {
  A: [pip(C, 0.5)],
  '2': [pip(C, TOP), pip(C, BOTTOM)],
  '3': [pip(C, TOP), pip(C, 0.5), pip(C, BOTTOM)],
  '4': [pip(L, TOP), pip(R, TOP), pip(L, BOTTOM), pip(R, BOTTOM)],
  '5': [pip(L, TOP), pip(R, TOP), pip(C, 0.5), pip(L, BOTTOM), pip(R, BOTTOM)],
  '6': [pip(L, TOP), pip(R, TOP), pip(L, 0.5), pip(R, 0.5), pip(L, BOTTOM), pip(R, BOTTOM)],
  '7': [pip(L, TOP), pip(R, TOP), pip(C, 0.29), pip(L, 0.5), pip(R, 0.5), pip(L, BOTTOM), pip(R, BOTTOM)],
  '8': [
    pip(L, TOP), pip(R, TOP), pip(C, 0.29), pip(L, 0.5),
    pip(R, 0.5), pip(C, 0.71), pip(L, BOTTOM), pip(R, BOTTOM),
  ],
  '9': [
    pip(L, TOP), pip(R, TOP), pip(L, UPPER_THIRD), pip(R, UPPER_THIRD), pip(C, 0.5),
    pip(L, LOWER_THIRD), pip(R, LOWER_THIRD), pip(L, BOTTOM), pip(R, BOTTOM),
  ],
  '10': [
    pip(L, TOP), pip(R, TOP), pip(C, 0.22), pip(L, UPPER_THIRD), pip(R, UPPER_THIRD),
    pip(L, LOWER_THIRD), pip(R, LOWER_THIRD), pip(C, 0.78), pip(L, BOTTOM), pip(R, BOTTOM),
  ],
}
