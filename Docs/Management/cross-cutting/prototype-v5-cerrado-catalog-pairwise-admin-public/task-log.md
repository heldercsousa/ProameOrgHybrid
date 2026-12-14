# Task log: prototype v5 (Cerrado catalog, pairwise admin → public)

Closed entries are in the `task-log-archive-YYYY-MM.md` files beside this log.

## Pair 7, Task 2: mobile-first audit and bottom bar evaluation (2026-12-10)

Evaluation only. No prototype file changed. Accessibility and colour tasks deferred by Helder.

### Changed files
- `task-log.md`, `plan-pair-7-evaluation.md`

### CSS posture
- Desktop-first overall. Desktop default undone for mobile: `.today` (210), `.detail-grid` (508), `.ed-grid` (604, 960 px), main mobile block (607), gray-set table rows (673). Genuine small-screen tweak: `.colab .tiles` (587, 420 px). Mobile base widened with `min-width`: page content `.pg` (581).
- Per page: public content pages and the one-question signup read as designed for phones; admin lists and editors are shrunk from desktop.

### Measurements
| Check | Result |
|-------|--------|
| Horizontal scroll, 360 and 390 | none |
| Horizontal scroll, 1280 | none |
| Horizontal scroll, 768 | **Major**: admin Projetos +220, Inscrições +108, Ofertas +97, Editais +107 px; row actions off screen |
| Sampled touch targets | none under 48 px |
| Public bottom stack (project, signup, Colaborar) | 145 px: 81 px navigation plus action bar (17% of 844, 23% of 640) |
| Admin editors | **Minor**: 80 px gap under `.ed-bar`, content shows through (CSS assumes a bottom nav admin does not have) |
| `#/admin/ofertas/pagina` | no action bar; Salvar at 2.8 screens down (inconsistent with other editors) |
| Simulated keyboard (390×460), Tab order | fields left behind the fixed bars on signup, Colaborar and project editor |
| Safe-area insets | none (`viewport-fit=cover` and `env()` absent) |

Not done: screenshot set for every size in both themes; real-device keyboard; screen-by-screen thumb-reach review.

### Recommendation (not applied, awaiting Helder)
1. Phone: one bar at the bottom, never two.
   - Browsing pages: the four destinations.
   - Task pages (signup, project detail with open signup, admin editors): only the page actions, back link on top.
   - Colaborar (destination and form): keep destinations, send button at the end of the form.
   - Pages without a main action get no action bar. Destructive and row actions stay in the content.
2. Web at 721 px and wider: no bottom bars.
3. Fix the admin gap, the missing action bar on the Colaborar page editor, and the tablet overflow (cards or side menu collapse up to about 960 px).
4. Final code: hide or offset bars while typing, handle safe areas, author CSS mobile first with MudBlazor breakpoints (`xs` base). Do not rewrite the prototype CSS.
5. Proposed `design.md §7` wording: "Each page is designed and reviewed at 390 px before wider layouts. A phone screen shows at most one fixed bottom bar: destinations on browsing pages, page actions on task pages."

Item 1 changes the approved Pair 1 shell (bottom nav), so it needs a spec update before the prototype.

## One bottom bar: implementation (2026-12-10)

Helder approved the recommendation above. `design.md §7` updated first, then the prototype.

### Changed files
- `design.md`, `task-log.md`
- `v5/index.html`, `v5/js/pages/colaborar.js`, `v5/js/pages/admin-colaborar.js`

### Done
- Phone: signup and open project show only page actions; editors show only Salvar/Publicar (80 px gap gone); Colaborar keeps destinations, send button at end of form.
- Colaborar page editor has the phone action bar. Its inline Salvar was still showing beside it (a more specific `.actions-row` rule); caught on screenshot and fixed.
- Admin lists show labelled cards up to 960 px (was 720 px).

### Verification
- 14 routes at 360, 390, 768, 1024, 1280: horizontal overflow 0, no page errors.
- Screenshots at 390 (project, signup, Colaborar, Colaborar editor) and 768 (Inscrições).
- Colaborar editor computed style: inline Salvar hidden at 360/390, shown at 768; bar the opposite.
- Behaviour checks, pairs 1–6: all 30 sections pass. `publico6` failed once while another run shared the browser; passes alone.
- Colour-set check: 168 audits, no layout or contrast failures. Both runs also logged `ERR_CONNECTION_REFUSED` for a few script files, different each run: the local Python test server, not the prototype.

