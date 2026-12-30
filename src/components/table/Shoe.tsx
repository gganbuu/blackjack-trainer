import { PlayingCard } from '../cards/PlayingCard.tsx'

/** The dealing shoe, top right, with the next card's back peeking out toward the dealer. */
export function Shoe() {
  return (
    <div className="absolute top-[5%] right-[5%] flex flex-col items-center gap-[0.6cqw]" aria-label="Shoe">
      <div className="relative h-[5.4cqw] w-[7.5cqw] -rotate-[8deg]">
        <PlayingCard faceDown className="absolute top-1/2 -left-[1.6cqw] w-[4.2cqw] -translate-y-1/2 -rotate-90" />
        <div className="absolute inset-0 rounded-lg border-[0.15cqw] border-page/60 bg-rail shadow-lg" />
        <div className="absolute inset-y-[18%] left-0 w-[0.6cqw] rounded-r bg-page/50" />
      </div>
      <span className="text-[1.05cqw] font-semibold tracking-[0.2em] text-copy-secondary uppercase">Shoe</span>
    </div>
  )
}
