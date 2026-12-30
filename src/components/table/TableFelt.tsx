import { useId, type ReactNode } from 'react'
import { cx } from '../ui/cx.ts'

export interface TableFeltProps {
  children?: ReactNode
  className?: string
}

const FELT_PRINT = 'Blackjack pays 3 to 2 · Insurance pays 2 to 1'

/**
 * Half-oval blackjack table: a wood rail wrapping a green felt surface with
 * the printed arc and curved table text. Unit 03 places the dealer, shoe and
 * seats inside it.
 *
 * Children are laid out in a 2:1 box that matches the SVG, so percentages map to
 * viewBox units (x% = x / 10, y% = y / 5) and `cqw` is 1% of the table width.
 *
 * The arc line and the text share one SVG (viewBox 1000 × 500, i.e. the 2:1
 * table shape) so the text always follows the line, at any table size.
 */
export function TableFelt({ children, className }: TableFeltProps) {
  const textPathId = useId()

  return (
    <div className={cx('rounded-t-[2rem] rounded-b-[50%] bg-rail p-4 shadow-2xl', className)}>
      <div className="relative h-full w-full overflow-hidden rounded-t-[1rem] rounded-b-[50%] bg-felt bg-[radial-gradient(ellipse_at_top,var(--felt-light),var(--felt)_70%)]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
          viewBox="0 0 1000 500"
          preserveAspectRatio="xMidYMin meet"
          aria-hidden
        >
          <defs>
            {/* Lower half of an ellipse, left to right, just inside the printed line. */}
            <path id={textPathId} d="M 150 120 A 350 236 0 0 0 850 120" />
          </defs>
          <path
            d="M 120 0 V 120 A 380 270 0 0 0 880 120 V 0"
            fill="none"
            strokeWidth="2.5"
            className="stroke-felt-line"
          />
          <text
            className="fill-felt-print font-sans font-semibold uppercase"
            fontSize="22"
            letterSpacing="5"
          >
            <textPath href={`#${textPathId}`} startOffset="50%" textAnchor="middle">
              {FELT_PRINT}
            </textPath>
          </text>
        </svg>
        {/* 2:1 box matching the SVG viewBox, so children share its coordinate space; sized in cqw. */}
        <div className="absolute inset-0 flex justify-center">
          <div className="relative aspect-[2/1] h-full @container">{children}</div>
        </div>
      </div>
    </div>
  )
}
