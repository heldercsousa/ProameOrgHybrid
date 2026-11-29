# Plan — Identity review, then prototype v3 redesign with full v1/v2 parity

## Context
Helder reviewed v3 (commit cffba72) and found three problems:
- many forms are missing;
- the footer is less usable than in v1 and v2;
- the design tools were not used strategically. Only `frontend-design`, `design-critique` and automated axe were used.

He asked for two phases, in order:
1. **Phase 1:** review the visual identity first. Earlier decisions may be wrong.
2. **Phase 2:** redesign v3, using every suitable design tool in the right order.
   - Keep every feature from v1 and v2.
   - Demo the identity options in v3 where that is pragmatic.
   - Tool best practices have the final word.
   - An Opus reviewer (medium effort) gates the work before it is applied.

Any constructive work is pre-approved. Commit, push and fast-forward main often.

Parity evidence comes from the Explore inventory:
- v3 has 3 of 18 screens.
- It has no collaborator form, no Transparência, no login, and no admin screen other than Inscrições.
- The footer has a wrong `tel:` target, social channels that are not links, no WhatsApp, no copy buttons, no `#contato` target, no admin link and no version number.
- `v3/data.js` is identical to v2's, so all the seed data is already there.

## Phase 1 — Identity review (before any v3 work)
Inputs:
- `manual.md`, `findings.md` and `accent-options/` in `Docs/Management/cross-cutting/visual-identity-manual-brand-guidelines/`;
- the logo in `Docs/Benchmark/prototype/assets/logo/`;
- the identity audit report (Explore agent). **Its findings are applied verbatim here.**

### Audit verdicts (identity audit, sources: visual-design SKILL and refs, frontend-design SKILL, logo pixel sampling)
Decisions made in error, to be corrected in manual v1.1:
1. **Primary as text fails AA in MudBlazor.** The single `Primary` slot also colours links, Text/Outlined buttons, tabs and labels, and `#3E9528` gives about 3.6:1 there. Fix: `Primary = #166E00` (MCU tone 40) with **white** ink. `#3E9528` becomes a `brand`/decoration token used for the logo, illustrations and large fills. This also fixes the mixed white-logo / black-nav header. Deep logo green `#035B2B` (about 27% of the logo, never documented) is recorded as `brand-deep`.
2. **Lime `#A8CF45` was the v1 seed, not a measurement.** The logo measures about `#A0C020`–`#B0C020`. Re-measure, record the method, and keep the role (fill only, dark ink). Forbid `Color.Secondary` in Text and Outlined variants.
3. **Options are shown as seeds, not as the colours that ship.** Show the real light fill, dark fill and container for each option.
4. **Option C is olive, not amber.** It also collides with the warning colour. Rebuild it with harmonize off at hue ~55–65°, then contrast-check.
5. **Option A drifts toward pink.** Pin the raw hue at ~300° so it reads as a true purple.
6. **Wrong figure in the findings.** B's hue distance is **135°**, not 150° (`findings.md:83`).
7. **B was chosen autonomously, against the process and visual-design `SKILL.md:203-206`.** Mark it "provisional — unconfirmed" and offer A, B and C equally in v3. Only Helder confirms.
8. **Info reuses the accent colour.** Give Info its own colour, and decouple Warning from C. Success `#0E5300` is too close to the brand greens: evaluate teal.
9. **Fonts.** Self-host latin-subset woff2 instead of the Google CDN (LGPD: user IPs go to Google; also needed for offline use), drop unused weights, and add `font-display:swap`. Fraunces is a known AI tell (frontend-design `SKILL.md:39`), so v3 gets a heading-font A/B (Fraunces vs Source Serif 4), for Helder to decide. Close open item 4 (pt-BR glyphs) with one render.
10. **MudBlazor mapping.** Use rem typography with CSS `clamp()` for mobile (MudBlazor has no breakpoints), map `Body2` and `Subtitle2`, and fix desktop H1–H3 to the 1.25 scale. Give full `PaletteLight`/`PaletteDark`/`Typography` C#, verified with the MudBlazor MCP (version from `Directory.Packages.props`). Add a `DefaultBorderRadius` note and a surface ↔ Background/Surface glossary.
11. **Copy and consistency.**
    - The error copy relies on colour alone. Change it to "Confira os campos marcados", and add a plain-language rule (explain "edital").
    - Fix the self-contradictions: the §7 card mixes three colour groups, and the chips use accent in the manual but neutral in v3.
    - Make the reversed-logo-on-green rule explicit.
12. **Missing sections.** Brand-name usage, iconography, state tokens (hover, pressed, focus), single-colour and print logo, templates (social, WhatsApp, edital PDF, certificate), co-branding, and governance/versioning. Imagery gains: strip EXIF/GPS, images ≤ 150 KB, never show documents or CadÚnico.
13. **Needs evidence, left open for Helder:** 60-30-10 (measure in v3), logo minimum sizes (real phone), warm accent vs the political reading of Brazil-flag green and yellow, Fraunces legibility for low-literacy readers.

Keep: neutrals (with the mandatory 1 px card border), Source Sans 3 body (16 px, consider 17 on phones), dark-mode values (desaturate lime slightly), the 4 px grid and the LGPD imagery rules.

### Steps
1. Re-run the generator (`accent-options/gen-accent-options.mjs`) with the new primary, the rebuilt A and C, and separate Info, Warning and Success.
   - Write the output to `accent-options/index.html`.
   - Hand-merge it into `identity/index.html`, keeping the manual link.
   - Use the self-hosted fonts in `Docs/Benchmark/prototype/assets/fonts/`.
