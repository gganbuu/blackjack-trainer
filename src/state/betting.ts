/** Chip denominations the user can add to their bet. */
export const CHIP_VALUES = [25, 50, 100, 200, 500, 1000] as const

export type ChipValue = (typeof CHIP_VALUES)[number]

/** A chip can be added while the bet stays within the bankroll. */
export function canAddChip(bet: number, chip: ChipValue, bankroll: number): boolean {
  return bet + chip <= bankroll
}

/** Adds a chip to the bet, or returns the bet unchanged if it would exceed the bankroll. */
export function addChip(bet: number, chip: ChipValue, bankroll: number): number {
  return canAddChip(bet, chip, bankroll) ? bet + chip : bet
}
