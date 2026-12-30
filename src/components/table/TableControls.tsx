import { RotateCcw } from 'lucide-react'
import { CHIP_VALUES, canAddChip, type ChipValue } from '../../state/betting.ts'
import { Button } from '../ui/Button.tsx'
import { Chip } from './Chip.tsx'

export interface TableControlsProps {
  bankroll: number
  bet: number
  onAddChip: (chip: ChipValue) => void
  onClearBet: () => void
}

const ACTIONS = ['Hit', 'Stand', 'Double', 'Split', 'Surrender'] as const

/**
 * Controls under the table, in three rows: action buttons, bankroll and bet,
 * and chips for building the bet. Actions are wired up in Unit 07.
 */
export function TableControls({ bankroll, bet, onAddChip, onClearBet }: TableControlsProps) {
  return (
    <div className="flex w-fit flex-col items-center gap-4 self-center rounded-xl border border-border-default bg-panel px-5 py-4">
      <div className="flex gap-2" aria-label="Actions">
        {ACTIONS.map((action) => (
          <Button key={action} variant="secondary" disabled className="min-w-24">
            {action}
          </Button>
        ))}
      </div>

      <dl className="flex gap-16">
        <div className="flex flex-col items-center">
          <dt className="text-xs font-semibold tracking-[0.2em] text-copy-muted uppercase">Bankroll</dt>
          <dd className="font-mono text-3xl font-semibold text-copy-primary tabular-nums">
            {bankroll.toLocaleString()}
          </dd>
        </div>
        <div className="flex flex-col items-center">
          <dt className="text-xs font-semibold tracking-[0.2em] text-copy-muted uppercase">Bet</dt>
          <dd className="font-mono text-3xl font-semibold text-accent tabular-nums" aria-live="polite">
            {bet.toLocaleString()}
          </dd>
        </div>
      </dl>

      <div className="flex items-center gap-3" aria-label="Chips">
        {CHIP_VALUES.map((value) => (
          <Chip
            key={value}
            value={value}
            onClick={() => onAddChip(value)}
            disabled={!canAddChip(bet, value, bankroll)}
          />
        ))}
        <Button variant="ghost" icon={RotateCcw} onClick={onClearBet} disabled={bet === 0} className="ml-2">
          Clear
        </Button>
      </div>
    </div>
  )
}
