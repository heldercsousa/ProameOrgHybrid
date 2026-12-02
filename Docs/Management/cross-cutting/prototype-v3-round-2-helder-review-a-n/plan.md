# Prototype v3 round 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply Helder's review a–n plus the `/goal` complement to the v3 static prototype so it shows exactly the final app.

**Architecture:** Vanilla HTML/JS/CSS in `Docs/Benchmark/prototype/v3/` (no build step), state in `localStorage` through the existing `S` store in `data.js`. Every task edits the existing modules; no new library. Verification is Playwright (MCP or `browser_run_code_unsafe`) against a local static server, plus axe-core 4.10.2 injected by `browser_evaluate`.

**Sizing:** 12 tasks, each ≤ 5 files and ≤ 2 h; functions to change are named per task, the body is the builder's call (prototype level).

**Tech Stack:** HTML5, ES5-style JS modules already in v3, CSS custom-property tokens in `styles.css`, Playwright MCP, axe-core 4.10.2 (CDN).

**Spec:** `Docs/Management/cross-cutting/prototype-v3-round-2-helder-review-a-n/design.md` (ACs R2-A1 … R2-N3). Identity: `Docs/Benchmark/prototype/v3/DESIGN.md`.

## Global Constraints
- All UI text pt-BR; code and comments English.
- Colours only from `styles.css` tokens; brand `#A8CF45` is a fill with dark ink, never text on light surfaces; WCAG AA contrast; targets ≥ 48×48 for new icon buttons (2.5.8 minimum 24).
- No hard-coded org data outside `data.js` (R2-N3).
- LGPD: CEP/NIS and other beneficiary data never in public pages, URLs, console or logs (R2-L4).
- Theme: no network, no account; storage written only on explicit choice (R2-A4).
- Work only in worktree `.claude/worktrees/v3-round2` on branch `task/prototype-v3-round2` from `develop`; commits carry `Item: prototype-v3-round-2-helder-review-a-n`.
- Every task ends with: 0 console errors at 390 and 1280, no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).

## Review Focus
1. Theme set to Escuro, then OS switches → page must stay dark (only Automático follows the OS). Test in Task 1.
2. Pasting a formatted or over-long phone ("+55 61 99999-9999") into a masked field → mask keeps the last valid 11 digits, no crash. Test in Task 7.
3. Admin lowers the filter threshold to 0 or blanks it → treat as "always show", never NaN / hidden bar. Test in Task 5.
4. Switching collaboration from Outro back to another option with text typed → text kept, field returns to optional, no stale error. Test in Task 6.
5. Copy-fields from a project whose custom fields share keys with the current ones → copied fields get new unique keys, nothing overwritten silently. Test in Task 8.

---

### Task 0: Design direction for the new elements
**Files:** Modify `Docs/Benchmark/prototype/v3/DESIGN.md` (new section "Round 2").
- [ ] Invoke `frontend-design:frontend-design` with the identity in DESIGN.md; write direction for: theme menu, Protótipo floating button + dialog, contact row (icon · text · copy), choice cards, empty states, snackbar. One paragraph + tokens each; map each to its MudBlazor app-target component.
- [ ] Commit `docs(prototype-v3): round 2 design direction`.

### Task 1: Theme menu (R2-A1…A5)
**Files:** `app.js` (header), `admin-shell.js:~196`, `styles.css`.
**Produces:** `themeControlHtml(): string`, `bindThemeControl(root)`, `applyTheme(mode: 'auto'|'light'|'dark')` exported on the shared namespace used by both shells; key `proame-v3-theme` keeps values `auto|light|dark` (absent = auto).
- [ ] Write the Playwright check: button name matches `/^Tema: (Automático|Claro|Escuro)$/`, size ≥ 48; open → 3 `menuitemradio`, one `aria-checked=true`; Esc closes and focus returns; pick Escuro → reload → `data-theme=dark`; fresh profile load → `localStorage.getItem('proame-v3-theme') === null`; `emulateMedia({colorScheme:'dark'})` with Automático flips theme live, with Escuro chosen and scheme light stays dark (Review Focus 1). Same checks on `admin.html`.
- [ ] Run → FAIL (text button present).
- [ ] Implement; remove the text toggle in both shells; icons: `light_mode`, `dark_mode`, `contrast` (auto).
- [ ] Run → PASS; commit `feat(prototype-v3): theme menu with automatic mode`.