Left for the real app: bars versus the on-screen keyboard, safe-area insets, mobile-first CSS authoring.

## Task: Round 2 step 1 — menu, contact page, field settings, masks
**Plan:** design-stakeholder-round2.md §4 (with §2, §7, §8)
**Status:** To Review
**Completed:** 2026-12-10

Menu breakpoint: bottom bar up to 1000 px, top menu from 1001 px. §5 and §6 not built.

### Changed files:
All under `Docs/Benchmark/prototype/v5/`.
- New: `js/masks.js`, `js/fields.js`, `js/contact.js`, `js/seed-contact.js`, `js/pages/contato.js`, `js/pages/field-settings.js`, `js/pages/admin-contato.js`, `checks/round2-checks.js`
- Modified: `index.html`; `js/` main, store, offers, questions, page-rules, seed-offers, seed-pages, seed-projects, shell-public, shell-admin; `js/pages/` projetos, inscricao, colaborar, admin-colaborar, admin-oferta, admin-ofertas, admin-inscricao; `checks/` pair1–pair5, theme-sets

### Verification
- 30 old sections and 5 new (`r2-rules`, `r2-menu`, `r2-contato`, `r2-colab`, `r2-masks`): 0 failures each.
- Colour-set check: 184 audits, 0 failures.
- 11 routes at 360, 390, 768, 1280, light and dark: no horizontal overflow, no page errors.
- Fixed while testing: a content blocker hid the contact consent box (id `m-consent`, now `m-agree`).

### Changed old assertions (spec changes behaviour)
- pair1: admin menu links 8 to 9.
- pair2: copied questions 5 to 7 (bale 4 to 6); progress "de 5" to "de 7"; list heading "O que temos"; two extra "Pular" steps (signup and editor preview); review gains "CEP e endereço", "NIS / CadÚnico".
- pair3: CSV header and answer order gain the same two questions.
- pair4: 7 help types and their ids, labels and filter options; "Formação (aulas, oficinas)" is "Formação"; card/tile counts follow ("Outro" last, new type before it, 6 tiles after hiding one); optional "Como você quer ajudar?" label.
- pair5: link targets gain `#/contato`; title "Quem somos nós"; Quem somos gains a button block (block counts, block order, button targets); 7 services, so list item numbers, focus ids and the removal loop follow.
- theme-sets: routes `#/contato`, `#/admin/contato` added.

### Design concern
- `js/pages/termo.js` (version 2026-11) speaks only of signups, not contact messages. Not changed.

---
## Task: v5 stakeholder round 2, step 2 (document categories)
**Plan:** design-stakeholder-round2.md §5
**Status:** To Review
**Started:** 2026-12-10
**Completed:** 2026-12-10

### Changed files:
All under `Docs/Benchmark/prototype/v5/`.
- New: `js/categories.js`
- Modified: `index.html`; `js/` store, admin-rules, shell-admin; `js/pages/` admin-editais, admin-configuracoes, transparencia; `checks/` pair1, pair6, round2

### Verification
- All old sections plus `r2-*` (including new `r2-docs`, seen failing first): 0 failures each.
- Colour-set check: 184 audits, 0 failures.
- Documentos and Transparência at 360, 390, 768, 1280, light and dark: no horizontal overflow.

### Changed old assertions (spec changes behaviour)
- pair1 `editais`: "Editais"/"Novo edital"/"edital" wording is now "Documentos"/"Novo documento"/"documento" (heading, button, field label, error, toasts, delete button, empty state); the new-document flow picks a category.
- pair1 `transparencia`: year counts and empty title say "documentos".
- pair6: "Hoje" row says "documento(s) em rascunho" and "Abrir documentos"; PDF size label says "documento".

---
## Task: v5 stakeholder round 2, step 3 (projects without form, Momentos)
**Plan:** design-stakeholder-round2.md §6, §8
**Status:** To Review
**Started:** 2026-12-10
**Completed:** 2026-12-10

