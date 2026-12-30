import type { Card } from '../../types/cards.ts'
import type { CardStyle } from '../../types/display.ts'
import { PlayingCard } from '../cards/PlayingCard.tsx'
import { cx } from '../ui/cx.ts'

export interface HandProps {
  cards: readonly Card[]
  cardStyle: CardStyle
  totalLabel: string | null
  /** Index of a card to show face down (the dealer's hole card). */
  faceDownIndex?: number | null
  active?: boolean
  /** Split hands are drawn smaller so they fit side by side. */
  compact?: boolean
}

/** Overlapping cards that step up slightly, with a total badge underneath. */
export function Hand({ cards, cardStyle, totalLabel, faceDownIndex = null, active = false, compact = false }: HandProps) {
  const cardWidth = compact ? 'w-[4cqw]' : 'w-[5cqw]'
  // Each card after the first overlaps the previous one, leaving 45% of a card visible.
  const overlap = compact ? '-ml-[2.2cqw]' : '-ml-[2.75cqw]'

  return (
    <div className="flex flex-col items-center gap-[0.6cqw]">
      <div
        className={cx(
          'flex items-end rounded-md',
          active && 'outline-[0.25cqw] outline-offset-[0.4cqw] outline-accent outline-solid',
        )}
      >
        {cards.map((card, i) => (
          <PlayingCard
            key={card.id}
            card={card}
            faceDown={i === faceDownIndex}
            cardStyle={cardStyle}
            className={cx(cardWidth, i > 0 && overlap)}
            style={{ marginBottom: `${i * 0.5}cqw` }}
          />
        ))}
      </div>
      {totalLabel && (
        <span
          className={cx(
            'rounded-lg bg-page/75 px-[0.6cqw] py-[0.15cqw] font-mono text-[1.05cqw] whitespace-nowrap tabular-nums',
            active ? 'text-accent' : 'text-copy-primary',
          )}
        >
          {totalLabel}
        </span>
      )}
    </div>
  )
}
