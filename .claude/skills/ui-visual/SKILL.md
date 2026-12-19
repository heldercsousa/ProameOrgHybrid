---
name: ui-visual
description: Use before any PROAME change that alters how something looks - colour, palette, theme set, layout, spacing, typography, shape or component appearance - in the prototype, the catalog or Proame.UI. Do not use for changes with no visual effect (logic, data, tests, wording only).
---

# Visual changes

The rules live in one place each. Read them there before editing; do not copy them here.

- Central rules: `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/design.md`, §3 (constraints, including §3.1 colour palette) and §7 (verification).
- Visual reference: `Docs/Benchmark/prototype/identity/catalog.html`.

## Order (enforced by `.claude/scripts/design-gate.py`)

Work on the latest Opus and start in plan mode. Before the first edit to a prototype file or a `Proame.UI` `.razor`/`.css`/theme file, this session must:

1. Read the catalog and find the pattern and its `data-pattern` name. If it is missing, decide it and write it into the catalog first, with a new `data-pattern` name. The screen element carries the same name (v5: `js/patterns.js` or a `pattern:` option); the hook denies names the catalog lacks.
2. Read `design.md` §3.
3. Run this skill.
4. Query Context7 for the Material Design 3 guidance.
5. Query the MudBlazor MCP for the component.
6. Run `design:design-system`, `design:design-critique` or `design:accessibility-review`.

Then audit every sibling that uses the same pattern, change them together, and verify with the `ui-verifier` agent.
