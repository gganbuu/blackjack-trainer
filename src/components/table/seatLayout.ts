import type { SeatNumber } from '../../types/display.ts'

export interface SeatPosition {
  seatNumber: SeatNumber
  /** Percent of the table box width (0–100). */
  x: number
  /** Percent of the table box height (0–100). */
  y: number
  /** Degrees; tilts each seat toward the dealer. */
  rotation: number
}

// Ellipse in the felt SVG's 1000 × 500 viewBox, just outside the printed arc.
const CENTER_X = 500
const CENTER_Y = 120
const RADIUS_X = 440
const RADIUS_Y = 320
const FIRST_ANGLE = 22 // seat 1, first base: the player's far right
const LAST_ANGLE = 158 // seat 7, third base: the player's far left
const TILT = 0.6

const SEAT_NUMBERS: readonly SeatNumber[] = [1, 2, 3, 4, 5, 6, 7]

/** Positions of the 7 seats along the table arc. */
export function seatPositions(): SeatPosition[] {
  const step = (LAST_ANGLE - FIRST_ANGLE) / (SEAT_NUMBERS.length - 1)
  return SEAT_NUMBERS.map((seatNumber, i) => {
    const degrees = FIRST_ANGLE + i * step
    const radians = (degrees * Math.PI) / 180
    const px = CENTER_X + RADIUS_X * Math.cos(radians)
    const py = CENTER_Y + RADIUS_Y * Math.sin(radians)
    return {
      seatNumber,
      x: px / 10,
      y: py / 5,
      rotation: (degrees - 90) * TILT,
    }
  })
}
