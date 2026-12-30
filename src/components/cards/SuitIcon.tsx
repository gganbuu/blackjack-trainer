import type { CSSProperties } from 'react'
import type { Suit } from '../../types/cards.ts'

export interface SuitIconProps {
  suit: Suit
  className?: string
  /** Layout only (e.g. pip position); colors come from currentColor. */
  style?: CSSProperties
}

/** Suit shapes drawn as SVG (not font glyphs) so they render the same everywhere. Uses currentColor. */
export function SuitIcon({ suit, className, style }: SuitIconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} fill="currentColor" aria-hidden>
      {suit === 'hearts' && (
        <path d="M50 92 C22 68 2 50 2 30 C2 14 14 4 28 4 C38 4 46 10 50 19 C54 10 62 4 72 4 C86 4 98 14 98 30 C98 50 78 68 50 92 Z" />
      )}
      {suit === 'diamonds' && <path d="M50 2 L88 50 L50 98 L12 50 Z" />}
      {suit === 'spades' && (
        <path d="M50 2 C78 26 98 42 98 60 C98 75 87 84 74 84 C65 84 57 79 53 71 C54 83 59 92 67 98 L33 98 C41 92 46 83 47 71 C43 79 35 84 26 84 C13 84 2 75 2 60 C2 42 22 26 50 2 Z" />
      )}
      {suit === 'clubs' && (
        <>
          <circle cx="50" cy="27" r="22" />
          <circle cx="26" cy="59" r="22" />
          <circle cx="74" cy="59" r="22" />
          <path d="M44 45 L56 45 L56 62 C56 80 61 91 69 98 L31 98 C39 91 44 80 44 62 Z" />
        </>
      )}
    </svg>
  )
}
