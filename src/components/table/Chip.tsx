import type { ChipValue } from '../../state/betting.ts'
import { cx } from '../ui/cx.ts'

export interface ChipProps {
  value: ChipValue
  onClick?: () => void
  disabled?: boolean
  className?: string
}

// Literal class names so Tailwind can find them.
const CHIP_COLORS: Record<ChipValue, string> = {
  25: 'bg-chip-25 text-chip-edge',
  50: 'bg-chip-50 text-chip-edge',
  100: 'bg-chip-100 text-chip-edge',
  200: 'bg-chip-200 text-chip-edge',
  500: 'bg-chip-500 text-chip-edge',
  1000: 'bg-chip-1000 text-chip-100',
}

const formatChip = (value: ChipValue) => (value >= 1000 ? `${value / 1000}K` : String(value))

/** A casino chip button: colored by denomination, with a dashed edge and the value in the middle. */
export function Chip({ value, onClick, disabled = false, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Add ${value} to bet`}
      className={cx(
        'flex h-14 w-14 items-center justify-center rounded-full border-4 border-dashed border-chip-edge/80 shadow-lg shadow-page/60 transition',
        'hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0 disabled:hover:brightness-100',
        CHIP_COLORS[value],
        className,
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-chip-edge/50 font-mono text-sm font-bold tabular-nums">
        {formatChip(value)}
      </span>
    </button>
  )
}
