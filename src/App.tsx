import { useEffect, useState } from 'react'
import { Palette } from 'lucide-react'
import { DevPage } from './components/dev/DevPage.tsx'
import { TableFelt } from './components/table/TableFelt.tsx'

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  return hash
}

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
      <div className="flex flex-1 items-start justify-center px-6 pt-6 pb-4">
        {/* 60% of the viewport height, keeping the 2:1 shape; shrinks only if the window is too narrow for that. */}
        <TableFelt className="aspect-[2/1] h-[min(60vh,calc((100vw-3rem)/2))]">
          <div className="flex h-full items-center justify-center pb-[18%]">
            <p className="text-copy-secondary">Table arrives in Unit 03</p>
          </div>
        </TableFelt>
      </div>
    </main>
  )
}
