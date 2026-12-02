# Prototype v3 round 2 — design (Helder review a–n + goal)

Source: Helder's review (2026-12-01, items a–n) plus the `/goal` complement (same day). Scope: `Docs/Benchmark/prototype/v3/` only. The app spec is touched only where noted ("App spec impact"), after prototype approval.

## Intent
Make v3 show exactly what the final app will look like (no prototype controls in the product chrome), fix layout inconsistencies, cut screen-reader noise, and add the few behaviours Helder asked for. Design for a small NGO that may have zero or few projects, **without** capping growth, and stay ready for other NGOs adopting the app (every org-specific value comes from data/settings, never hard-coded).

## Non-goals / anti-goals
- No accounts or server state for public visitors (theme choice stays on the device).
- No "form preset" entity (Helder: copying from an existing project is enough and less bloated).
- No time-of-day theme scheduler (the OS already switches at dusk; "Automático" follows it).
- No full multi-tenancy in the prototype; only "no hard-coded org data".
- No second component library. The prototype is vanilla HTML/JS/CSS; each "MudBlazor:" note names the **app target** component, not something the prototype uses.

## Confirmed facts
- Photo cap: **6 per project** (Helder, 2026-12-01) — already implemented (`MAX_PHOTOS = 6`); no change this round. Contacts in `data.js` are real and editable by the admin.
- Fixed (locked) signup fields: **Nome, Endereço, Telefone, CadÚnico**; the consent block is separate and always rendered.

## Decisions and acceptance criteria

### a — Theme control
Icon button in the header (sun / moon / half-circle for automatic) opens a small menu with three radio items: **Automático (segue o aparelho)** · **Claro** · **Escuro**. Default Automático. The choice is stored on the device (`localStorage`); there is no login and no server. MudBlazor: `MudMenu` + `MudIconButton`, `MudThemeProvider` with system dark-mode watch.
- R2-A1: header shows an icon button (≥ 48×48) whose accessible name states the current theme ("Tema: Automático").
- R2-A2: the menu offers the three options as radio items; the selected one is marked; Esc closes and returns focus to the button.
- R2-A3: Automático follows `prefers-color-scheme` live (changes when the OS changes).
- R2-A4: the choice survives a reload on the same device; nothing is sent anywhere. With no stored choice, Automático writes nothing on load (storage is written only when the visitor picks an option).
- R2-A5: the admin header uses the same control.

### b + e — Prototype options out of the product chrome
The footer becomes exactly the final footer. Accent, heading font, phone-frame, links to v1/v2, "Testar acessibilidade", "Simular listas vazias" (see i) and the "dados fictícios" notice move to a floating **"Protótipo"** button (bottom-left corner, small, clearly labelled as not part of the app) opening a panel (dialog). No header change beyond the theme control of R2-A1.
- R2-B1: the footer has no prototype-only control or link.
- R2-B2: a floating "Protótipo" button opens a dialog with every option above; it works by keyboard, traps focus, closes with Esc.
- R2-B3: the button is hidden inside the phone-frame iframe (the outer page owns it) and never covers primary content on a 390 px screen (it sits in the bottom-left corner, 16 px from the edges, and the page reserves bottom padding so it never covers the last footer line).

### c + d — Contact rows
Each contact row: leading icon (decorative) · label + value (link) · trailing **copy icon button** right-aligned (48×48, `content_copy` icon, name "Copiar telefone"). After copying, the icon turns into a check for 2 s and a snackbar says "<Rótulo> copiado" ("Telefone copiado", "WhatsApp copiado", "E-mail copiado", "Endereço copiado"). Address also gets copy. Instagram and YouTube get icons but no copy (a link is enough). MudBlazor: `MudIcon`, `MudIconButton`, `MudSnackbar`.
- R2-C1: every copy action is an icon button aligned to the row's right edge, accessible name "Copiar <rótulo>".
- R2-C2: copying shows a snackbar announced politely; the button keeps focus.
- R2-D1: every contact row has a decorative leading icon (hidden from screen readers); contrast and target size meet WCAG AA / 2.5.8.

