# Design-system audit of prototype v4, with an identity verdict (2026-12-04)

Item: `design-system-audit-of-prototype-v4-and-identity-verdict`. Scope: `Docs/Benchmark/prototype/v4/` and the identity board (`identity/manual.html`, brand board v1.1). `comparisonShots/` was deliberately ignored. Companion page: `identity/catalog.html`, which shows the proposed system in real PROAME cases.

> **Superseded in part (2026-12-05):** Helder opened the identity to full redefinition. The v1.2 "fix and enhance" proposal (§ 2–3, § 10 items 1–4) is replaced by **Identity 2.0 "Cerrado"**, see the addendum at the end of this file. The findings (§ 4–7) still stand; 2.0 is the answer to them.

Method: Playwright on the Pages build, 18 routes × light/dark × 1280/390. Computed styles were read with `browser_evaluate`, contrast was computed (WCAG 2.x formula), and `v4/styles.css` got a static pass. MudBlazor mapping used the MudBlazor MCP. **Version note:** the MCP serves MudBlazor **9.5.0** while `Directory.Packages.props` pins **9.14.0**. The mapping uses only long-standing components and parameters, but each one must be re-checked against 9.14 before coding.

## 1. Summary

**Components reviewed:** 14 | **Issues found:** 21 | **Score: 68/100**

The system is disciplined underneath: no stray hex in components, all text passes AA in both themes, there's a visible focus ring, and no route overflows. The problems are not bugs. They are **hierarchy and character** problems, and most of them trace back to the identity board:

- too many near-identical greens with overlapping roles;
- surfaces so close in value that every card needs a 1 px border (9–13 bordered boxes per page);
- a heading scale that collapses (H2 = H3 = lead = 20 px);
- no warm counterweight, so the pages read as dark, flat and institutional.

**Verdict on the identity: FIX and ENHANCE (v1.2). Do not replace it.** The logo, the brand green family, the Source Sans 3 body and the token discipline are sound. The colour *roles*, the surface model, the type scale and the missing secondary colour are what need to change.

## 2. Identity verdict per area

| Area | Verdict | Evidence | Change in v1.2 |
|------|---------|----------|----------------|
| Logo and logo green `#A8CF45` | Keep | Recognisable. As a fill with dark ink it passes (9.01:1) | Used as **Tertiary**, for the one CTA on the dark band |
| Green family (7 greens: `#166E00`, `#3E9528`, `#035C2B`, `#9ABC26`, `#67BF4D`, `#A8CF45`, lime tints) | Fix | Roles overlap on screen. Lime has two roles (decoration and CTA). On the v4 band the primary CTA is green on green, **1.00:1** against the band | 3 greens with one job each: Primary (actions), Dark (band), Tertiary/lime (CTA on band) |
| Accent B (blue-violet) | Replace | Off-brand (04 synthesis). Already removed in v4, which left **no** secondary colour | New **Secondary terracotta** `#9A4A16` / dark `#FFB68E` for Colaborar and "Novo". It adds warmth (earth, community) and stays AA (6.24:1) |
| Surfaces `#FAFAF3` vs `#EEEEE8` | Fix | Card vs page is **1.11:1**, so a border is forced on every card | Background `#F6F8F1`, Surface `#FFFFFF`, separated by **elevation** (MudPaper `Elevation`), not borders |
| Dark band `#67BF4D` with black ink | Fix | Jarring in the dark theme; the band gets lighter than the content | Band uses the Dark green in both themes (`#035C2B` / `#0F3A1E`), white ink, 8.17:1 |
| Typography: Fraunces + Source Serif 4 + Source Sans 3 | Fix | Two serifs. The band H1 hard-codes its own family and clamp (`styles.css:377`, `:382`). H2/H3 are 20 px, equal to the lead; admin H1 30 px | **One serif** (Source Serif 4) for H1–H3 only. Fraunces is dropped. Sans 600 for H4/H5 and all of admin. New scale below |
| Appbar (solid green) | Fix | Heavy; competes with the band and the primary buttons | White appbar (Surface) with a hairline. Green is kept for actions and the band |
| 60/30/10 | Fix | Green dominates every layer; no 10 % accent | 60 neutral surfaces / 30 greens / 10 lime + terracotta |
| Semantic colours (success, warning, error, info) | Keep | AA in both themes | Kept. Info blue is an open decision (§ 8) |

