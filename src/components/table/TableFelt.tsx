import type { ReactNode } from 'react'
import { cx } from '../ui/cx.ts'

export interface TableFeltProps {
  children?: ReactNode
  className?: string
}

/**
 * Half-oval blackjack table: a wood rail wrapping a green felt surface with
 * the classic printed arc. Unit 03 places the dealer, shoe and seats inside it.
 */
export function TableFelt({ children, className }: TableFeltProps) {
  return (
    <div className={cx('rounded-b-[50%] bg-rail p-4 shadow-2xl', className)}>
      <div className="relative h-full w-full overflow-hidden rounded-b-[50%] bg-felt bg-[radial-gradient(ellipse_at_top,var(--felt-light),var(--felt)_70%)]">
        <div
          className="pointer-events-none absolute inset-x-[12%] top-[-30%] bottom-[22%] rounded-b-[50%] border-2 border-felt-line"
          aria-hidden
        />
        <p className="pointer-events-none absolute inset-x-0 top-[58%] text-center text-[11px] font-semibold tracking-[0.3em] text-felt-line uppercase select-none">
          Blackjack pays 3 to 2 · Insurance pays 2 to 1
        </p>
        <div className="relative h-full w-full">{children}</div>
      </div>
    </div>
  )
}
