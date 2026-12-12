# Resume: catalog + v5 MD3 audit

Started 2026-12-12. Read this file first; tick items as they finish.

## The asks (Helder)

a) Audit `Docs/Benchmark/prototype/identity/catalog.html` against MD3 (current docs via Context7 `/websites/m3_material_io`).
b) Delete the stale boards beside it.
c) Fix the catalog.
d) Then audit and fix `Docs/Benchmark/prototype/v5` against the catalog and MD3.

Authorised in advance for every step, including commit, merge to `develop` and push. No questions while working. Do it yourself; only subagent is `ui-verifier`.

## Rules

- MD3 is guidance to avoid bad UI/UX; follow only where it makes sense.
- Expressive only when built into MudBlazor 9.14. No custom code imitating it.
- Approved customisations stay (brand shapes, labels above fields, floating toolbar), listed as deliberate differences.
- Design choices and spec gaps go to Helder in the final report, not decided.
- Public repo: fictional content only, no real PROAME info or media.
- Major bug: failing check in `v5/checks/` first. Never weaken a check. Check every consumer of a shared class/helper.
- This is not the deferred colour-blindness evaluation.

## Git

- Branch `task/catalog-md3-audit` (from `develop`).
- The tree has unrelated uncommitted changes (`.claude/`, `Proame.sln`, `decisions.md`, `BACKLOG*.md`, `handoff.md`, `palette/`). Do not commit them: stage only own files; in `Proame.sln` and `handoff.md` only own hunks (`git update-index --cacheinfo`).

## Progress

- [x] b) Stale boards deleted: commit `9ae6f7e`.
- [x] Contrast computed for the four token sets (light/dark, Cerrado/Cinza): all text ≥4.5:1, UI ≥3:1.
- [x] a+c) Catalog fixes (list below), commit.
- [x] d) v5 audit and fix, `v5/checks/` run, commit.
- [x] Records: `handoff.md` (close open item 7, note MD3 rule), `task-log.md`, `design.md` §3 (MD3 rule).
- [x] Verify with `ui-verifier`, grep for links to deleted files, `dotnet build Proame.sln`.
- [x] Merge to `develop`, push (republishes the Pages prototype).
- [x] Final report: fixed, deliberate differences, open decisions, not checked.

## Catalog findings

- [x] Define `--r-sm: 4px`.
- [x] State layers: hover 8%, focus and pressed 10% (keep focus outline).
- [x] Remove duplicate light `.btn--tonal` rule.
- [x] Three broken "Descer bloco" buttons (markup `i-dn"/>` in the page-editor figure).
- [x] Shadow rule text omits snackbar, floating toolbar, menu/sheet.
- [x] File sample says 6,2 MB / limit 5 MB; elsewhere limit is 10 MB.
- [x] Record bottom-bar 13px/12px label exception to the 14px minimum.
- [x] New section "Diferenças deliberadas do MD3" + nav link: segmented (`MudToggleGroup`), `MudDrawer`, current bottom bar, shapes (chips pill/8, snackbar 12/4, dialog 32/28, cards 20/12), labels above fields, floating toolbar.
- [x] Catch up with v5: menus Serviços, Contato, "Mais" (5th bottom item); admin Momentos, Contato, Documentos; Cerrado Cinza token set; patterns "Mais" menu, admin mobile drawer, filters, document categories, Momentos cards/gallery, copy-message list, set picker, login card.
- [x] Footer date to 12 de dezembro de 2026.

Open for Helder: breakpoints are 720/960 (public bar switches at 1000) vs MudBlazor/MD3 600/960. Not changed.
Open for Helder: snackbar with action closes after 8 s; MD3 says it should stay until used or closed. Spec'd in `plan-pair-1.md`, not changed (noted in catalog "Em aberto").

State at 2026-12-12: finished; results and open decisions are in `task-log.md`. Nothing to resume.

## v5 audit pointers

- `v5/index.html` holds all CSS; shells `js/shell-public.js`, `js/shell-admin.js`; pages `js/pages/`.
- Same token/button issues as the catalog (hover 9%, duplicate tonal rule, undefined `--r-sm`).
- Delete `bash.exe.stackdump` in `v5/` if untracked junk.
- Checks: serve `Docs/Benchmark/prototype` (`python -m http.server 8765 --bind 127.0.0.1`); each `v5/checks/*.js` via `v5/index.html?checks=<section>&hoje=2026-12-05&reset=1` must return `failures: []`.
- Also check widths 360/600/960/1280, both themes, both sets, console, horizontal scroll, keyboard focus.
