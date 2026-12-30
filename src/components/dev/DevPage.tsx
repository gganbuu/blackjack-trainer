import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, Play, Settings, Trash2 } from 'lucide-react'
import { Button, Modal, Panel, Select, Slider, Toggle, cx } from '../ui/index.ts'
import { TableFelt } from '../table/TableFelt.tsx'
import { PlayingCard } from '../cards/PlayingCard.tsx'
import { RANKS } from '../../engine/cards.ts'
import type { Card, Suit } from '../../types/cards.ts'
import type { CardStyle } from '../../types/display.ts'

/**
 * Design-system reference page, served at /#dev. Shows every token and every
 * shared primitive. Kept permanently so later units can check new primitives.
 */

interface TokenGroup {
  name: string
  tokens: ReadonlyArray<{ variable: string; utility: string }>
}

const TOKEN_GROUPS: ReadonlyArray<TokenGroup> = [
  {
    name: 'Surfaces',
    tokens: [
      { variable: '--bg-page', utility: 'page' },
      { variable: '--bg-panel', utility: 'panel' },
      { variable: '--bg-elevated', utility: 'elevated' },
      { variable: '--border-default', utility: 'border-default' },
    ],
  },
  {
    name: 'Table',
    tokens: [
      { variable: '--felt', utility: 'felt' },
      { variable: '--felt-light', utility: 'felt-light' },
      { variable: '--felt-line', utility: 'felt-line' },
      { variable: '--felt-print', utility: 'felt-print' },
      { variable: '--rail', utility: 'rail' },
    ],
  },
  {
    name: 'Text',
    tokens: [
      { variable: '--text-primary', utility: 'copy-primary' },
      { variable: '--text-secondary', utility: 'copy-secondary' },
      { variable: '--text-muted', utility: 'copy-muted' },
    ],
  },
  {
    name: 'Accent',
    tokens: [
      { variable: '--accent-primary', utility: 'accent' },
      { variable: '--accent-dim', utility: 'accent-dim' },
    ],
  },
  {
    name: 'Cards',
    tokens: [
      { variable: '--card-face', utility: 'card-face' },
      { variable: '--card-back', utility: 'card-back' },
      { variable: '--card-back-line', utility: 'card-back-line' },
      { variable: '--card-red', utility: 'card-red' },
      { variable: '--card-black', utility: 'card-black' },
    ],
  },
  {
    name: 'States and counts',
    tokens: [
      { variable: '--state-win', utility: 'win' },
      { variable: '--state-push', utility: 'push' },
      { variable: '--state-lose', utility: 'lose' },
      { variable: '--count-positive', utility: 'count-pos' },
      { variable: '--count-negative', utility: 'count-neg' },
    ],
  },
]

const RADII = [
  { label: 'Buttons, toggles, chips', className: 'rounded-lg' },
  { label: 'Panels', className: 'rounded-xl' },
  { label: 'Modals', className: 'rounded-2xl' },
  { label: 'Playing cards', className: 'rounded-md' },
] as const

const CARD_STYLE_OPTIONS = [
  { value: 'classic', label: 'Classic casino' },
  { value: 'minimal', label: 'Modern minimal' },
] as const

const suitCards = (suit: Suit): Card[] => RANKS.map((rank) => ({ id: `dev-${rank}-${suit}`, rank, suit }))

const DECK_OPTIONS = [
  { value: 4, label: '4 decks' },
  { value: 6, label: '6 decks' },
  { value: 8, label: '8 decks' },
] as const

/** Reads a token's resolved value from :root so the page shows what is live. */
function useTokenValues(variables: ReadonlyArray<string>): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({})
  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    setValues(Object.fromEntries(variables.map((v) => [v, styles.getPropertyValue(v).trim()])))
  }, [variables])
  return values
}