2. Skipped tools, in order:
   1. `design:design-system`: token audit for naming, completeness (states, elevation, shape, motion) and the MudTheme mapping.
   2. `ux/visual-design`: hierarchy and typography.
   3. `design:accessibility-review`: contrast on every pair × 2 modes × 3 options, axe on the pages.
3. Write `manual.md` v1.1 with a change log, plus `findings.md` corrections and the brand board. Record it in `changes/2026-11-28-identity-review/README.md`, because v1.0 has shipped.
4. Commit, push, and fast-forward main.

## Phase 2 — v3 redesign (tools in order)
| # | Tool | Output |
|---|------|--------|
| 1 | `teslasoft ux/interaction-design` + Nielsen pass, plus `ux/information-architecture` | `v3/DESIGN.md` § Flows and § IA. Sitemap of all 18 screens, nav (adaptive drawer as in v1/v2), footer spec |
| 2 | `design:design-system` | Token audit of `v3/styles.css` against manual v1.1; a token → MudTheme property table |
| 3 | `frontend-design` | Layout and hierarchy direction only. The identity is fixed by the manual |
| 4 | `design:ux-copy` (pt-BR) | CTAs, errors, empty states, LGPD consent, confirmation dialogs |
| 5 | Build (implementor subagent in a worktree, `task/prototype-v3-parity`) | All screens and forms below. MudBlazor mapping table checked component by component with the MudBlazor MCP |
| 6 | `design:design-critique` | Playwright screenshots at 390/768/1280, light and dark, public and admin |
| 7 | `design:accessibility-review` | axe (after animations finish), keyboard, focus order, focus trap in drawer and dialogs, 200 % zoom, 48 dp targets |
| 8 | `design:design-handoff` | `v3/HANDOFF.md`: tokens as MudTheme property names, component states, breakpoints |

**Parity scope.** Everything v1 or v2 shows, rebuilt on the manual:
- **Public:** Início, Quem somos, O que realizamos, and O que temos with type/date/photo filter chips. Projeto detail and signup, with a term dialog showing the version, plus a Turnstile placeholder and an error summary with anchor links. Como posso colaborar, the full offer form with consent. Transparência, with edital download. 404.
- **Admin:** 2-step login with a session gate. Painel. Páginas e contato, with "Testar" links. Projetos list and create/edit, with photos ≤ 1 MB and a new project type. Form-field builder: 10 types, required flag, options, help, reorder, locked base fields and live preview. Inscrições, with a project filter and CSV export including the answers. Ofertas. Editais upload and status, with a dialog when the file is over the cap and the cap configurable in Configurações (spec: admin-configurable). Administradores, including temporary Root. Configurações: SMTP, LGPD term versions, notifications. Auditoria, Ajuda, Novidades.
- **Footer:** at least v1 plus v2:
  - `footer#contato` with `tabindex=-1`;
  - logo, address with a Maps link, and correct phone, WhatsApp and email links, each with a copy button;
  - Instagram and YouTube links with a new-tab note for screen readers;
  - Área do admin link;
  - links to the other versions, the release number with Novidades, and a "Dados fictícios" note;
  - the palette switcher.
- **Identity demo:** an A/B/C accent switch in the footer, plus `?acento=` in the URL. It is a pure token swap of `--tertiary*` from the generated values, with B as the default. Light and dark both work.
- **Fixes:** the theme persistence bug (reload resets to dark); copy says "Modo escuro".

Reuse:
- the v2 logic in `v2/pages-public.js`, `v2/pages-admin.js` and `v2/app.js` (drawer, dialogs, validation, CSV), restyled with v3 tokens;
- the seed in `v3/data.js`;
- `.claude/scripts/sln_nest.py` (or the PostToolUse hook) for `.sln` registration.

Splitting: the build is more than 5 files, so it runs as sequential implementor tasks (one at a time, per CLAUDE.md):
- 5a shell, nav and footer;
- 5b public screens and forms;
- 5c admin screens;
- 5d accent switch and fixes.

Each task commits, pushes and fast-forwards main.

## Governance
- Register the work in the backlog first: `backlog_gen.py register --kind feature --section cross-cutting --target 2026-12 --title "Prototype v3 redesign — parity + tool-guided"`. Phase 1 is a `changes/2026-11-28-identity-review/` note under the identity item, because the manual has shipped as v1.0.
- Before the build (after step 4), dispatch an **Opus reviewer at medium effort** on the Phase 1 output and the DESIGN.md, IA and copy. Apply its findings, then build.
- After the build, a verifier checks the parity checklist against the inventory tables.
- Do not touch `ProameTheme.cs` (a governed theme task, later), `.claude/settings.json` or `critique-admin-390-before.png`.

## Verification
- Run a parity checklist: every row of the inventory (screens, forms, features, footer) marked Y in v3, with Playwright evidence.
- Playwright on a local server at 390/768/1280 × light/dark × accent A/B/C:
  - no horizontal overflow;
  - 0 console errors;
  - axe shows 0 serious or critical issues;
  - keyboard-only walk through signup, offer, login and edital upload.
- Contrast script: 0 failures across all token pairs and options.
- Commit after each task, then `git push origin develop` and `git push origin develop:main` (fast-forward). Check the GitHub Pages `/v3/` URL after deploy.
- At the end: clean up worktrees, task branches and the local server.
