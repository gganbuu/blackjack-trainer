export interface DiscardTrayProps {
  discardCount: number
  totalCards: number
}

/**
 * The discard tray, top left. The stack height is proportional to the cards
 * played, with no number shown, so the user can practice estimating decks.
 */
export function DiscardTray({ discardCount, totalCards }: DiscardTrayProps) {
  const fill = totalCards > 0 ? Math.min(1, discardCount / totalCards) : 0

  return (
    <div className="absolute top-[5%] left-[5%] flex flex-col items-center gap-[0.6cqw]" aria-label="Discard tray">
      <div className="relative h-[7cqw] w-[5.4cqw] rotate-[8deg] overflow-hidden rounded-md border-[0.2cqw] border-felt-line bg-page/30">
        <div
          className="absolute inset-x-[0.4cqw] bottom-[0.4cqw] rounded-sm bg-[repeating-linear-gradient(to_top,var(--card-face)_0_2px,var(--text-muted)_2px_3px)]"
          style={{ height: `calc((100% - 0.8cqw) * ${fill})` }}
        />
      </div>
      <span className="text-[1.05cqw] font-semibold tracking-[0.2em] text-copy-secondary uppercase">Discards</span>
    </div>
  )
}
