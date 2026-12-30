import type { CardStyle, TableView } from '../../types/display.ts'
import { DealerArea } from './DealerArea.tsx'
import { DiscardTray } from './DiscardTray.tsx'
import { Seat } from './Seat.tsx'
import { seatPositions } from './seatLayout.ts'
import { Shoe } from './Shoe.tsx'
import { TableFelt } from './TableFelt.tsx'

export interface BlackjackTableProps {
  view: TableView
  cardStyle: CardStyle
  className?: string
}

const POSITIONS = seatPositions()

export function BlackjackTable({ view, cardStyle, className }: BlackjackTableProps) {
  return (
    <TableFelt className={className}>
      <DiscardTray discardCount={view.discardCount} totalCards={view.shoe.totalCards} />
      <DealerArea dealer={view.dealer} cardStyle={cardStyle} />
      <Shoe />
      {view.seats.map((seat) => {
        const position = POSITIONS.find((p) => p.seatNumber === seat.seatNumber)
        return position ? <Seat key={seat.seatNumber} seat={seat} position={position} cardStyle={cardStyle} /> : null
      })}
    </TableFelt>
  )
}
