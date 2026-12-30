import { Button } from '../ui/Button.tsx'

export interface TableControlsProps {
  bankroll: number
  bet: number
}

const ACTIONS = ['Hit', 'Stand', 'Double', 'Split', 'Surrender'] as const

/** Betting area and action bar under the table. Actions are wired up in Unit 07. */
export function TableControls({ bankroll, bet }: TableControlsProps) {
  return (
    <div className="flex w-full items-center justify-between gap-6 rounded-xl border border-border-default bg-panel px-5 py-3">
      <dl className="flex gap-8">
        <div>
          <dt className="text-xs text-copy-muted">Bankroll</dt>
          <dd className="font-mono text-lg text-copy-primary tabular-nums">{bankroll.toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-xs text-copy-muted">Bet</dt>
          <dd className="font-mono text-lg text-accent tabular-nums">{bet.toLocaleString()}</dd>
        </div>
      </dl>
      <div className="flex gap-2" aria-label="Actions">
        {ACTIONS.map((action) => (
          <Button key={action} variant="secondary" disabled>
            {action}
          </Button>
        ))}
      </div>
    </div>
  )
}
