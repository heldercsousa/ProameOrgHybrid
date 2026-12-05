# Plan — PROAME prototype v4 (v3 identity + v2 strengths + reworked forms)

## Context
The UX review (`Docs/Benchmark/prototype/ux-review/01–04`, commit 3b1dc79) found v3 the better base but with real problems: a 5000 px (desktop) / 8850 px (mobile) project editor, a radio-list single picker, a signup form that starts ~2540 px down on mobile, a blue-violet default accent, a "Protótipo" pill covering content, and an admin dialog that may stay open across pages. v2 has strengths worth borrowing. Helder wants these applied in a new **v4**, with **v3 left untouched**, and the v3 visual identity kept consistent.

This is a prototype task (static HTML/JS). No production code. The prototype approval gate still applies: v4 goes to stakeholders for approval before any real feature coding.

## Decisions for Helder
1. **Keep using the design skill/tools?** Recommendation: **freeze the v3 tokens as the design system and stop using generative design skills to invent identity.** Evidence: the v3 tokens (styles.css lines 1–165: cream surfaces, `#166E00` primary, lime as fill only, Source Serif 4 / Source Sans 3, flat borders) are the part reviewers rated well. The cons came from execution choices: the blue `--tertiary: #3755C5` default (styles.css:31), reviewer tooling left visible, and admin-autonomy rules exposed in full (rendering, not identity). I cannot prove which tool caused which. For v4 use skills only as checkers (`design:accessibility-review`, `design:design-critique`) plus Playwright screenshots after each step, not to restyle.
2. **Scope:** do all items below in v4. Order: foundation → fixes → admin wizard → public signup → v2 borrows → verify.

## Approach

### A. Create v4 from v3 (foundation)
- Copy `Docs/Benchmark/prototype/v3/` → `v4/` (v3 untouched). Keep `../assets/` shared; do not copy it.
- Replace the `proame-v3-` storage-key prefix with `proame-v4-` in: `app.js` (7–12, 307, 446), `admin-shell.js` (10–13, 22, 114), `forms.js` 29, `pages-admin-projects.js` 10–11, `pages-a11y.js`, `index.html` pre-paint script (20, 34–38; must mirror `app.js`), `pages-admin-inbox.js`, `pages-admin-system.js`. Update `<title>` suffixes and add a v3 link in the version links (`app.js` ~471).
- Update `v4/DESIGN.md`, `HANDOFF.md`, `BUILD-TASKS.md` for v4. Register every new `Docs/` file in `Proame.sln` in the same commit (hook auto-registers files made via Write; verify for copied files).

### B. Fixes carried over from the review
1. **Dialogs vs route change:** in `app.js` `hashchange` handler (~732) also close any open `<dialog>` (admin dialogs in `pages-admin-inbox.js` ~179–251, `pages-admin-projects.js` ~552–703, `pages-admin-system.js` ~490–512). First reproduce the privacy bug with Playwright on v3 to confirm.
2. **Accent:** make brand green the only accent; remove the blue `--tertiary` default (`styles.css:31`, dark `:90`) and the accent switch (`app.js` ~285–304, options A/C rules at `styles.css` 109–112). Keep a green-derived tertiary that meets AA.
3. **Reviewer leftovers out of the stakeholder view:** hide the "Protótipo" pill/panel (`app.js` ~445–540) behind `?revisao=1`; remove "Restaurar dados de exemplo" from the dashboard (`pages-admin.js` ~135, 172) into settings behind the same flag; drop the login note "qualquer código é aceito" from default view.
4. **Colaborar consent:** new consent text with no CadÚnico/address (`forms.js` consent block; `data.js` consent versions).
5. **Editais:** one state control per edital (`pages-admin-system.js`), fix the 385 vs 375 overflow at 390 px.
6. **Misc:** admin header on one row at 390 px; login show-password toggle and plain-language 2FA copy; heading sizes consistent (dashboard H2 ≤ H1); 44 px minimum tap targets for checkboxes, radios and "Editar" links (use the `--target` token); per-field validation on blur; Telefone error clears on correction; Home and `/projetos` use the same project order.