## 3. v1.2 proposal (tokens named after MudTheme slots)

### Palette

| MudTheme slot | Light | Dark | Use | Contrast |
|---------------|-------|------|-----|----------|
| `Primary` | `#166E00` | `#67BF4D` | Buttons, links, selected states | 6.43:1 on white |
| `Dark` (band) | `#035C2B` | `#0F3A1E` | Hero and page bands, white ink | 8.17:1 |
| `Tertiary` | `#A8CF45`, ink `#1A2400` | same | The single CTA on the band | 9.01:1 ink; 4.54:1 vs band (non-text ≥ 3) |
| `Secondary` (new) | `#9A4A16` | `#FFB68E` | Colaborar, "Novo" badges, warm highlights | 6.24:1 |
| `Background` | `#F6F8F1` | `#121410` | Page | — |
| `Surface` | `#FFFFFF` | `#1C1F1A` | Cards, appbar, dialogs (elevation 1/4/8) | — |
| `LinesInputs` | `#73796E` | `#8D9387` | Field outlines | 4.48:1 vs card (non-text ≥ 3) |
| Success / Warning / Error / Info | unchanged | unchanged | Status chips, alerts | AA |

### Typography (MudTheme `Typography`)

| Role | Size | Family / weight |
|------|------|-----------------|
| H1 | clamp(2.25rem → 3.25rem) | Source Serif 4, 600 |
| H2 | clamp(1.75rem → 2.25rem) | Source Serif 4, 600 |
| H3 | 1.5rem | Source Serif 4, 600 |
| H4 | 1.25rem | Source Sans 3, 600 |
| H5 | 1.125rem | Source Sans 3, 600 |
| Lead (Subtitle1) | 1.125rem | Source Sans 3, 400 |
| Body1 | 1rem | Source Sans 3, 400 |
| Caption | 0.875rem | Source Sans 3, 400 |

Admin uses sans only (H4/H5 as page titles), which fixes the dashboard H1 < H2 inversion.

### Shape, spacing, targets

- **Radii:** input 4, button/chip 8, card 16, dialog 28 (`LayoutProperties.DefaultBorderRadius` = 8, per-component overrides via `Class`/theme).
- **Spacing:** 4 px base (MudBlazor spacing unit), so only multiples of 4.
- **Targets:** 48 px minimum for every interactive element, including table row actions.

## 4. Naming consistency

| Issue | Where | Recommendation |
|-------|-------|----------------|
| Duplicate component rules | `.status-chip` (`styles.css:334`, `:780`), `.step-count` (`:429`, `:784`), `.alert-info` (`:651`, `:655`) | One rule each. In the app these become `MudChip`/`MudAlert` with theme colours, so the duplication must not be carried over |
| Token names don't say the role | `--brand`, `--brand-deep`, `--lime`, `--primary` used interchangeably | Name tokens after MudTheme slots (`Primary`, `Secondary`, `Tertiary`, `Dark`, …) |
| Band headings bypass the scale | `.hero-band h1`, `.page-band h1` set their own family and clamp | Bands use the H1 token. No local font declarations |
| Status wording | "Status" vs "Situação" (05 open item) | Pick one per meaning: "Situação" for a state |

## 5. Token coverage

| Category | Defined | Hard-coded values found |
|----------|---------|-------------------------|
| Colours | Full light/dark set | **0** stray hex outside theme blocks. Gap: no card elevation token, no secondary role |
| Spacing | Partial scale | Mixed rem values; not all on a 4 px grid |
| Typography | 2 serif + 1 sans families, sizes partly tokenised | 2 local family/size overrides (band H1s); collapsed H2/H3/lead |
| Elevation | None | Borders stand in for elevation on every card |