### Task 2: Final footer + Protótipo panel (R2-B1…B3)
**Files:** `app.js` footer() ~248-298, `admin-shell.js` (same button), `styles.css`.
**Produces:** `protoPanelOpen()`; panel holds accent radios, font radios, frame checkbox, v1/v2/acessibilidade links, "Simular listas vazias" checkbox (key `proame-v3-empty`, consumed by Task 9), fictitious-data notice. Add `proame-v3-empty` to `KEEP_KEYS` in `admin-shell.js` (and any copy in `pages-admin-system.js`).
- [ ] Check: footer contains none of "Opções do protótipo", "Protótipo 1", "Protótipo 2", "acessibilidade" link, accent/font inputs; button "Protótipo" bottom-left, 16 px offsets; `dialog[aria-modal]` traps Tab, Esc closes; inside the frame iframe the button is absent; at 390 the button does not overlap the last footer line (bounding boxes).
- [ ] FAIL → implement (native `<dialog>` with `showModal()`) → PASS; commit `feat(prototype-v3): prototype options panel, final footer`.

### Task 3: Contact rows (R2-C1, C2, D1)
**Files:** `app.js` footer contacts + `copyButton()`, `styles.css`.
**Produces:** `snackbar(message: string)` (single `role=status` live region, 3 s) reused by Tasks 6–8.
- [ ] Check: every contact `li` has a leading icon with `aria-hidden=true`; Endereço, Telefone, WhatsApp, E-mail have a right-aligned icon button named "Copiar <rótulo>" (48×48, its right edge = row right edge ±1 px); Instagram/YouTube have none; click → status text "<Rótulo> copiado", `document.activeElement` is the button, icon reverts after ~2 s; footer landmark and contact section no longer share the name "Contato".
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): contact rows with icons and copy buttons`.

### Task 4: Page margins (R2-G1)
**Files:** `pages-public.js` (`renderQuemSomos`, `renderServicos`, `renderTransparencia`), `styles.css` (`.col-read` → text measure only, `margin-inline-start: 0`).
- [ ] Check: `h1.getBoundingClientRect().left` equal (±0) across the 6 public pages at 390 and 1280.
- [ ] FAIL → move `col-read` from the section to the prose blocks → PASS; commit `fix(prototype-v3): consistent page margins`.

### Task 5: Adaptive filters (R2-F1…F6)
**Files:** `pages-public.js` (`FILTER_GROUPS`, `filters`, `chipGroupHtml`, `refreshProjects`), `data.js` (settings `filterThreshold: 7`), `pages-admin-system.js` (Configurações field "Mostrar filtros a partir de N projetos", number, min 0), `styles.css` (gap above `#project-count`).
**Produces:** `projectSituation(p, today): 'open'|'running'|'closed'`; `sortProjects(list)` (open → running → closed, then start date asc).
- [ ] Check: no "Foto" anywhere; with seed below threshold no filter bar; set threshold 1 in admin → bar appears; Situação chips only for present values, group hidden with 1 value, Tipo hidden with 1 type; order matches `sortProjects` with and without a filter; threshold 0 or blank → bar shown (Review Focus 3); gap between last chip row and count ≥ 16 px.
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): adaptive project filters`.

### Task 6: Como posso colaborar + Outro (R2-H1…H5)
**Files:** `pages-public.js` (`renderColaborar`, `COLLAB_FIELDS`), `forms.js` (radio-card field kind `choice-cards`), `data.js` (`collab.contributions` + "Outro"; helpOffers text reused as card text), `pages-admin-inbox.js` (show "Outro" + description), `styles.css`.
- [ ] Check: no `.offer-grid` outside the form and no `select#colaboracao`; `role=radiogroup` with 5 radios, ArrowRight/Down moves selection; Outro → textarea label "Descreva como você quer colaborar", `required`, `maxlength=500`, empty submit shows "Conte como você quer colaborar."; back to Financeiramente → label "Quer contar mais?", not required, typed text kept, error cleared (Review Focus 4); at 1280 form width = container width ±1 and nome|perfil share a row; at 390 single column; submitted Outro offer appears in admin Ofertas with type "Outro" and the text.
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): collaboration choice cards with Outro`.

### Task 7: Input masks + CEP/NIS types (R2-L1…L4)
**Files:** `forms.js` (`fieldHtml`, new `applyMask(input, kind: 'phone'|'cep'|'nis')`), `pages-admin-projects.js` (`FIELD_TYPES` + `cep` "CEP", `nis` "NIS (CadÚnico)"), `data.js` (seed CadÚnico field type → `nis`).
- [ ] Check: typing `61999998888` → `(61) 99999-8888`; `6133334444` → `(61) 3333-4444`; paste `+55 61 99999-9999` → `(61) 99999-9999` (Review Focus 2); incomplete → "Telefone incompleto. Use (DDD) e o número."; CEP `72400000` → `72400-000`, NIS `12345678901` → `123.45678.90-1`, incomplete messages per spec; `inputmode` tel/numeric/numeric/email; date fields stay `type=date` (native picker); builder offers CEP and NIS; no CEP/NIS value appears in `console` output or any public page after submit (R2-L4).
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): input masks, CEP and NIS field types`.

