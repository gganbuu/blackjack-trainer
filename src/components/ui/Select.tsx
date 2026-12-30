import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cx } from './cx.ts'

export interface SelectOption<T extends string | number> {
  value: T
  label: string
}

export interface SelectProps<T extends string | number> {
  label: string
  value: T
  options: ReadonlyArray<SelectOption<T>>
  onChange: (value: T) => void
  disabled?: boolean
  className?: string
}

export function Select<T extends string | number>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className,
}: SelectProps<T>) {
  const id = useId()

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-sm text-copy-secondary">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={String(value)}
          disabled={disabled}
          onChange={(event) => {
            const picked = options.find((option) => String(option.value) === event.target.value)
            if (picked) onChange(picked.value)
          }}
          className={cx(
            'h-10 w-full cursor-pointer appearance-none rounded-lg border border-border-default bg-elevated',
            'pl-3 pr-9 text-sm text-copy-primary transition hover:border-copy-muted',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
            'disabled:cursor-not-allowed disabled:opacity-40',
          )}
        >
          {options.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-copy-muted"
          aria-hidden
        />
      </div>
    </div>
  )
}