## 6. Component completeness

| Component | States | Variants | Docs | Score | MudBlazor target |
|-----------|--------|----------|------|-------|------------------|
| Button | ✅ | ⚠️ no secondary/warm, inverted CTA on band | ⚠️ | 6/10 | `MudButton` Filled/Outlined/Text, `Color` |
| Text field | ✅ masks, errors, blur validation | ✅ | ⚠️ counter sits above the hint | 8/10 | `MudTextField` `HelperText`, `Counter`, `Mask` |
| Segmented picker | ✅ keyboard to re-test | ✅ | ⚠️ | 7/10 | `MudToggleGroup` / `MudToggleItem` |
| Checkbox / radio | ⚠️ 24 px boxes (label is the target) | ✅ | ⚠️ | 7/10 | `MudCheckBox`, `MudRadioGroup` |
| Card | ⚠️ bordered only | ❌ no elevation levels | ❌ | 4/10 | `MudCard` / `MudPaper` `Elevation` |
| Status chip | ⚠️ plain text in admin lists | ⚠️ | ❌ duplicated rule | 5/10 | `MudChip` `Color`, `Variant` |
| Table → mobile cards | ✅ | ✅ | ⚠️ | 8/10 | `MudTable` / `MudDataGrid` with breakpoint |
| Dialog | ✅ closes on route change (v4) | ✅ destructive | ✅ | 9/10 | `MudDialog`, `MudMessageBox` |
| Alert / notice | ✅ | ⚠️ info blue | ⚠️ duplicate rule | 7/10 | `MudAlert` `Severity` |
| Empty state | ❌ placeholders only | ❌ | ❌ | 3/10 | `MudPaper` + icon + text + action |
| Loading | ❌ none | ❌ | ❌ | 2/10 | `MudSkeleton`, `MudProgressCircular` in buttons |
| Hero / page band | ✅ | ⚠️ CTA hierarchy inverted | ⚠️ | 6/10 | `MudPaper` with `Dark` background |
| Nav / sidebar | ✅ grouped, persistent | ✅ | ✅ | 8/10 | `MudNavMenu`, `MudNavGroup`, `MudDrawer` |
| Stepper | ⚠️ text-only indicator | ⚠️ | ⚠️ | 6/10 | `MudStepper` |

## 7. UX layer: findings

Root cause: **I** = identity, **S** = system, **P** = page.

| # | Sev | Route | Viewport / theme | Evidence | Root | Recommendation |
|---|-----|-------|------------------|----------|------|----------------|
| 1 | High | Home | all | Primary CTA green on green band, 1.00:1 vs band; the secondary looks stronger | I | Lime Tertiary CTA (9.01:1 ink) on the Dark band; outlined white as secondary |
| 2 | High | all | all | Card vs page 1.11:1, 9–13 bordered boxes per page | I | Elevation surfaces (catalog "Por que mudar" pair 2) |
| 3 | High | all | all | H2/H3 computed 20 px = lead; admin H1 30 px | S | v1.2 type scale |
| 4 | High | Home, O que temos | all | No photos or icons; placeholder blocks | P | Card media slot + service icons (catalog case 1) |
| 5 | Medium | all | dark | Band `#67BF4D` + black ink feels lighter than the content | I | Dark green band in both themes |
| 6 | Medium | all | all | No warm colour; Colaborar looks like any other form | I | Secondary terracotta |
| 7 | Medium | admin | all | Solid green appbar competes with actions | I | White appbar |
| 8 | Medium | admin Painel | all | KPI tiles: no icon, no link affordance | P | KPI as links with icon and chevron |
| 9 | Medium | admin lists | all | Statuses in plain text; stray "·" separators | S | `MudChip` per status |
| 10 | Medium | admin Projetos/Editais | all | "Editar" links 22–23 px tall | S | 48 px row actions |
| 11 | Medium | Quem somos | all | "Ir para os contatos" 22 px | P | 48 px link target |
| 12 | Medium | Home | all | "Nossa missão" card repeats the hero | P | Remove or merge |
| 13 | Medium | Home, Acessibilidade | 390 | Page heights 4252 / 5669 px | P | Fewer cards, tighter sections |
| 14 | Medium | Projeto | all | Step indicator is text only | S | `MudStepper` header |
| 15 | Low | Projeto | all | Photo caption duplicated | P | One caption |
| 16 | Low | Projeto | all | Contact labels unclear (phone vs e-mail preference) | P | Contact-preference toggle (catalog case 2) |
| 17 | Low | Projeto | all | Counter above the hint | S | `HelperText` left, `Counter` right, below the field |
| 18 | Low | all | all | Footer heavy | P | Fewer columns |
| 19 | Low | all | all | No loading states | S | Skeletons + button loading |
| 20 | Low | all | all | No empty states | S | Empty-state pattern |
| 21 | Low | styles.css | — | 3 duplicate rules, 2 local font overrides | S | Clean before porting |

