import type { CSSProperties } from 'react'
import type { Card, Suit } from '../../types/cards.ts'
import { DEFAULT_CARD_STYLE, type CardStyle } from '../../types/display.ts'
import { cx } from '../ui/cx.ts'
import { PIP_LAYOUTS } from './pipLayouts.ts'
import { SuitIcon } from './SuitIcon.tsx'

export interface PlayingCardProps {
  /** Omit, or set faceDown, to show the back. */
  card?: Card
  faceDown?: boolean
  cardStyle?: CardStyle
  /** Sets the card's width; height follows the 5:7 aspect ratio. */
  className?: string
  /** Layout only (e.g. offsets within a hand). */
  style?: CSSProperties
}

const SUIT_NAME: Record<Suit, string> = { clubs: 'clubs', diamonds: 'diamonds', hearts: 'hearts', spades: 'spades' }
const RANK_NAME: Record<string, string> = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }

const isRed = (suit: Suit) => suit === 'hearts' || suit === 'diamonds'

/**
 * A playing card drawn with CSS and SVG. The card is its own size container,
 * so everything inside scales with whatever width the parent gives it.
 */
export function PlayingCard({
  card,
  faceDown = false,
  cardStyle = DEFAULT_CARD_STYLE,
  className,
  style,
}: PlayingCardProps) {
  const base = 'relative aspect-[5/7] shrink-0 overflow-hidden rounded-md @container shadow-md shadow-page/50'

  if (!card || faceDown) {
    return (
      <div className={cx(base, 'bg-card-face', className)} style={style} role="img" aria-label="Face-down card">
        {/* Inset in % of the card itself; cqw on the card's own box would refer to the table. */}
        <div className="card-back-lattice absolute inset-[6%] rounded-[4cqw]" />
      </div>
    )
  }

  const label = `${RANK_NAME[card.rank] ?? card.rank} of ${SUIT_NAME[card.suit]}`

  return (
    <div
      className={cx(base, 'bg-card-face', isRed(card.suit) ? 'text-card-red' : 'text-card-black', className)}
      style={style}
      role="img"
      aria-label={label}
    >
      <CornerIndex card={card} />
      <CornerIndex card={card} bottom />
      {cardStyle === 'minimal' ? <MinimalCenter card={card} /> : <ClassicCenter card={card} />}
    </div>
  )
}

function CornerIndex({ card, bottom = false }: { card: Card; bottom?: boolean }) {
  return (
    <div
      className={cx(
        'absolute flex w-[18cqw] flex-col items-center leading-none',
        bottom ? 'right-[4cqw] bottom-[4cqw] rotate-180' : 'top-[4cqw] left-[4cqw]',
      )}
    >
      <span className={cx('font-semibold tracking-tighter', card.rank === '10' ? 'text-[15cqw]' : 'text-[18cqw]')}>
        {card.rank}
      </span>
      <SuitIcon suit={card.suit} className="mt-[1.5cqw] w-[12cqw]" />
    </div>
  )
}

function ClassicCenter({ card }: { card: Card }) {
  const pips = PIP_LAYOUTS[card.rank]

  if (!pips) {
    // Court card: framed panel with a large letter and suit (no court art).
    return (
      <div className="absolute inset-x-[22cqw] inset-y-[16cqw] flex flex-col items-center justify-center gap-[4cqw] rounded-[3cqw] border-[1.5cqw] border-current">
        <span className="text-[34cqw] leading-none font-semibold">{card.rank}</span>
        <SuitIcon suit={card.suit} className="w-[22cqw]" />
      </div>
    )
  }

  const ace = card.rank === 'A'
  return (
    <div className="absolute inset-x-[22cqw] inset-y-[18cqw]">
      {pips.map((p, i) => (
        <SuitIcon
          key={i}
          suit={card.suit}
          className={cx('absolute -translate-x-1/2 -translate-y-1/2', ace ? 'w-[34cqw]' : 'w-[17cqw]', p.inverted && 'rotate-180')}
          style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
        />
      ))}
    </div>
  )
}

function MinimalCenter({ card }: { card: Card }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3cqw]">
      <span className={cx('leading-none font-semibold tracking-tighter', card.rank === '10' ? 'text-[38cqw]' : 'text-[44cqw]')}>
        {card.rank}
      </span>
      <SuitIcon suit={card.suit} className="w-[26cqw]" />
    </div>
  )
}
