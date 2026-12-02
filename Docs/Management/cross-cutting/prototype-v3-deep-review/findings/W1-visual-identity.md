# W1 - Visual identity review (prototype v3 vs manual v1.1)

Reviewer: W1. Report only; no other repo file was touched. Date 2026-12-02. Scratch scripts and raw data are in the session scratchpad under `review/w1/` (`a.py` parity, `c.py` + `scan.js` contrast, `px.py` pixel mix, `b.py` type/logo, `g.py` glyphs, `h.py` state contrast, `x.py` axe, `contrast.json` raw).

Tool note: the registry skills `ux:visual-design`, `design:design-system` and `design:accessibility-review` were not invoked (`ux:visual-design` is not in this session's skill list). The checks were done directly with Playwright, axe-core and Python against manual v1.1 and WCAG.

## Severity count

| Severity | Count |
|----------|-------|
| Critical | 0 |
| Major | 1 |
| Minor | 10 |
| Helder decision only (no severity) | 2 (W1-12, W1-13) |

## Findings

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|----|------|-------------------|-------------|----------|--------------|-------|
| W1-01 | Logo on dark | Footer uses the full-colour logo (`logo-full@2x.png`) in every theme (`app.js:423`, `data.js:183`). In dark mode it sits on `#1E201C`; the green wordmark has low contrast (seen in render `footlogo_dark.png`). Header is correct (reversed logo). | Manual §2.1 (full colour never on dark surfaces) | Major | Use the reversed logo (`logo-light`) in the footer when `data-theme=dark`. | fix wave |
| W1-02 | Logo minimum size | Header and footer logo render at 107 x 40 px (`.brand img` 40 px high; `app.js:291`, `app.js:423`). Manual proposes 120 px minimum for the full logo; the proposal is itself unverified. Clear space x not measurable (open item 8, master artwork). | Manual §2.2, §11 #4 | Minor | Raise to 120 px wide or lower the manual minimum after a real-phone test. | Helder decision (recommend 120 px) |
| W1-03 | 60-30-10 | Hue-classified pixels from baseline shots (neutral / green / lime / accent / other). Public full page, light, 1280: 94.3 / 4.5 / 0.2 / 0.0 / 1.0. At 390: 92 / 3.1 / 0.3 / 0.5 / 4.2. Above the fold at 1280 (top 900 px): neutral 85-93%, green 6.4-7.8%, accent 0-0.7%. Dark: green 1.9% public, 0.4% admin. Neutral includes text and borders. | Manual §3.2 (rule of thumb, non-authoritative), §11 #3 | Minor | Do not add colour just to hit the ratio. Restate §3.2 as measured guidance, or add brand bands/imagery. | Helder decision (recommend restating the rule) |
| W1-04 | Body size | Root and body are 16 px at 390 and 1280; no 106.25% rule in `styles.css` (`--fs-body: 1rem`). Manual proposes 17 px on phones. | Manual §4.1, §11 #7 | Minor | If approved: `html{font-size:106.25%}` on phones, 100% from 600 px; everything is rem. Re-check overflow at 360 px. | Helder decision (recommend 17 px) |
| W1-05 | Hard-coded values bypassing tokens | `.card-title` is fixed 20/24 px (`styles.css:374-375`); `.error-msg::before` 12 px (`:326`); `150ms ease` literals in `:704`, `:705`, `:781` instead of `--dur-fast` / `--ease`. No hex outside the token block. Reduced motion still works. | Manual §6, §8; CLAUDE.md single token source | Minor | Use the type tokens for `.card-title` and the motion tokens for the switch transitions. | fix wave |
| W1-06 | Chip rule | `.chip` has a transparent fill and `--ink` text (`styles.css:316-320`); manual §3.8 says `surfaceContainer` fill, 1 px outline, `onSurfaceVariant` text. `.chip-accent` is defined and unused in JS. Selected filter (`.chip-btn[aria-pressed=true]`) is correct. | Manual §3.8 | Minor | Give `.chip` the surface fill and `--ink-2` text; remove unused `.chip-accent`. | fix wave |
| W1-07 | State tokens | No `:active` (pressed 10%) on `.btn-outline`, `.btn-text`, `.chip-btn`. `.switch input:disabled` uses opacity 0.5 (`:709`) vs 0.38 on `.btn[disabled]` (`:220`). No `.input:disabled` style. Accent hover/pressed pass contrast in all accents and themes (lowest 5.17:1). | Manual §3.6 | Minor | Add pressed layers, set switch disabled to 0.38, add `.input:disabled`. | fix wave |
| W1-08 | Forced colours | No `forced-colors` handling in `styles.css`. Switch, chips and focus rely on colour only. | WCAG 1.4.11 / 2.4.7 | Minor | Add a small `@media (forced-colors: active)` block. Low priority. | fix wave (optional) |
| W1-09 | Heading sizes off scale | `/colaborar` 1280: h2 renders 24 px, h3 renders 16 px in Fraunces; manual H5/H6 at 16 px are Source Sans. Home h3 renders 24 px via the hard-coded `.card-title`. Selectors not traced individually. | Manual §4.1 | Minor | Style sub-headings with the H5/H6 (sans) classes or step up to H4; keep semantic level. | fix wave |
| W1-10 | Manual scale label | Manual §4.1 is labelled 1.25 but the table steps (20, 24, 30, 36, 44) are about 1.2-1.25. v3 copies the table and clamps correctly (h1 44 px at 1280, 36.29 px at 390; h2 36 / 30.2 px). | Manual §4.1 | Minor | Relabel the manual ("rounded steps") or change the table; no code change. | conflict (docs) |
| W1-11 | tokens.json gaps | Colour parity is exact (see Verified OK) except dark `errorFill`: `#FFB4AB` in tokens.json vs darker `color-mix` 8% hover in CSS. tokens.json has no spacing, shape, motion, focus or accent hover/pressed tokens that `styles.css` defines. | Manual §11 #10 | Minor | Add derived values to the generator, or declare DESIGN.md §5 the source for non-colour tokens. | fix wave (docs) / Helder decision on generator scope |
| W1-12 | Accent A / B / C | All three pass contrast and axe (36 runs, 0 violations). A and B also pass as text; C is a fill only in light mode and carries the warm / political reading (open item 5). Accent footprint is under 1% of pixels, so the choice is low-risk visually. | Manual §3.3, §11 #1, #5 | Decision | A: calm purple. B: blue-violet, current default, works as text and fill. C: warm, fill only, flag-colour risk. | Helder decision. Recommend B. |
| W1-13 | Heading font A / B | `?fonte=a` computes Fraunces, `?fonte=b` Source Serif 4; both load and render (`font_a.png`, `font_b.png`). All three woff2 files cover pt-BR glyphs (ã ç é õ ê à ü º ª, capitals, quotes, dashes, R$): none missing. Fraunces carries an AI-tell risk and unverified low-literacy legibility (open item 6). | Manual §4, §11 #2, #6 | Decision | A Fraunces: warmer, distinctive. B Source Serif 4: sober, predictable. | Helder decision, ideally after a read-aloud test with NGO readers. Lean B unless the NGO prefers the warmer voice. |

Not assessable: imagery (manual §5). The prototype has only `.photo .ph-block` placeholders and no photographs, so photo rules (real people, size cap, EXIF) are untested. Needs real consented photos (open item 12).

## Verified OK

- Token parity: tokens.json vs `styles.css` for accents A/B/C, light and dark, matches on every mapped token (only dark `errorFill`, W1-11).
- Contrast: 126 page / theme / accent combinations, 7,620 text nodes, all public routes and 12 admin routes: no real failure. One transient reading (nav link "Início", 2.62:1, `/quem-somos`, light, accent A) was a hover-transition artefact, not a steady state.
- axe-core (wcag2a, wcag2aa, wcag21aa, wcag22aa): 6 routes x 2 themes x 3 accents = 36 runs, 0 violations.
- Accent hover and pressed pass in all accents and both themes (lowest 5.17:1). Primary hover/pressed 5.40 / 5.17 light, 7.79 / 7.45 dark.
- Reference non-text values: outline on background 4.27 light, 5.87 dark; `line` on background 1.63 (decorative card borders only).
- Brand and lime: no brand or lime text, no brand borders. The only hit is `.badge-lime` ("Novo", `pages-public.js:68`): lime fill with `#161E00` ink at 7.87:1. `.btn-accent` used once (`pages-public.js:94`).
- No hard-coded hex outside the token block in `styles.css`.
- Fonts: Source Sans 3, Fraunces and Source Serif 4 load; both heading fonts switch; headings use `clamp()`.
- Logo: header uses the reversed logo on the appbar in light and on `surfaceContainer` in dark.
- Icons: one family (24 px filled Material-style inline SVG, `viewBox 0 0 24 24`), consistent.
- Motion: `prefers-reduced-motion` handled (`styles.css:454-457`, `:303`, `:734`); measured transition `0s` with reduce, `0.15s` without. Hover 8% / pressed 10% `color-mix` rule applied on filled buttons.
- Disabled buttons use 0.38 opacity.

## Manual §11 open items, status in v3

| # | Status |
|---|--------|
| 1 | Open. All three accents pass; recommend B (W1-12). Helder decision. |
| 2 | Open. A/B switch works (W1-13). Helder decision. |
| 3 | Measured: about 94 / 5 / 0.2, target not met (W1-03). Helder decision. |
| 4 | Open. v3 renders 107 px vs 120 px proposal; unverified on a real phone (W1-02). |
| 5 | Open, only matters if C. |
| 6 | Open, needs Helder and the NGO (W1-13). |
| 7 | Not implemented; body is 16 px (W1-04). Helder decision. |
| 8, 9, 11, 12, 13 | Out of scope for the prototype (artwork, print, templates, photos, NGO wording). |
| 10 | Partly resolved: CSS has spacing, shape, motion and accent state tokens; tokens.json and the generator lack them (W1-11). |
| 14 | Implementor item, not applicable to the prototype. |

## Skill pass (VD/DS/AX)

Run 2026-12-02 after the first pass. Scripts and raw output: scratchpad `review/w1skill/` (`m.py` target sizes and 320 px reflow, `n.py` line measure).

- **VD** `ux:visual-design`: not in the skill list, so read directly: `SKILL.md`, `references/color.md`, `references/typography.md`, `references/design-systems.md`.
- **DS** `design:design-system`: invoked, audit mode (naming consistency, hard-coded values) over `styles.css` and DESIGN.md section 5.
- **AX** `design:accessibility-review`: invoked, WCAG 2.1 AA checklist (target size, reflow at 320 px, focus, contrast already covered by W1 axe runs).

Where a skill disagrees with manual v1.1, the manual wins (W1-20, W1-21). No skill guidance is recommended over the manual.

### New findings

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|----|------|-------------------|-------------|----------|--------------|-------|
| W1-14 | Footer contact links, target size | Playwright (390 and 1280, `/` and `/colaborar`): phone, e-mail, Instagram, YouTube links render 24 px high (132 x 24, 143 x 24, 100 x 24, 81 x 24). Cause: `.footer-grid .contact-value a { min-height: 24px }` (`styles.css:481`) overrides `--target` (3rem). DESIGN.md says targets are at least 48 px (`DESIGN.md:141`, `:477`). | AX WCAG 2.5.5 (44 px) and 2.5.8 (24 px minimum, passes only by the bare minimum); VD SKILL.md Guardrails (target 24 AA / 44 AAA); DESIGN.md A4 | Minor | Give the link row a 48 px hit area (padding or the `.contact-row` min-height already 48) instead of 24 px. | fix wave |
| W1-15 | Copy buttons, target size | `.copy-btn` computed 40 x 40 px (`styles.css:484`, width/height 40px); DESIGN.md 10.3 specifies a trailing 48 x 48 copy button (`DESIGN.md:765`). Seen on every page footer. | AX WCAG 2.5.5; DESIGN.md 10.3, A4; DS token audit (`--target` bypassed) | Minor | Use `var(--target)` for width and height. | fix wave |
| W1-16 | Caption line-height hard-coded | `--lh-caption: 1.43` exists (`styles.css:142`) but the literal `1.43` is repeated on 23 other lines (for example `:325`, `:327`, `:336`, `:386`, `:395`, `:409`, `:414`, `:446`, and the `font:` shorthands at `:292`, `:411`, `:543`, `:605`, `:801`). A change to the token would not reach them. Extends W1-05. | DS audit (hardcoded values); VD design-systems.md (semantic tokens, single source) | Minor | Replace every `1.43` with `var(--lh-caption)`. | fix wave |
| W1-17 | No size, icon or layer tokens | Magic numbers in components: heights 24, 28, 32, 40 px (`:317`, `:321`, `:327`, `:310`, `:484`), icon boxes 16, 18, 20, 24 px (`:275`, `:326`, `:487`, `:474`), logo 107 px (`:469`), panel widths 240, 320 px (`:264`, `:282`). Nine literal `z-index` values (10, 20, 50, 60, 61, 100; grep `z-index` in `styles.css`) with no layer tokens. Token block (`:121-146`) defines space, radius, type and motion only. | DS audit (token coverage: spacing, arbitrary values); VD design-systems.md (component layer, elevation/stacking tokens) | Minor | Add `--icon-sm/md`, `--chip-h`, and `--z-appbar/menu/toast/drawer/skip`. Do after the prototype is approved. | fix wave (optional) |
| W1-18 | Prose measure | Manual 4 requires 66 to 75 characters for body (`manual.md:342`, `:569`). Measured box width (canvas `0` width): home intro `p.mt-3` 1152 px, about 145 ch at 1280; `/transparencia` `li.edital-row` 1152 px, about 145 ch (text 229 to 271 chars). Only `.lead` is capped (`max-width: 60ch`, `styles.css:184`). `/quem-somos` paragraphs are 517 px, about 65 ch, correct. | Manual 4 measure; VD typography.md `## Measure` (45 / 66 / 75 ch) | Minor | Add `max-width: 66ch` to prose paragraphs and edital description text. | fix wave |
| W1-19 | Token naming mix | Names follow three schemes: scale prefixes (`--s1..9`, `--r-*`, `--fs-*`, `--lh-*`, `--dur-*`), bare role words (`--ink`, `--bg`, `--line`, `--surface`) and numeric suffix (`--ink-2`, `--s5`). `--ink-2` stands for M3 onSurfaceVariant; `--r-input` and `--r-badge` are both 4 px. The mapping is documented in DESIGN.md 5 (`DESIGN.md:333-335`), so this is consistency only. | DS audit (naming consistency); VD design-systems.md (semantic names) | Minor | Keep the names (they map to MudTheme in DESIGN.md 5); add a one-line naming convention note to 5 so the RCL port does not invent a fourth scheme. | Helder decision (recommend: document, do not rename) |
| W1-20 | Type scale ratio | VD SKILL.md recommends Perfect Fourth 1.333 (16, 21, 28, 38, 50, 67 px). The prototype uses manual 4.1 (36 to 44 px H1, rounded 1.2 to 1.25 steps, `styles.css:129-134`), which is the authoritative scale. Related to W1-10 (label only). | VD SKILL.md Phase 2; typography.md | Minor | None. Manual wins. | conflict |
| W1-21 | Colour model and layers | VD color.md prescribes an OKLCH primitive ramp (`--primary-50..900`) then semantic then component layers. v3 has hex semantic roles only, generated from `tokens.json` per manual 3 and 8 (HCT / M3 roles). No primitive layer exists in CSS. | VD color.md `## OKLCH Palette Generation`, `## Color System Organization` | Minor | None. Manual wins; contrast is verified by the generator and axe runs. | conflict |

### AX checks that passed (no finding)

- Reflow: at 320 px viewport (200 percent zoom equivalent) `document.documentElement.scrollWidth` = 320, no horizontal scroll on `/`.
- Focus: `:focus-visible` 2 px outline with offset on all interactive classes (`styles.css:190-192`, `:260`, `:274`, `:342`, `:492`, `:528`); contrast already covered by the first-pass axe runs.
- Inputs and checkboxes are 24 px native controls inside 48 px rows (`.check`, `.opt-radio`, `.radio-row`), which pass.
- Text below 14 px: only `sr-only` (13.3 px, not visible).

### Updated severity count

Critical 0 | Major 1 | Minor 18 (10 first pass + 8 new: W1-14 to W1-21, of which W1-20 and W1-21 are manual-wins conflicts with no action) | Helder decision only 2 (W1-12, W1-13) | W1-19 additionally routed to Helder decision.