## 8. Keep list

Signup guidance (CadÚnico explained, CRAS pointer, masks, specific errors, phone **or** e-mail) · LGPD handling (consent version, masked CadÚnico, CSV warning) · grouped persistent admin sidebar · AA contrast in both themes · visible focus ring · two-column project page · dialog closes on route change · token discipline (0 stray hex) · no overflow at 390 · single status control per edital · guided project editor.

## 9. Priority actions

1. Adopt the v1.2 colour roles: band = Dark, lime = band CTA only, white surfaces with elevation, white appbar.
2. Apply the v1.2 type scale (one serif, sans for admin).
3. Add the missing component states: chips for statuses, empty states, skeletons, 48 px row actions.
4. Page passes: photos/icons on cards, drop the duplicate mission card, KPI links, stepper header.
5. Remove the duplicate CSS rules before anything is ported to MudTheme.

## 10. Open decisions for Helder

1. Adopt the **terracotta Secondary** (`#9A4A16` / `#FFB68E`)?
2. **White appbar** instead of green?
3. **Drop Fraunces** and keep only Source Serif 4?
4. **Info blue**: keep it as a semantic colour, or switch to a neutral notice?
5. When to **promote v1.2** into `identity/manual.html` and a v5 prototype. `manual.html` is unchanged until you approve.
6. The MudBlazor MCP serves 9.5.0, not 9.14.0. Accept re-checking against 9.14 at coding time, or find a 9.14 source.

## Verification of `identity/catalog.html`

Checked with Playwright on the GitHub Pages build (commit e457b55), 2026-12-04.

| Viewport / theme | Text nodes checked | Contrast < 4.5:1 | Horizontal overflow |
|------------------|--------------------|------------------|---------------------|
| 1280 light | 364 | 0 | 0 |
| 1280 dark | 364 | 0 | 0 |
| 390 light | 349 | 0 | 0 |
| 390 dark | 349 | 0 | 0 |

- **Network:** no requests outside the origin. The fonts loaded are Source Sans 3 and Source Serif 4 600.
- **Keyboard:** Tab shows a 3 px solid primary outline with a 2 px offset (`:focus-visible`).
- **Console:** 0 errors, 0 warnings.
- **Targets:** two were under 48 px and are fixed in the follow-up commit:
  - the appbar logo link (96×36, 49×36 at 390), now 48 px tall;
  - the skip link (26 px tall when focused), now 48 px tall.

  The inline consent text link is exempt (WCAG 2.5.8 inline exception).
- **Ruled out as measurement artefacts:**
  - early contrast readings of about 1.2:1 came from the script misparsing `color(srgb …)` values; fixed by normalising colours through a canvas;
  - dark-theme readings of about 3.3:1 taken right after the theme toggle came from the colour transition still running; a re-run gave 0 failures.

## Addendum: Identity 2.0 "Cerrado" (2026-12-05)

