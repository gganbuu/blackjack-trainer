# Unit 01: Project scaffold and design system

## Goal

Create the Vite + React + TypeScript (strict) project with Tailwind wired to the `ui-context.md` design tokens, self-hosted fonts, the shared UI primitives, Vitest, and the folder skeleton for every system boundary. A permanent design-system dev page at `/#dev` shows the felt, the rail, every token and every primitive.

## Design

- All colors come from the CSS custom properties in `ui-context.md`, defined once in `src/index.css` and mapped to Tailwind names with `@theme inline`. Components never use hex values or raw Tailwind palette classes.
- Radius scale: `rounded-lg` (buttons, toggles, chips), `rounded-xl` (panels), `rounded-2xl` (modals), `rounded-md` (playing cards), `rounded-b-[50%]` (table felt).
- Fonts: Inter (`font-sans`) for UI text, JetBrains Mono (`font-mono`) with `tabular-nums` for numbers.
- The default view (no hash) is a placeholder table: a half-oval felt with a wood rail and the text "Table arrives in Unit 03", plus a small "Design system" link to `#dev`.
- The `#dev` view is a scrollable page of labelled sections on the dark page background.

## Implementation

### Project and tooling

- Files written by hand (the folder isn't empty, so `npm create vite` can't be used): `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`.
- Scripts: `dev`, `build` (`tsc -b && vite build`), `preview`, `test` (`vitest run`), `test:watch`.
- TypeScript: `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`.
- Vitest config lives in `vite.config.ts` (`environment: 'node'`, `include: ['src/**/*.test.ts']`).
- `src/main.tsx` imports Inter (400/500/600/700), JetBrains Mono (400/500) and `index.css`.

### Design tokens — `src/index.css`

- `:root` defines every variable from the `ui-context.md` color table, plus `--font-sans` and `--font-mono`.
- `@theme inline` exposes: `base`, `panel`, `elevated`, `felt`, `felt-light`, `felt-line`, `rail`, `border-default`, `copy-primary`, `copy-secondary`, `copy-muted`, `accent`, `accent-dim`, `card-face`, `card-back`, `card-red`, `card-black`, `win`, `push`, `lose`, `count-pos`, `count-neg`, and the two fonts.

### Folder skeleton

`src/engine/`, `src/counting/`, `src/strategy/data/`, `src/odds/`, `src/bots/`, `src/state/`, `src/types/` (each with `.gitkeep`), `src/components/ui/`, `src/components/dev/`.

### UI primitives — `src/components/ui/`

- `cx.ts`: joins class names, skipping falsy values. Covered by `cx.test.ts`.
- `Button`: variants `primary` (gold), `secondary`, `ghost`, `danger`; sizes `sm` / `md`; disabled; optional leading lucide icon.
- `Toggle`: labelled switch with `role="switch"` and `aria-checked`; works by click, Space and Enter.
- `Panel`: `bg-panel`, border, `rounded-xl`, optional title header.
- `Modal`: centered, backdrop blur, `rounded-2xl`; closes on Esc, backdrop click and the X button; focus moves into the dialog when it opens.
- `Slider`: labelled range input with a mono value readout.
- `Select`: labelled native select with typed options.

### App shell and dev page

- `src/App.tsx` switches on `location.hash` (listening to `hashchange`): `#dev` shows `DevPage`, anything else shows the placeholder table.
- `src/components/dev/DevPage.tsx` sections: felt and rail preview, color swatches (name, variable, value), typography, radius scale, buttons, toggles, slider, select, panel, modal, and win/push/lose and count-color chips.

## Dependencies

- `react`, `react-dom` (UI)
- `lucide-react` (icons)
- `@fontsource/inter`, `@fontsource/jetbrains-mono` (self-hosted fonts)
- Dev: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/vite`, `vitest`

## Verify when done

- [x] `npm install` succeeds
- [x] `npm test` passes (the `cx` smoke test)
- [x] `npm run build` passes with no TypeScript errors
- [x] No hex values or raw palette classes in `src/**/*.tsx`
- [x] `/` shows the placeholder felt table with a link to `#dev`
- [x] `/#dev` shows every token and primitive
- [x] Toggles, slider, select and modal respond to clicks and keys (scripted Chrome check: click, Space, Enter, disabled state)
- [x] Modal closes on Esc, backdrop click and the X button; focus moves in on open and returns on close
- [x] No console errors
