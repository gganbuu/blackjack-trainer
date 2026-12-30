import { useId } from 'react'
import { cx } from './cx.ts'

export interface ToggleProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** Labelled on/off switch. A native button, so Space and Enter toggle it. */
export function Toggle({ label, checked, onChange, disabled = false, className }: ToggleProps) {
  const labelId = useId()

  return (
    <div className={cx('inline-flex items-center gap-3', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-lg border transition',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          'disabled:cursor-not-allowed disabled:opacity-40',
          checked ? 'border-accent bg-accent-dim' : 'border-border-default bg-elevated',
        )}
      >
        <span
          className={cx(
            'inline-block h-4 w-4 rounded-md transition-transform',
            checked ? 'translate-x-6 bg-accent' : 'translate-x-1 bg-copy-muted',
          )}
        />
      </button>
      <span id={labelId} className="text-sm text-copy-secondary select-none">
        {label}
      </span>
    </div>
  )
}