Helder authorised dropping, replacing or recreating anything that would work better. With that freedom, v1.2's "fix, don't replace" verdict was too timid: it kept a cream-and-serif look that reads as a generic generated site, and it kept five greens. `identity/catalog.html` now shows **2.0** instead of v1.2. `identity/manual.html` and the v4 prototype stay unchanged until Helder approves.

**Concept.** The Cerrado around Gama: deep forest green (Mata), the logo's lime (Broto), the yellow ipê flower (Ipê). One job per colour.

| Area | Verdict | 2.0 decision | Why |
|---|---|---|---|
| Colour roles | Replace | Light: Primary Mata `#0E4D2C` (9.9:1 on white); Secondary Ipê `#F2C230` with ink `#2B2100`; Tertiary Broto `#A8CF45` with ink `#16300A`, used as a fill. Dark: Primary Broto, Warning Ipê. The info blue and blue-violet accent are dropped. | Fixes the overlap of the five greens (§ 2). The logo green finally shows at scale, as a fill with dark ink (CLAUDE.md rule). Ipê gives the warm counterweight the audit found missing. |
| Surfaces | Replace | White background; `#EEF5E0` leaf bands; groups separated by space, not borders | Removes the "border on every card" look (9–13 boxes per page). |
| Type | Replace | Bricolage Grotesque (titles, 500–800) + Atkinson Hyperlegible Next (body, 400–700), self-hosted variable WOFF2, OFL | Atkinson was designed for low vision (I/l/1 distinct). Trade-off: its zero is always slashed. Tested `zero`, `ss01`–`ss05`, `cv01`, `cv02` and `salt`, and none gives a plain zero. The slash is a legibility feature here, not decoration. Bricolage carries the voice without a serif. Fixes the collapsed heading scale with a real ramp. |
| Shape | Replace | Radii 12 fields / 20 cards / 32 bands and dialogs / pill buttons | The radius now signals size and importance. |
| Mobile nav | Replace | Bottom navigation (Início, Projetos, Colaborar, Transparência) | All four destinations are visible and within thumb reach. |
| Home | Recreate | Open signups first, one featured project, the rest as a list | Visitors come to find a place on a project. |
| Signup (mobile) | Recreate | One question per screen, then review with the LGPD consent version, then a protocol number | The form used to start about 2,500 px down the page. |
| Admin dashboard | Recreate | "Hoje": to-do list with the action button on each row | Shows what to do next instead of counts. |
| Project editor | Enhance | Live preview of the form; on mobile, an "Editar / Ver como fica" toggle | The admin sees the question as the family will. |
| Pages editor | Replace | Blocks (title, text, image, button) instead of a textarea | The team can change pages without breaking the layout. |
| Kept | Keep | Logo, CadÚnico/CRAS guidance, masks, specific errors, phone or e-mail, LGPD handling (consent version, masked CadÚnico, export warning), grouped admin sidebar, focus ring, AA in both themes, 48 px targets | Already worked (`04-claude-synthesis.md`). |

**MudBlazor fit.** Every catalog component names its MudBlazor component (MudButton, MudChip, MudTextField, MudToggleGroup, MudCheckBox, MudAlert, MudProgressLinear, MudSkeleton, MudDialog, MudTable with breakpoint cards, MudNavMenu, plus a custom bottom bar built from MudPaper + MudButton). The tokens are named after MudTheme palette slots, so they map 1:1 to `PaletteLight` / `PaletteDark` in `ProameTheme.cs`. Same 9.5 vs 9.14 caveat as above.

**Open decisions for Helder (replace § 10 items 1–4):**
1. Approve 2.0 as the direction for a v5 prototype, or ask for changes.
2. Bottom navigation on mobile for the public area (admin keeps the drawer).
3. One question per screen for the signup form on mobile (desktop keeps the full form).
4. Once approved: promote 2.0 into `identity/manual.html`, then a new CLAUDE.md palette reference. This changes the "palette reference" line, so it needs an `amend:` commit.
