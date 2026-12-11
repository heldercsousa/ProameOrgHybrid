# Plan — long forms and toolbar on form pages (v5)

Spec: `design-long-forms.md` (read it first). Paths: `V` = `Docs/Benchmark/prototype/v5/`.
Rules: pt-BR UI text, English code; text set with `textContent`; no real personal data; one subagent at a time; commit each task with trailer `Item: prototype-v5-cerrado-catalog-pairwise-admin-public`; do not push.

## Checks (all tasks)
Serve `Docs/Benchmark/prototype` with `python -m http.server 8765 --bind 127.0.0.1`. Each file in `V/checks/` is an `async (page) => {}` run with Playwright `browser_run_code_unsafe`; base URL `http://127.0.0.1:8765/v5/`. Write the new cases first and see them fail, then code. Update the existing cases your change breaks; never delete an assertion without an equivalent.

## Reuse
`js/router.js` (`addRoute`, `setLeaveGuard`, `go`, `replace`); `js/ui.js` (`confirmDialog`, `toast`, `icon`); `validatePage` (`page-rules.js`), `validateColaborarPage`, `validateOffer`, `showPix` (`offers.js`), `validateForPublish` (`projects.js`), `validateMessage` (`contact.js`); `savePage`, `saveProject`, `saveColaborarPage`, `saveContactPage` (`store.js`).

## Task 2 — Catalog (sonnet, low)
- [ ] `identity/catalog.html`: add a section-list specimen (rows with title, summary, missing status) and a floating-toolbar specimen ("Cancelar · Salvar"), in light and dark, using existing tokens only.

## Task 3 — Toolbar style and public split (sonnet, medium)
- [ ] `V/index.html`: floating toolbar style for `.ed-bar` (≤720) and `.p-sticky` (≤1000); hide `.app-bnav` ≤1000 when `.pub-main .p-sticky` exists; padding and `scroll-margin-bottom`.
- [ ] `V/js/pages/colaborar.js`: primary page and `#/colaborar/oferta` + `#/colaborar/oferta/:tipo`, leave guard.
- [ ] `V/js/pages/contato.js`: public primary page and `#/contato/mensagem`, leave guard.
- [ ] Checks: `long-forms-checks.js` (new), update `pair4`, `round2`, `pair1`, `pair2`, `pair6`.

## Task 4 — Admin sections: Colaborar page and pages; short editors (sonnet, medium)
- [ ] Shared section-list row builder and its CSS (new `V/js/pages/section-list.js`, used again in Task 5).
- [ ] `admin-colaborar.js`: overview and the four sections.
- [ ] `admin-pagina.js`: overview, block sections, new-block route.
- [ ] `admin-contato.js` (toolbar, "Cancelar", leave guard), `admin-momento-editor.js` ("Cancelar" in toolbar).
- [ ] Checks: `long-forms-checks.js`, update `pair4`, `pair5`, `round2`.

## Task 5 — Project editor sections (sonnet, high)
- [ ] `form-builder.js`: `renderInscricaoTab(container, draft, onDirty, part)` with `part` = `inscricao` | `depois` | `perguntas`.
- [ ] `admin-projeto-editor.js`: overview, six sections, new-project chain, publish blockers linking to section and field.
- [ ] Checks: `long-forms-checks.js`, update `pair2`, `round2`.

## Task 6 — Verify (verifier, haiku)
- [ ] Compare the diff with `design-long-forms.md`.

## Task 7 — Close (main session)
- [ ] Run every suite; screenshots at 390 px; MD3 recheck with Context7; task-log, handoff; push `develop`.

Order: 2 → 3 → 4 → 5 → 6 → 7.
