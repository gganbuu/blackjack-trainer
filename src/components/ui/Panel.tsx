import type { ReactNode } from 'react'
import { cx } from './cx.ts'

export interface PanelProps {
  title?: string
  actions?: ReactNode
  className?: string
  children: ReactNode
}

export function Panel({ title, actions, className, children }: PanelProps) {
  return (
    <section
      className={cx('rounded-xl border border-border-default bg-panel backdrop-blur-sm', className)}
    >
      {(title || actions) && (
        <header className="flex items-center justify-between border-b border-border-default px-4 py-3">
          {title && <h3 className="text-sm font-semibold text-copy-primary">{title}</h3>}
          {actions}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  )
}
