# Plan: design-system audit of prototype v4, identity verdict, and a sample catalog

## Context
Helder thinks the prototype still has design/UX problems that the earlier rounds (ux-review 01–05, v4 rounds 1–2) did not fix, and suspects that part of the cause is the visual identity itself (`Docs/Benchmark/prototype/identity/manual.html` + `index.html`, brand board v1.1). Decisions from this session:
- **Target: v4** (`Docs/Benchmark/prototype/v4/`), not v3.
- **Ignore `comparisonShots/`.** It must not influence the findings.
- **Identity is open for change.** The audit decides whether to keep it, fix it, or replace it, and gives reasons.
- **Deliverables:** the audit, plus a sample catalog page that shows the proposed system in different cases.
- Keep what already works. v3/v4 strengths named in `ux-review/04-claude-synthesis.md` (signup form guidance, LGPD handling, grouped admin sidebar, AA contrast, focus ring) are kept unless the audit shows a reason to change them.

## Step 1. Gather evidence (read-only)
1. Serve the prototype root locally (`python -m http.server 8765` from `Docs/Benchmark/prototype`, stopped at the end), as `05-v4-check.md` did. Use Playwright MCP on v4.
2. Routes: every public route (Home, Quem somos, O que realizamos, O que temos, a project page with its signup form, Colaborar, Transparência, Acessibilidade) and every admin route (login, Painel, Projetos + project editor steps, Inscrições, Ofertas, Editais, Páginas, Configurações, Administradores). For admin, set the session in sessionStorage the way `05-v4-check.md` did.
3. Matrix: 1280 and 390 px, light and dark. Save screenshots to the scratchpad. Use `browser_evaluate` to read computed tokens: colours, font families and sizes, radii, spacing, borders, target sizes.
4. Static pass over `v4/styles.css` (and `v4/themes.css` if v4 loads one): count hard-coded hex values outside `:root`/theme blocks, arbitrary spacing and font sizes, and duplicated component styles. Read the files in slices, never whole.
5. Load skills as each lens comes up: `ux:visual-design` (tokens, colour system, type scale), `design:design-critique` (hierarchy, consistency), `design:accessibility-review` (WCAG AA, 48 px targets), `ux:interaction-design` (forms, states, flows), `frontend-design:frontend-design` (aesthetic direction for the catalog). Use the MudBlazor MCP to map every catalog component to a real MudBlazor component or parameter, since the final app is MudBlazor-only and themed through MudTheme tokens.

## Step 2. Audit the identity on its own terms
Test these hypotheses against the evidence. Confirm or reject each one with measured data:
- **Too many greens, unclear roles.** Primary `#166E00`, brand `#3E9528`, brand-deep `#035C2B`, lime `#9ABC26`, dark-primary `#67BF4D`. Are roles distinct on screen, or does the result read as muddy and dark? Also check the gap between CLAUDE.md's logo green `#A8CF45` and the board's `#3E9528`.
- **Accent B (blue-violet / lavender in dark) is off-brand.** Does any accent earn its place, or should the secondary CTA be tonal or outlined primary instead?
- **Surface `#FAFAF3` vs container `#EEEEE8` are almost the same.** The board admits this forces a 1 px border on every card. Does that create the boxy "everything in a bordered card" look and weaken hierarchy?
- **Typography.** Serif display (Fraunces / Source Serif 4) with Source Sans 3: the fit with the brand and the logo's geometric sans, the H1/H2/H3 rhythm on real pages, and the dashboard heading inversion.
- **Proportion 60-30-10.** Measure it on real screens.
- Verdict per area: **keep / fix / replace**. Then an overall verdict. If replace: a new token set (colour roles, type, shape, elevation, spacing, motion), defined as an MD3 / MudTheme palette (PaletteLight/PaletteDark + Typography). Every pair contrast-checked; reuse `tools/palette-gen-v2.mjs` if it fits.

## Step 3. Audit the system (design-system skill format)
In the `/design-system audit` output format: summary + score, naming consistency, token coverage (colours / spacing / typography, with hard-coded counts), component completeness (button, input, select / segmented picker, checkbox / radio, card, chip / status, table → mobile card, dialog, alert / notice, empty state, band / hero, nav / sidebar, stepper) with states, variants and docs scored, then patterns (forms, navigation, data display, feedback). Add a **UX layer** on top of the skill format: hierarchy, scannability, density, empty and placeholder states, mobile flow, copy. Each finding gets severity, route, viewport/theme, evidence (measurement or screenshot path), and a recommendation. Each finding also says whether the root cause is **identity**, **system**, or **page**.

## Step 4. Sample catalog page
`Docs/Benchmark/prototype/identity/catalog.html`: one self-contained page with its CSS inline, so no `.css` file is touched and there is no worktree issue. It shows the recommended system:
- Token sheet (colour roles light/dark with contrast ratios, type scale, shape, elevation, spacing), with a light/dark toggle.
- Components in all their states, each labelled with the MudBlazor component + parameters that implement it.
- **Case panels** for real PROAME situations: home hero + project cards, project page + signup form with errors, Colaborar form, Transparência edital list, empty states, admin Painel, admin table → mobile cards, confirm dialog. Where it helps, a "today (v4)" vs "proposed" pair.
- Uses the existing self-hosted fonts and logo assets in `prototype/assets/`. pt-BR UI text, English code. No external requests.

## Step 5. Write up and register
- Audit report: `Docs/Benchmark/prototype/ux-review/06-design-system-audit.md` (English, short labelled sections, findings tables, priority actions, identity verdict, open decisions for Helder).
- If the verdict changes the identity: add a "v1.2 proposal" note to the audit. Do **not** overwrite `manual.html`, the shipped/provisional board, until Helder approves.
- Governance: register the work first (`python .claude/scripts/backlog/backlog_gen.py register ...`). `.sln` registration of the 2 new `Docs/` files (the hook auto-registers on Write; verify). Commit on `develop` via `/pro-commit` with an `Item:` trailer, push. No `.cs`/`.razor`/`.css` edits.

## Verification
- Catalog opened through the local server in Playwright at 1280 and 390, light and dark: no horizontal overflow (`scrollWidth == clientWidth`), all text pairs ≥ 4.5:1 and non-text ≥ 3:1 (computed in `browser_evaluate`), targets ≥ 48 px, visible focus ring on keyboard Tab, no console errors, no network requests outside the origin.
- Every catalog component names a MudBlazor component that exists (checked with the MudBlazor MCP).
- Every audit finding cites evidence (a measurement or a screenshot path). `git status` is clean after the commit, and the server is stopped.
- `superpowers:verification-before-completion` before reporting done.