const ALL_VARIABLES = TOKEN_GROUPS.flatMap((group) => group.tokens.map((t) => t.variable))

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xs font-semibold tracking-[0.2em] text-copy-muted uppercase">{title}</h2>
      {children}
    </section>
  )
}

export function DevPage() {
  const tokenValues = useTokenValues(ALL_VARIABLES)
  const [toggles, setToggles] = useState({ running: true, trueCount: false, odds: false })
  const [penetration, setPenetration] = useState(75)
  const [speed, setSpeed] = useState(3)
  const [decks, setDecks] = useState<4 | 6 | 8>(6)
  const [modalOpen, setModalOpen] = useState(false)
  const [cardStyle, setCardStyle] = useState<CardStyle>('classic')

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Design system</h1>
          <p className="text-sm text-copy-muted">Tokens and shared primitives for Blackjack Trainer.</p>
        </div>
        <a
          href="#"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-copy-muted transition hover:bg-elevated hover:text-copy-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to table
        </a>
      </header>

      <Section title="Felt and rail">
        <TableFelt className="aspect-[2/1] w-full">
          <div className="flex h-full items-center justify-center pb-[18%] font-mono text-sm text-copy-secondary">
            felt · felt-light · felt-line · felt-print · rail
          </div>
        </TableFelt>
      </Section>

      <Section title="Playing cards">
        <Panel
          actions={
            <Select
              label="Card style"
              value={cardStyle}
              options={CARD_STYLE_OPTIONS}
              onChange={setCardStyle}
              className="w-48"
            />
          }
          title="Faces and back"
        >
          <div className="flex flex-col gap-4">
            {(['spades', 'hearts'] as const).map((suit) => (
              <div key={suit} className="flex flex-wrap gap-2">
                {suitCards(suit).map((card) => (
                  <PlayingCard key={card.id} card={card} cardStyle={cardStyle} className="w-16" />
                ))}
              </div>
            ))}
            <div className="flex items-end gap-6">
              <div className="flex flex-col items-center gap-2">
                <PlayingCard faceDown className="w-28" />
                <span className="font-mono text-xs text-copy-muted">back</span>
              </div>
              {(['classic', 'minimal'] as const).map((style) => (
                <div key={style} className="flex flex-col items-center gap-2">
                  <div className="flex gap-2">
                    <PlayingCard card={{ id: `big-7-${style}`, rank: '7', suit: 'diamonds' }} cardStyle={style} className="w-28" />
                    <PlayingCard card={{ id: `big-Q-${style}`, rank: 'Q', suit: 'clubs' }} cardStyle={style} className="w-28" />
                  </div>
                  <span className="font-mono text-xs text-copy-muted">{style}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </Section>

      <Section title="Color tokens">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TOKEN_GROUPS.map((group) => (
            <Panel key={group.name} title={group.name}>
              <ul className="flex flex-col gap-3">
                {group.tokens.map((token) => (
                  <li key={token.variable} className="flex items-center gap-3">
                    <span
                      className="h-9 w-9 shrink-0 rounded-lg border border-border-default"
                      style={{ background: `var(${token.variable})` }}
                    />
                    <div className="min-w-0 text-xs">
                      <p className="font-medium text-copy-primary">{token.utility}</p>
                      <p className="truncate font-mono text-copy-muted">
                        {token.variable} · {tokenValues[token.variable] ?? '…'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <Panel>
          <div className="flex flex-col gap-3">
            <p className="text-2xl font-semibold">Inter 600 — Blackjack Trainer</p>
            <p className="text-base">Inter 400 — Double after split, late surrender, resplit to four hands.</p>
            <p className="text-sm text-copy-secondary">Inter 400 small — secondary text for labels.</p>
            <p className="text-xs text-copy-muted">Inter 400 xs — muted helper text.</p>
            <p className="font-mono text-lg tabular-nums">
              JetBrains Mono — RC +3 · TC 1.5 · EV −0.095 · $1,250
            </p>
          </div>
        </Panel>
      </Section>

      <Section title="Radius scale">
        <div className="flex flex-wrap gap-4">
          {RADII.map((radius) => (
            <div key={radius.className} className="flex flex-col items-center gap-2">
              <div className={cx('h-16 w-24 border border-border-default bg-elevated', radius.className)} />
              <p className="font-mono text-xs text-copy-primary">{radius.className}</p>
              <p className="text-xs text-copy-muted">{radius.label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <Panel>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={Play}>Deal</Button>
              <Button variant="secondary">Stand</Button>
              <Button variant="ghost" icon={Settings}>Settings</Button>
              <Button variant="danger" icon={Trash2}>Reset bankroll</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">Small primary</Button>
              <Button variant="secondary" size="sm">Small secondary</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="secondary" disabled>Disabled</Button>
            </div>
          </div>
        </Panel>
      </Section>

      <div className="grid gap-12 md:grid-cols-2">
        <Section title="Toggles">
          <Panel>
            <div className="flex flex-col gap-4">
              <Toggle
                label="Running count"
                checked={toggles.running}
                onChange={(running) => setToggles((t) => ({ ...t, running }))}
              />
              <Toggle
                label="True count"
                checked={toggles.trueCount}
                onChange={(trueCount) => setToggles((t) => ({ ...t, trueCount }))}
              />
              <Toggle
                label="Odds panel"
                checked={toggles.odds}
                onChange={(odds) => setToggles((t) => ({ ...t, odds }))}
              />
              <Toggle label="Disabled" checked={false} onChange={() => {}} disabled />
            </div>
          </Panel>
        </Section>

        <Section title="Slider and select">
          <Panel>
            <div className="flex flex-col gap-5">
              <Slider
                label="Penetration"
                value={penetration}
                onChange={setPenetration}
                min={50}
                max={90}
                step={5}
                format={(v) => `${v}%`}
              />
              <Slider label="Deal speed" value={speed} onChange={setSpeed} min={1} max={5} />
              <Select label="Decks" value={decks} options={DECK_OPTIONS} onChange={setDecks} />
            </div>
          </Panel>
        </Section>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <Section title="Panel">
          <Panel
            title="Odds"
            actions={<span className="font-mono text-xs text-copy-muted">Neutral · Exact</span>}
          >
            <p className="text-sm text-copy-secondary">
              Panels hold overlays such as the odds table and strategy lookups.
            </p>
          </Panel>
        </Section>

        <Section title="Modal">
          <Panel>
            <Button variant="secondary" icon={Settings} onClick={() => setModalOpen(true)}>
              Open settings modal
            </Button>
          </Panel>
        </Section>
      </div>

      <Section title="State and count chips">
        <div className="flex flex-wrap gap-3 font-mono text-sm tabular-nums">
          <span className="rounded-lg bg-win/15 px-3 py-1 text-win">WIN 42.1%</span>
          <span className="rounded-lg bg-push/15 px-3 py-1 text-push">PUSH 8.3%</span>
          <span className="rounded-lg bg-lose/15 px-3 py-1 text-lose">LOSE 49.6%</span>
          <span className="rounded-lg bg-count-pos/15 px-3 py-1 text-count-pos">RC +7</span>
          <span className="rounded-lg bg-count-neg/15 px-3 py-1 text-count-neg">TC −2.0</span>
          <span className="rounded-lg bg-accent-dim px-3 py-1 text-accent">BEST: STAND</span>
        </div>
      </Section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Settings"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>Save</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <Select label="Decks" value={decks} options={DECK_OPTIONS} onChange={setDecks} />
          <Slider
            label="Penetration"
            value={penetration}
            onChange={setPenetration}
            min={50}
            max={90}
            step={5}
            format={(v) => `${v}%`}
          />
          <p className="text-xs text-copy-muted">Closes on Esc, backdrop click or the X button.</p>
        </div>
      </Modal>
    </main>
  )
}