### Changed files:
All under `Docs/Benchmark/prototype/v5/`.
- New: `js/moments.js`, `js/seed-moments.js`; `js/pages/` moment-card, momentos, admin-momentos, admin-momento-editor
- Modified: `index.html`; `js/` main, page-rules, projects, seed-pages, seed-projects, shell-admin, shell-public, store; `js/pages/` admin-pagina, admin-projeto-editor, admin-projetos, form-builder, inscricao, pagina, projetos; `checks/` pair1, pair2, pair5, round2, theme-sets

### Verification
- New sections `r2-noform`, `r2-momentos`, `r2-upgrade3` (seen failing first). All 40 sections (pair1-6, round2): 0 failures each.
- Colour-set check: 216 audits, 0 failures.
- New screens at 360, 390, 768, 1280, light and dark: no horizontal overflow, at most one bottom bar, no page errors.

### Changed old assertions (spec changes behaviour)
- pair1: admin menu has 10 links (was 9).
- pair2: 6 sample projects (was 5), "Jiu-Jitsu" in card titles and the esporte filter, "todos" count 4 (was 3); `builder` reads the three-way signup choice instead of the "Receber inscrições" switch.
- pair5: new "Momentos" block type and sample block on Início (8 icons, 6 blocks, shifted positions and ids, 14 after adding each type).
- theme-sets: Momentos and Jiu-Jitsu routes added.

### Design concern
- The Jiu-Jitsu sample reuses the futsal illustration, which has "Futsal" drawn into it.

## Task: Momentos as a section of "O que temos" (2026-12-10)

Asked by Helder. Inline, no subagent. Spec: `design-stakeholder-round2.md` §6.2.

### Changed files:
- `identity/catalog.html` ("O que temos" figure, `.jump`, `.moment`)
- `v5/js/pages/projetos.js`, `momentos.js`, `moment-card.js`, `admin-momentos.js`, `v5/index.html`
- `v5/checks/round2-checks.js`

### Verification
- `r2-momentos`: no failures at 1280. `theme-sets`: 216 screens audited, no layout or colour failures (one refused connection from the local server in the console).
- Screenshots checked at 390 and 1280.

### Changed old assertions (spec changes behaviour)
- `r2-momentos`: the "Projetos | Momentos" tab assertions were replaced by section, jump link and back link assertions.

## Task: "Data de nascimento" merged into "Data" (2026-12-10)

Asked by Helder. Spec: `design.md`, question card.

### Changed files:
- `identity/catalog.html`
- `v5/js/questions.js`, `pages/form-builder.js`, `seed-projects.js`
- `v5/checks/pair2-checks.js`

### Verification
- pair2 (`data2`, `admin-list`, `editor`, `builder`, `public`, `signup`) and pair3 (`data3`, `inscricoes`, `detalhe`, `export`): no failures.

### Changed old assertions (spec changes behaviour)
- Question types 14 → 13; "Prontas" tiles 7 → 6; the age card is now added with the "Data" tile.
- Questions saved earlier as `birthdate` in a browser still open and validate.

## Task: Long forms, Task 3 — floating toolbar and split Colaborar/Contato pages (2026-12-11)

**Plan:** `plan-long-forms.md`, Task 3. Spec: `design-long-forms.md`.
**Status:** To Review

### Changed files:
- `Docs/Benchmark/prototype/v5/index.html`
- `Docs/Benchmark/prototype/v5/js/pages/colaborar.js`, `contato.js`
- `Docs/Benchmark/prototype/v5/checks/long-forms-checks.js` (new), `pair4-checks.js`, `pair6-checks.js`, `round2-checks.js`
- `design-long-forms.md` (one spec note), `Proame.sln`

### Verification
- long-forms (`lf-colab`, `lf-contato`, `lf-bar`): 3 sections, no failures. pair1, pair2, pair4, pair6, round2: 31 sections, no failures.
- Screenshot of the offer form at 390 px checked.

### Changed old assertions (spec changes behaviour)
- Offer and message form assertions moved to `#/colaborar/oferta/:tipo` and `#/contato/mensagem`; `r2-masks` empties the phone before leaving the offer form (new leave guard).

