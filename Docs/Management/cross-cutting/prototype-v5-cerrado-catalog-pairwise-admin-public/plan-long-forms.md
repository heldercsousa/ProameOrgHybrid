# Plan — long forms and toolbar on form pages (v5)

Spec: `design-long-forms.md` — read it whole first; every rule in it binds, this plan only splits the work. Its MudBlazor mappings are for the later app, not the prototype. Paths: `V` = `Docs/Benchmark/prototype/v5/`.
Rules: pt-BR UI text, English code; text set with `textContent`; no real personal data; one subagent at a time; commit each task with trailer `Item: prototype-v5-cerrado-catalog-pairwise-admin-public`; do not push.

## Checks (all tasks)
Serve `Docs/Benchmark/prototype` with `python -m http.server 8765 --bind 127.0.0.1`. Each file in `V/checks/` is an `async (page) => {}` run with Playwright `browser_run_code_unsafe`; base URL `http://127.0.0.1:8765/v5/`. Write the new cases first and see them fail, then code. Update the existing cases your change breaks; never delete an assertion without an equivalent.

## Reuse
`js/router.js` (`addRoute`, `setLeaveGuard`, `go`, `replace`); `js/ui.js` (`confirmDialog`, `toast`, `icon`); `validatePage` (`page-rules.js`), `validateColaborarPage`, `validateOffer`, `showPix` (`offers.js`), `validateForPublish` (`projects.js`), `validateMessage` (`contact.js`); `validateForSave` (`admin-projeto-editor.js`: title required → `dados`, end not before start → `datas`); `savePage`, `saveProject`, `saveColaborarPage`, `saveContactPage` (`store.js`).

## Task 2 — Catalog (sonnet, low)
- [ ] `identity/catalog.html`: add a section-list specimen (rows with title, summary, missing status) and a floating-toolbar specimen ("Cancelar · Salvar"), in light and dark, using existing tokens only.

## Task 3 — Toolbar style and public split (sonnet, medium)
- [x] `V/index.html`: floating toolbar style for `.ed-bar` (≤720) and `.p-sticky` (≤1000); hide `.app-bnav` ≤1000 when `.pub-main .p-sticky` exists (move the public fixed and nav-hiding rules from the 720 block to the 1000 block); drop `left:0; right:0` on both bars and `flex:1` on their buttons; padding and `scroll-margin-bottom`.
- [x] `V/js/pages/colaborar.js`: primary page and `#/colaborar/oferta/:tipo`, leave guard ("typed" as defined in the spec).
- [x] `V/js/pages/contato.js`: public primary page and `#/contato/mensagem`, leave guard.
- [x] Checks: `long-forms-checks.js` (new), update `pair4`, `round2`, `pair1`, `pair2`, `pair6`.

## Task 4 — Admin sections: Colaborar page and pages; short editors (sonnet, medium)
Spec sections "Admin section list", "Página Colaborar", "Pages", "Short editors". Section pages: own-part save, inline buttons when wide and toolbar on phone, unknown key → overview, section routes registered before `:id` routes.
- [x] Shared section-list row builder and its CSS (new `V/js/pages/section-list.js`, used again in Task 5).
- [x] `admin-colaborar.js`: overview and the four sections (`#/admin/ofertas/pagina/:secao`).
- [x] `admin-pagina.js`: overview, block sections (`#/admin/paginas/:id/:bloco`), new-block route (`#/admin/paginas/:id/novo/:tipo`); move, remove and no-field add act at once.
- [x] `admin-contato.js` (toolbar, "Cancelar", leave guard), `admin-momento-editor.js` ("Cancelar" in toolbar).
- [x] Checks: `long-forms-checks.js`, update `pair4`, `pair5`, `round2`.

## Task 5 — Project editor sections (sonnet, high)
Spec sections "Admin section list" and "Project" (routes `#/admin/projetos/:id/:secao[/continuar]`, publish-blocker field → section map, published-project button and block, return tab, phone "Publicar" toolbar).
- [ ] `form-builder.js`: `renderInscricaoTab(container, draft, onDirty, part)` with `part` = `inscricao` | `depois` | `perguntas`.
- [ ] `admin-projeto-editor.js`: overview, six sections, new-project chain, publish blockers linking to section and field.
- [ ] Checks: `long-forms-checks.js`, update `pair2`, `round2`.

## Task 6 — Verify (verifier, haiku)
- [ ] Compare the diff with `design-long-forms.md`.

## Task 7 — Close (main session)
- [ ] Run every suite; screenshots at 390 px; MD3 recheck with Context7; task-log, handoff; push `develop`.

Order: 2 → 3 → 4 → 5 → 6 → 7.
