import { useId } from 'react'
import { cx } from './cx.ts'

export interface SliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  /** Formats the value readout, e.g. (v) => `${v}%`. */
  format?: (value: number) => string
  disabled?: boolean
  className?: string
}

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format = String,
  disabled = false,
  className,
}: SliderProps) {
  const id = useId()

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm text-copy-secondary">
          {label}
        </label>
        <span className="font-mono text-sm tabular-nums text-copy-primary">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="slider disabled:cursor-not-allowed disabled:opacity-40"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}