### C. Admin project editor → guided steps (replaces the 5000 px page)
Source: `pages-admin-projects.js` S13 (`editorHtml` 420, `builderHtml` 403, `builderItemHtml` 371, `bindEditor` 762, `save` 467–531). Reuse `ProameFieldRules`, `ProameForms.fieldHtml`, `validate`, `persistProject`.
- **Steps (one aspect each):** 1 Informações (tipo, título, descrição, local) · 2 Datas e vagas (intervals, status) · 3 Fotos · 4 Formulário de inscrição (field builder) · 5 Revisar e publicar (full preview + summary + publish).
- **Chrome:** clickable stepper at top ("Passo 2 de 5"), sticky bottom bar with **Anterior / Próximo** and a **Salvar rascunho** button always visible. Validation runs on Próximo; steps with errors show a marker; the existing `errorSummary` is reused.
- **Field builder (step 4), borrowing v2:** compact one-line field rows (label, type, required toggle), tap to expand details; "Respostas" (options) expander inline; fill rules (`rulesHtml`, 97) moved into an "Avançado" expander per field with plain labels. Locked fields (Nome, Endereço, Telefone, CadÚnico) stay as fixed chips. Sticky live preview only in this step on desktop; on mobile a "Ver prévia" button.
- **Edital form:** single-card form borrowed from v2.
- Target: no step taller than ~2 screens at 390 px.

### D. Single-choice picker (replaces the radio list)
Renderer: `forms.js` `choiceHtml` (185–218). Seed data: 3–6 options (`data.js` 313, 336, 377; collab `perfil` in `pages-public.js` 28).
- **2–4 short options:** segmented chips (large tappable buttons, wrap on mobile, `role="radiogroup"` with arrow-key support and 44 px targets).
- **Options with descriptions:** keep `choice-card` grid.
- **5+ options (Automática threshold lowered from >6 to >5):** dropdown.
- Admin "Exibição" setting keeps Automática / Botões / Lista; label "Botões" renders segmented chips.

### E. Public subscribe form → short guided flow
Source: `forms.js`, `pages-public.js`, project page. Keep LGPD behaviour (consent version, CadÚnico help + CRAS pointer, masks, phone-or-e-mail).
- **Layout:** on desktop, a sticky card beside project details. On mobile, a sticky "Inscrever-se" bar near the top that scrolls to / opens the form, so it no longer starts ~2540 px down.
- **Steps (3):** 1 Quem é você (nome, telefone ou e-mail) · 2 Sobre você (endereço, CadÚnico with inline help, project custom fields) · 3 Confirmar (summary, consent, submit). Progress "Passo 2 de 3", Voltar/Continuar, answers kept when going back.
- Specific per-field error messages on blur; no junk values accepted (min lengths, CadÚnico 11 digits).

### F. v2 strengths applied inside v3's identity
- Bolder green hero band with a large display heading, in **Source Serif 4** (no slashed zero); lime stays a fill with dark ink (`#166E00` band, AA verified).
- Compact field rows and inline expanders (C), single-card edital form (B5/C), plain pt-BR copy pass over admin labels ("Regras de preenchimento" → "Avançado").
- Not borrowed: v2 fonts (Bricolage/Atkinson), v2 hamburger-only admin menu, dark-by-default.

## Critical files (all under `Docs/Benchmark/prototype/v4/` after copy)
`styles.css`, `app.js`, `index.html`, `forms.js`, `field-rules.js` (reuse only), `pages-public.js`, `pages-admin-projects.js`, `pages-admin-system.js`, `pages-admin.js`, `data.js`, `DESIGN.md`, `HANDOFF.md`, `BUILD-TASKS.md`; `Proame.sln` registration.

## Execution notes
- One subagent per step in sequence (token economy): A+B, then C, then D+E, then F; each ends with a commit (`feat(prototype-v4): …`) and the Co-Authored-By trailer. Incremental: edit one file → check in browser → next.
- Prototype work is `Docs/` only, so the worktree rule for `.cs/.razor` does not apply.
- Leave `.claude/settings.json` and `comparisonShots/` out of commits.

## Verification
- Serve/open v4 (GitHub Pages URL after push, or a local static server if permitted) and drive with Playwright at 1280 and 390 px.
- Checks: editor step heights; Anterior/Próximo/Salvar flow and validation per step; signup flow incl. back navigation and consent; segmented picker keyboard use; dialog closes on hash change (regression for the Opus finding, confirmed first on v3); no horizontal overflow on all routes; no blue accent; no reviewer chrome without `?revisao=1`; contrast/focus with `design:accessibility-review`.
- Compare v4 vs v3 screenshots; v3 folder diff must be empty (`git diff --stat Docs/Benchmark/prototype/v3`).
- Write `v4/…` review notes into `ux-review/05-v4-check.md` (registered in `.sln`).
