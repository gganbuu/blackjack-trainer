import type { CardStyle, SeatView } from '../../types/display.ts'
import { cx } from '../ui/cx.ts'
import { Hand } from './Hand.tsx'
import type { SeatPosition } from './seatLayout.ts'

export interface SeatProps {
  seat: SeatView
  position: SeatPosition
  cardStyle: CardStyle
}

/**
 * One seat: hands above a betting circle, label below. The betting circle is
 * centred on the seat position, and the whole seat is tilted toward the dealer.
 */
export function Seat({ seat, position, cardStyle }: SeatProps) {
  const empty = seat.occupant === 'empty'
  const user = seat.occupant === 'user'
  const bet = seat.hands.reduce((sum, h) => sum + h.bet, 0)
  const split = seat.hands.length > 1

  const label = user ? 'You' : empty ? 'Open' : `Seat ${seat.seatNumber}`

  return (
    <div
      className="absolute h-0 w-0"
      style={{ left: `${position.x}%`, top: `${position.y}%`, transform: `rotate(${position.rotation}deg)` }}
      aria-label={`${label}${empty ? '' : `, bet ${bet}`}`}
    >
      {seat.hands.length > 0 && (
        <div className="absolute bottom-[3.2cqw] left-0 flex -translate-x-1/2 items-end gap-[1.2cqw]">
          {seat.hands.map((hand, i) => (
            <Hand
              key={i}
              cards={hand.cards}
              cardStyle={cardStyle}
              totalLabel={hand.totalLabel}
              active={seat.activeHandIndex === i}
              compact={split}
            />
          ))}
        </div>
      )}

      <div
        className={cx(
          'absolute top-0 left-0 flex h-[4.6cqw] w-[4.6cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[0.2cqw] border-felt-line',
          empty && 'border-dashed',
          user && 'border-accent',
        )}
      >
        {bet > 0 && (
          <span className="flex h-[3.4cqw] w-[3.4cqw] items-center justify-center rounded-full border-[0.25cqw] border-dashed border-on-accent/40 bg-accent font-mono text-[1.05cqw] font-semibold text-on-accent tabular-nums shadow-md">
            {bet}
          </span>
        )}
      </div>

      <span
        className={cx(
          'absolute top-[2.9cqw] left-0 -translate-x-1/2 text-[1.1cqw] font-semibold whitespace-nowrap',
          user ? 'text-accent' : empty ? 'text-copy-muted' : 'text-copy-secondary',
        )}
      >
        {label}
      </span>
    </div>
  )
}
