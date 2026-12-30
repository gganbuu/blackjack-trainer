import { useEffect, useState } from 'react'
import { Palette } from 'lucide-react'
import { DevPage } from './components/dev/DevPage.tsx'
import { BlackjackTable } from './components/table/BlackjackTable.tsx'
import { TableControls } from './components/table/TableControls.tsx'
import { mockTable } from './state/mockTable.ts'
import { DEFAULT_CARD_STYLE, USER_SEAT } from './types/display.ts'

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  return hash
}

const userBet =
  mockTable.seats.find((s) => s.seatNumber === USER_SEAT)?.hands.reduce((sum, h) => sum + h.bet, 0) ?? 0

export default function App() {
  const hash = useHash()

  if (hash === '#dev') return <DevPage />

  return (
    <main className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-border-default px-6 py-3">
        <h1 className="text-sm font-semibold tracking-wide">Blackjack Trainer</h1>
        <a
          href="#dev"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-copy-muted transition hover:bg-elevated hover:text-copy-primary"
        >
          <Palette className="h-4 w-4" aria-hidden />
          Design system
        </a>
      </header>
      {/* Table: 60% of the viewport height, keeping the 2:1 shape; shrinks only if the window is too narrow. */}
      <div className="mx-auto flex w-[min(120vh,100vw-3rem)] flex-col gap-4 pt-6 pb-4">
        <BlackjackTable view={mockTable} cardStyle={DEFAULT_CARD_STYLE} className="aspect-[2/1] w-full" />
        <TableControls bankroll={mockTable.bankroll} bet={userBet} />
      </div>
    </main>
  )
}
