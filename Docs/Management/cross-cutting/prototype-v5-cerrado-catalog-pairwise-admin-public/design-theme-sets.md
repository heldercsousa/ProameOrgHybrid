# Design — v5 theme sets (additive)

Approved by Helder 2026-12-10 (approach A, build without a further gate).

## Intent
Let stakeholders compare colour sets in the live prototype: a gray-background variation (current design tendency; also a first step on the colour-blindness concern) beside the current identity, which Helder wants to keep intact.

## Goals / non-goals
- Goals: two ready-made sets, each with light and dark; green stays in every set; current set unchanged and default.
- Non-goals: free colour editing; a theme choice in the final app; colour-blindness testing (later session, see `plan-pair-7-evaluation.md`); mobile-first audit (later session).
- Anti-goal: any visible change to the current set other than the one new button that opens the selector.

## Approaches
- **A. Ready-made sets in a selector (picked):** simple for stakeholders, each set testable.
- B. Separate choices for light and for dark: more combinations to test and to explain.
- C. A copy of the prototype per set: duplicated files drift apart.

## Decided design
| Set | Light | Dark |
|-----|-------|------|
| `cerrado` — "Cerrado (atual)", default | unchanged | unchanged |
| `cinza` — "Cerrado Cinza" | light gray page, white cards with a thin edge, pale green notes | neutral charcoal page and cards, green buttons, highlights and notes |

- A palette button sits beside the light/dark button and opens a dialog marked as a prototype review tool. The choice applies at once and is saved.
- `?tema=cinza` or `?tema=cerrado` opens a set directly.
- Mechanism: `data-set="cinza"` on `<html>`; all new CSS is scoped to it. No attribute means the current set.

## Acceptance
- AC1: with the current set, token values and component styles are the same as before.
- AC2: the cinza set passes the strict contrast rules of `design.md §7` in light and dark.
- AC3: the choice survives reload; the URL parameter wins over the saved choice.
- AC4: the existing check sections still pass.

## Trial sets (added 2026-12-12, not decided)
Two more sets, to compare where green sits under the 60-30-10 heuristic. Same mechanism and acceptance criteria as above; `cerrado` stays unchanged and default.

| Set | Idea | Main action |
|-----|------|-------------|
| `coral` — "Creme e Coral" | cream page, green as the structural colour | coral |
| `sobrio` — "Grafite e Esmeralda" | neutral page and hero, green only on actions and links | emerald |

Both also make table row buttons quiet (no tonal fill). They add prototype-only tokens (`--pro-cta*`, `--pro-hero*`); their MudTheme mapping is decided only if a set is chosen.

### How to test
- Open `v5/index.html?tema=coral` or `?tema=sobrio`, or use the palette button. `identity/catalog.html` takes the same parameter.
- Compare with `?tema=cerrado` on Home, Quem somos, Colaborar and admin Inscrições, in light and dark, on a phone and a wide screen.
- Judge: is the main action found first on each screen; do status chips and the selected menu item still read as different from buttons.