### Noticed, not fixed
- `contato.js`: a consent-only error focuses `#m-consent`, but the checkbox id is `m-agree`.

## Task: Long forms, Task 4 — section lists for the Colaborar page and site pages (2026-12-11)

**Plan:** `plan-long-forms.md`, Task 4. Spec: `design-long-forms.md`.
**Status:** To Review

### Changed files:
- `Docs/Benchmark/prototype/v5/index.html`
- `Docs/Benchmark/prototype/v5/js/pages/section-list.js` (new), `admin-colaborar.js`, `admin-pagina.js`, `admin-contato.js`, `admin-momento-editor.js`
- `Docs/Benchmark/prototype/v5/checks/long-forms-checks.js`, `pair4-checks.js`, `pair5-checks.js`, `round2-checks.js`
- `design-long-forms.md` (three spec notes), `plan-long-forms.md`, `Proame.sln`

### Verification
- New cases seen failing before the code, then passing. long-forms 6, pair1 6, pair2 6, pair3 4, pair4 5, pair5 4, pair6 6, round2 9 sections: no failures.
- In the full run `pair1 ui` and `round2 r2-colab` failed once (local server dropped connections, `ERR_NO_BUFFER_SPACE` seen); both passed on rerun.
- Strict audit of `pair1-checks.js` on 27 section routes, 390 and 1280, light and dark: no failures. `theme-sets-checks.js` not run.

