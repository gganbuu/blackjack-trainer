import type { CardStyle, DealerView } from '../../types/display.ts'
import { Hand } from './Hand.tsx'

export interface DealerAreaProps {
  dealer: DealerView
  cardStyle: CardStyle
}

/** The dealer's hand at the top center. The hole card stays face down until revealed. */
export function DealerArea({ dealer, cardStyle }: DealerAreaProps) {
  return (
    <div className="absolute top-[4%] left-1/2 flex -translate-x-1/2 flex-col items-center gap-[0.5cqw]">
      <span className="text-[1.1cqw] font-semibold tracking-[0.2em] text-copy-secondary uppercase">Dealer</span>
      <Hand
        cards={dealer.cards}
        cardStyle={cardStyle}
        totalLabel={dealer.totalLabel}
        faceDownIndex={dealer.holeCardHidden ? 1 : null}
      />
    </div>
  )
}