### Task 8: Copy fields from another project (R2-M1…M4)
**Files:** `pages-admin-projects.js` (editor toolbar + dialog), `styles.css`.
- [ ] Check: button "Copiar campos de outro projeto"; dialog lists other projects, same-type first with chip "mesmo tipo"; selecting shows field preview; "Adicionar ao final" appends copies (label, type, required, help, options equal; keys new and unique — Review Focus 5); "Substituir campos atuais" asks confirmation, then replaces custom fields only; locked Nome/Endereço/Telefone/CadÚnico and consent unchanged; with one project only, button `disabled` with visible explanation; snackbar confirms.
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): copy form fields from another project`.

### Task 9: Empty states (R2-I1…I4)
**Files:** `pages-public.js` (Home strip, O que realizamos, O que temos, Transparência), `pages-admin-inbox.js`, `pages-admin-projects.js`, admin Editais page in `pages-admin.js`, `styles.css`.
**Consumes:** `proame-v3-empty` (Task 2).
- [ ] Check: with "Simular listas vazias" on, each public listing shows its custom empty message + one next-step link; Home keeps heading "O que temos", hides cards and "Ver todos"; admin Inscrições/Ofertas/Projetos/Editais show empty state with primary action; with data and a filter matching nothing, O que temos shows the distinct "nada encontrado" + "Limpar filtros".
- [ ] FAIL → implement → PASS; commit `feat(prototype-v3): empty states`.

### Task 10: Review passes (R2-J1…J3, copy, critique)
**Depends on:** Tasks 1–9. **Files:** any v3 `.js`/`.css` touched by findings. **Page list (R2-J2):** Home, Quem somos, O que realizamos, O que temos, a project page with its signup form, Como posso colaborar, Transparência, admin Inscrições, admin Ofertas, admin project editor, admin Configurações.
- [ ] `design:ux-copy` over all new strings (theme menu, panel, snackbar, Outro, masks errors, empty states); apply wording; the design.md strings are the default; change one only when ux-copy gives a concrete reason, and record the change in design.md during the docs sync.
- [ ] `design:design-critique` on screenshots 390/1280 light/dark of Home, Colaborar, O que temos, admin editor; fix blocking findings.
- [ ] `design:accessibility-review` + Playwright a11y snapshot of the page list above: remove duplicate names, decorative glyphs (✓ ○ i), "Informação:" prefixes, repeated "(abre em nova aba)"; log each removal in the task-log (R2-J3). Check (R2-J1): per page, the a11y snapshot has no two landmarks/regions with the same role+name, and every ✓ ○ i glyph and decorative icon sits under `aria-hidden=true`.
- [ ] axe-core 4.10.2 on the page list above, light and dark → 0 serious/critical.
- [ ] Commit `fix(prototype-v3): screen-reader verbosity and review findings`.

### Task 11: Conformance and docs (R2-N1…N3)
**Files:** `data.js` (release 0.6.0, 2026-12-01; fix 0.5.0 theme contradiction), `DESIGN.md`, `HANDOFF.md`, `BUILD-TASKS.md` (round-2 section).
- [ ] grep check R2-N3 (org name/phone/e-mail/address only in `data.js`; `theme-color` meta hex documented).
- [ ] Full Playwright matrix 390/768/1280 × light/dark on all pages: no overflow, 0 console errors.
- [ ] Commit `docs(prototype-v3): round 2 release notes and handoff`; push branch.
- [ ] Orchestrator: `verifier` subagent → PASS with 0 blocking (R2-N1); then merge to develop and main.