### Changed old assertions (spec changes behaviour)
- Colaborar admin: intro and "Formação" are saved in two section saves.
- Page editor: remove acts at once ("store untouched" became "store follows"); adding a block with fields asserts the `/novo/<type>` route, focus on the h1 and nothing stored (was: focus on the new block's first control); the five-error summary is split by new-block page; "errors gone with blocks" became "errors gone with the page"; "dirty kept" and "clean redraw" use the back link.
- `r2-colab`: re-pointed to the section routes.

## Task: Long forms, Task 5 — project editor split into sections (2026-12-11)

**Plan:** `plan-long-forms.md`, Task 5. Spec: `design-long-forms.md`.
**Status:** To Review

### Changed files:
- `Docs/Benchmark/prototype/v5/index.html`
- `Docs/Benchmark/prototype/v5/js/pages/admin-projeto-editor.js`, `form-builder.js`, `section-list.js`
- `Docs/Benchmark/prototype/v5/checks/long-forms-checks.js`, `pair2-checks.js`, `round2-checks.js`
- `design-long-forms.md` (one spec note), `plan-long-forms.md`

### Verification
- New `lf-sec-proj` cases and the project cases of `lf-bar` seen failing before the code, then passing.
- Full run: long-forms 7 sections, pair1 5, pair2 6, pair3 4, pair4 5, pair5 4, pair6 6, round2 9: no failures. `theme-sets-checks.js` not run (it only lists editor routes).
- Screenshots of the overview and a section at 390 px and wide, checked by eye.

### Changed old assertions (spec changes behaviour)
- `pair2 editor`: walks the new-project chain (dados, fotos, datas, overview), the section routes, the publish blockers linking to section and field, and the published "Salvar e atualizar o site" button.
- `pair2 builder` and `signup`: the Inscrição tab content is now on the `inscricao`, `depois` and `perguntas` section pages; the preview is on `perguntas`.
- `round2 r2-noform`: signup mode on `bale/inscricao`; with signups closed there are no questions, vacancies or preview there, and the closed-signup note shows on `bale/perguntas`.

### Calls beyond the spec
- `depois` and `perguntas` stay reachable when signups are not open, with an info note on top; the preview is hidden unless signups are open and questions exist.
- The slug `novo` is reserved so a project cannot take the new-project route.
- The "Próximo: monte o formulário" hint was removed, because the chain replaces it.
- A published project keeps "Mais ações" in the header on phones.
- Tab badges appear only after a "Publicar" attempt.

## Long forms — Tasks 6–7 (2026-12-11)
- Independent review of `2face38..1a079aa` against `design-long-forms.md`: PASS. One minor gap left as is: in Admin Colaborar, the "no type shown" error also blocks saving "Campos do formulário", but only the "Tipos" row shows the missing marker. A try to mark both rows was reverted because an empty type name must not mark "Campos" (check `lf-sec-colab` encodes this).
- Suites at 1280 px: long-forms 6, pair1 5, pair2 6, pair3 4, pair4 5, pair5 4, pair6 6, round2 9 sections, 0 failures. `theme-sets` not run (lists editor routes only). Screenshot at 390 px of `#/colaborar/oferta/financeiro`: floating toolbar, no bottom nav.
- Follow-up verification: `theme-sets` run afterwards, 216 screens audited, 0 failures. Screenshots of the same route at 800 px (floating toolbar over content, no bottom nav) and 1280 px (top menu, wide layout; toolbar not in the first viewport, not checked further down the page).
- MD3 (Context7): floating toolbar ≥16dp margin, fit-to-content width, never with a navigation bar. GOV.UK task list: any order, status per row, return to the list.
- Handoff not edited: `handoff.md` had another session's uncommitted edits.

## Catalog + v5 MD3 audit (2026-12-12)
Rule (Helder): MD3 is guidance, followed where it makes sense; Expressive only when built into MudBlazor 9.14; approved customisations stay (`design.md` §3).

### Changed
- Stale boards `identity/index.html`, `identity/manual.html` and their generator removed.
- Catalog: MD3 state layers (hover 8 %, focus and pressed 10 %), `--r-sm` defined, duplicate tonal rule removed, three "Descer bloco" buttons that drew no icon fixed, shadow and file-size texts corrected, "Diferenças deliberadas do MD3" section, v5 menus, Cerrado Cinza set and missing patterns added.
- Catalog, found in the browser run: the five-item bottom bar scrolled sideways at 360 px (labels now 12 px, pill shrinks, as in v5); the "Mais" menu now closes on an outside click and on choosing an item.
- v5: same state layers, `--r-sm` and duplicate rule fixes.

### Verified
- Contrast computed for the four token sets: text at least 4.5:1, UI at least 3:1.
- All v5 check sections and `theme-sets` (216 screens): 0 failures.
- v5 (22 routes) and catalog at 320, 360, 600, 960 and 1280 px, light and dark: no horizontal scroll, no console errors.
- `dotnet build Proame.sln`: 0 errors.
- Run with `playwright-core` in headless Chromium, because Playwright MCP calls hung.

### Open for Helder
- Breakpoints 720/960 (public bar at 1000) against MD3 600/840 (MudBlazor default: 600/960). Decided below.
- Snackbar with an action closes after 8 s; MD3 says it stays. Decided below.

### Not checked
- Tab order, the live site, colour blindness (deferred evaluation).

## MD3 breakpoints and snackbar time (2026-12-12)
Helder: follow the MD3 window classes; let the snackbar with an action last longer than 8 s.

### Changed (v5 and catalog)
- Boundaries 600 and 840 px replace 720, 960 and 1000. One column, 16 px margins and full-screen dialogs below 600; bottom bar, mobile admin shell, floating toolbar and tables as cards below 840.
- 840–1000 px: the seven public menu names take a second row under the logo.
- Snackbar with an action: 15 s (4 s without, unchanged; pauses on hover and focus).
- Listed as deliberate differences in the catalog: top menu instead of a navigation rail on wide screens; the 15 s limit.

### Verified
- 46 check sections: 0 failures. `theme-sets`: 432 screens, 0 failures. v5 (22 routes) and catalog at 320, 360, 599, 600, 839, 840, 1000 and 1280 px, light and dark: no horizontal scroll, no console errors.

### Not checked
- Tab order, the live site before this merge, colour blindness.

## Sign-in prefilled (2026-12-14)
Helder: stakeholders should not type credentials. `#/admin/entrar` starts with the first listed admin e-mail and a dummy password (prototype only). `pair6` checks: 6 sections, 0 failures.

## No login in the prototype (2026-12-14)
Helder: the sign-in page is a sample only. Admin pages open without it (the first listed admin is signed in); `#/admin/entrar` can always be opened. The real app keeps authentication on every admin page.