### f — Adaptive filters on "O que temos"
- The **Foto** filter is removed.
- The **Data** filter is replaced by **Situação**: Inscrições abertas · Em andamento · Encerrados (derived from the project dates).
- The filter bar appears only when the number of published projects reaches a threshold, **admin-configurable** in Configurações ("Mostrar filtros a partir de N projetos", default 7). Below it, the list is shown sorted (open signups first, then running, then closed).
- Each group appears only if the published projects have **≥ 2 distinct values** for it (so Tipo needs ≥ 2 active types).
- Spacing: the count line has the standard gap below the filters.
- R2-F1: no Foto filter anywhere.
- R2-F2: Situação replaces Data with the three values; only values present appear (and R2-F4 wins: one value → the group is hidden).
- R2-F3: with fewer published projects than the threshold, no filter bar is shown.
- R2-F4: a group with < 2 distinct values is hidden.
- R2-F5: the threshold is editable in admin Configurações and takes effect on the public page.
- R2-F6: the list order is always open signups → running → closed (within each, by start date ascending), with or without filters; filtering only removes items.

### g — Page margins
Quem somos, O que realizamos and Transparência used `col-read` on the whole section, so the headings started inside a narrower centred column. All pages share the same container edges; the 65ch reading measure applies only to running text and stays **left-aligned** with the page edge.
- R2-G1: at 390 px and at 1280 px the `h1` left edge is identical (±0 px) on Home, Quem somos, O que realizamos, O que temos, Como posso colaborar and Transparência (Playwright measured).

### h — Como posso colaborar
The 4 explanatory cards duplicated the "Como você quer colaborar?" dropdown and had different margins. They merge: the choice itself becomes **selectable cards** (radio group, each with title + short text) inside the form, plus **Outro**. The form uses the full container width: choice cards in a grid, short fields in two columns (nome | perfil, telefone | e-mail) on wide screens, one column on narrow ones.
"Outro": the single free-text field changes role instead of adding a second textarea — with Outro selected its label becomes **"Descreva como você quer colaborar"** and it is required (max 500); otherwise it stays **"Quer contar mais?"** (optional). The admin offers inbox shows "Outro" and the text.
- R2-H1: no duplicated choice (no cards outside the form plus a dropdown).
- R2-H2: the choice is a radio group of cards including Outro; keyboard arrows move between them.
- R2-H3: selecting Outro makes the text field required with the new label; submitting empty shows the field error "Conte como você quer colaborar." (final wording from ux-copy) in the same style as other required-field errors.
- R2-H4: on 1280 px the form spans the container (no empty right half); on 390 px it is one column.
- R2-H5: the admin inbox displays type "Outro" with the description.

### i — Empty states
Every listing (O que realizamos, O que temos, Transparência, Home project strip, admin lists) has two distinct states: **nothing registered** (friendly message + a next step, e.g. "Siga o PROAME no Instagram" / "Veja como colaborar") and **nothing matches the filter** (message + "Limpar filtros"). Copy reviewed with `design:ux-copy`. The prototype panel has "Simular listas vazias" to demo them.
- R2-I1: each public listing shows a custom "nothing registered" state.
- R2-I2: filtered listings show a distinct "nothing found" state with a clear-filters action.
- R2-I3: when there are no published projects, the Home keeps the section heading "O que temos" and replaces the cards and the "Ver todos" link with the empty state (message + one next-step link).
- R2-I4: admin lists (Inscrições, Ofertas, Projetos, Editais) show a "nothing registered" state with the primary create/next action where one exists.

### j — Screen-reader verbosity
Run `design:accessibility-review` plus a read of the accessibility tree (Playwright snapshot) on every public page and the admin inbox; remove redundant announcements: duplicated labels (e.g. footer and its section both named "Contato"), `aria-label`s that repeat visible text, decorative glyphs (✓, ○, "i") read aloud, prefixes like "Informação:", repeated "(abre em nova aba)" where a single icon + name suffices. Keep everything needed for meaning.
- R2-J1: no element is announced twice with the same name; decorative glyphs are hidden.
- R2-J2: axe-core 0 serious/critical, light and dark, on: Home, Quem somos, O que realizamos, O que temos, a project page with its signup form, Como posso colaborar, Transparência, admin Inscrições, admin Ofertas, admin project editor, admin Configurações.
- R2-J3: the findings and each removal are listed in the task-log.

