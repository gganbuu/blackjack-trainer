# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow. The context files define what to build, how to build it and the current state of progress. Feature specs live in `context/specs/`. Always implement against the specs. Do not infer or invent behavior from scratch.

## Scoping Rules

- Work on one feature unit at a time.
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single implementation step.
- Build pure logic (with tests) before the UI that displays it.

## When to Split Work

Split an implementation step if it combines:

- Pure logic (`engine`, `counting`, `strategy`, `odds`, `bots`) and UI components.
- The odds engine or worker and UI changes.
- Strategy data entry and lookup logic.
- Behavior that is not clearly defined in the context files.

If a change cannot be verified end to end quickly, the scope is too broad. Split it.

## Handling Missing Requirements

- Do not invent product behavior that is not defined in the context files.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing.
- If a requirement is missing, add it as an open question in `progress-tracker.md` before continuing.
- Never guess blackjack math or strategy values. If a chart cell, index or published EV figure is not available from a cited source, stop and add an open question.

## Protected Files

Do not modify the following unless explicitly instructed:

- `src/strategy/data/*`: hardcoded basic strategy charts and deviation index tables. Any change must cite its source.
- Third-party library internals.

## Keeping Docs in Sync

Update the relevant context file whenever implementation changes:

- System architecture or boundaries
- Rule model or odds model
- Storage model decisions
- Code conventions or standards
- Feature scope

Progress state must reflect the actual state of the implementation, not the intended state.

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant defined in `architecture.md` was violated.
3. `npm test` passes, and new pure logic has tests.
4. `npm run build` passes with no TypeScript errors.
5. `progress-tracker.md` reflects the completed work.