### l — Input masks
Masks format as the user types and validate the final format: Telefone `(00) 00000-0000` / `(00) 0000-0000`, CEP `00000-000`, NIS/CadÚnico `000.00000.00-0`, dates use the native picker. `inputmode` set per type (tel, numeric, email). The form builder gains types **CEP** and **NIS (CadÚnico)**; their mask is fixed by the type (not optional). MudBlazor: `MudTextField` with `PatternMask`.
- R2-L1: typing digits in a phone field produces the formatted value; an incomplete value fails validation with "Telefone incompleto. Use (DDD) e o número." (CEP: "CEP incompleto."; NIS: "NIS incompleto: são 11 dígitos."; final wording from ux-copy).
- R2-L2: CEP and NIS types exist in the builder and render masked in the public form.
- R2-L3: mobile keyboards get the right `inputmode`.
- R2-L4 (LGPD): CEP and NIS values are personal data — collected only in forms that show the consent block, displayed only in the authenticated admin area, never in public pages, URLs, the console or any log; the prototype keeps them only in the local demo store.

### m — Copy form fields from another project
In the project editor: **"Copiar campos de outro projeto"** opens a dialog listing projects (same type first, marked "mesmo tipo"), shows the chosen project's field list, and offers **Adicionar ao final** or **Substituir campos atuais** (Substituir asks for confirmation). Fixed fields (Nome, Endereço, Telefone, CadÚnico) and the consent block are never duplicated or removed.
- R2-M1: the action copies label, type, required, help and options of each field.
- R2-M2: same-type projects are listed first.
- R2-M3: Substituir requires confirmation; fixed fields stay untouched.
- R2-M4: with no other project, the action is disabled with an explanation.

### n — Conformance review
Verifier pass over v3 against `v3/DESIGN.md`, the identity manual and this design. Known finding: the release note says the theme "virou um ícone" while it is a text button (fixed by a). Also: no hard-coded org data in the UI (name, contacts, logo come from `S.org`/`S.contact`), the theme-color meta hex noted in the last verification, release notes updated with a new version entry for this round.
- R2-N1: verifier verdict PASS with 0 blocking findings; non-blocking ones fixed or listed.
- R2-N2: release notes ("Novidades") get version **0.6.0** (2026-12-01) describing this round, and the 0.5.0 theme note is no longer contradicted.
- R2-N3: a grep over `v3/*.js` and `v3/*.html` finds the org name, phone, e-mail and address only in `data.js` (seed) — never in page/component code; the `theme-color` meta values are documented in DESIGN.md as the only allowed raw hex outside `styles.css` tokens.

## Tool order (same as the v3 build)
1. `frontend-design:frontend-design` — direction for the new elements (theme menu, prototype FAB, contact rows, choice cards, empty states) within the identity in `v3/DESIGN.md`.
2. Build (implementor subagent, worktree `task/prototype-v3-round2`).
3. `design:design-critique` on screenshots 390/1280.
4. `design:accessibility-review` + axe-core 4.10.2 + accessibility-tree read (j).
5. `design:ux-copy` for empty states, Outro label, snackbar and theme menu copy.
6. Playwright QA matrix 390 / 768 / 1280 × light / dark: no horizontal overflow, 0 console errors, AC checks.
7. `verifier` subagent (n), then update DESIGN.md, HANDOFF.md, release notes.

## App spec impact (after prototype approval)
f threshold setting, h "Outro" collaboration type, l CEP/NIS field types and masks, m copy-fields action, i empty states — to be added to the relevant feature specs when the prototype is approved (prototype approval gate).

## Left to the builder
Exact icons (Material Symbols set already used in v3), snackbar duration (2–4 s), choice-card grid breakpoints, the empty-state illustration (none, or the existing offer icon).

## Builder decisions (in-place note, unshipped — 2026-12-01)
- F: Situação is derived from the project dates only. Tipo chips list only types that have published projects. A blank threshold is stored as 0 (always show); a missing setting means 7. Validation: integer ≥ 0, else "Informe um número inteiro, a partir de 0.". The setting lives in a new Configurações section "Projetos públicos".
- H: the four explanatory cards and their "Quero oferecer isto" buttons are removed; the Outro card text is `collab.otherText` in data.js (ux-copy review in Task 10).
