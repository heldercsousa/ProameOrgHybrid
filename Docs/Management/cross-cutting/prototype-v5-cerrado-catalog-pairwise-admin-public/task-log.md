# Task log: prototype v5 (Cerrado catalog, pairwise admin → public)

## Pair 1: shell + admin Editais → public Transparência (Done)

Plan: `plan-pair-1.md`. Commits on `develop`: 7c6f8f1 (foundation), 9c69d38 (shells), f537b31 (admin Editais), aa52947 (Transparência).

### Changed files
- `Docs/Benchmark/prototype/v5/index.html`: tokens and component CSS, inline
- `Docs/Benchmark/prototype/v5/js/{main,router,store,format,ui,shell-admin,shell-public}.js`
- `Docs/Benchmark/prototype/v5/js/pages/{stub,admin-editais,transparencia}.js`
- `Docs/Benchmark/prototype/v5/checks/pair1-checks.js`
- `Docs/Benchmark/prototype/v5/assets/edital-exemplo.pdf`
- `Proame.sln`: solution items

### Verification evidence (2026-12-05, Playwright against 127.0.0.1:8765)
- Check sections `data`, `ui`, `shells`, `editais`, `transparencia`: all 0 failures.
- Audit sweep (overflow, text ≥ 4.5:1, non-text ≥ 3:1, 48 px targets, focus ring) across 1280/390 × light/dark: 14 of 14 states pass.
  - editais dialog with validation errors
  - publish toast with its "Ver em Transparência" action
  - Transparência empty state
  - admin drawer open at 390
- Console errors: 0. Network: only `127.0.0.1:8765`. The extension-injected `chrome-extension://` scripts are not the app's.
- Note: dark-theme samples need a 600 ms wait after the theme toggle, because of the 0.2 s colour transition. Earlier samples read mid-transition contrast.

### Carried to next pairs
- Remove the telefone/e-mail either-or pattern from the catalog figures: project editor ("Permitir e-mail no lugar do telefone") and signup ("Não tenho telefone, prefiro e-mail").
- Images: no size limit; auto compress/resize/crop with preview, plus a manual crop tool.
- Confirm that `.tasks li` wraps at 390.

## Pair 2: admin Projetos + project editor + form builder → public Projetos + signup (Done)

Plan: `plan-pair-2.md`. Commits on `develop`: ed8203c (Task 1 foundation), f03c0b8 (Task 2 admin list + editor), Task 3 signup form builder (`feat(prototype): v5 signup form builder`).

### Changed files (Task 2)
- `Docs/Benchmark/prototype/v5/js/pages/{admin-projetos,admin-projeto-editor,form-builder}.js` (new; `form-builder.js` is a stub until Task 3)
- `Docs/Benchmark/prototype/v5/js/{main,router}.js`, `js/pages/stub.js` (Projetos stub removed)
- `Docs/Benchmark/prototype/v5/index.html`: editor layout CSS, Próximo link at 48 px, tab focus ring, photo-upload focus ring, `.switch` button reset
- `Docs/Benchmark/prototype/identity/catalog.html`: shared fixes mirrored (`.switch` reset, tab focus ring)
- `Docs/Benchmark/prototype/v5/checks/pair2-checks.js`, `Proame.sln`

### Verification evidence (Task 2, 2026-12-05)
- pair2 sections `data2`, `admin-list`, `editor`: 0 failures. pair1 regression `data`, `ui`, `shells`, `editais`, `transparencia`: 0 failures.
- Audit across 1280/390 × light/dark on the list, the editor's Projeto tab, and its Inscrição tab (scoped to the visible panel): all pass.
- Fixed bugs that the audit found:
  - Inactive roving tabs had no focus ring, because the global `[tabindex="-1"]:focus-visible{outline:none}` rule removed it.
  - `.switch` is a `<button>` and kept the browser's grey button background, so its label was 4.48:1 in dark mode.

### Changed files (Task 3)
- `Docs/Benchmark/prototype/v5/js/pages/form-builder.js` (full builder: the Receber inscrições switch, Vagas/prazo, Antes de começar, Depois do envio steps, question cards with option/age/number editors, Subir/Descer/Duplicar/Remover, the Adicionar pergunta dialog (full screen on phones), Copiar de outro projeto, the dismissible contact hint, the consent note)
- `Docs/Benchmark/prototype/v5/js/ui.js` (`openDialog` `className` option ≈ MudDialog FullScreen)
- `Docs/Benchmark/prototype/v5/index.html` (builder CSS; `.dialog--full` at ≤ 720 px)
- `Docs/Benchmark/prototype/v5/checks/pair2-checks.js` (`builder` section)

### Verification evidence (Task 3, 2026-12-05)
- pair2 `builder`: 0 failures. Regression `data2`, `admin-list`, `editor`, `data`, `ui`, `shells`, `editais`, `transparencia`: 0 failures.
- Audit at 1280/390 × light/dark, run twice: once on the Inscrição panel with an open card holding a 120-character option, once on the Adicionar pergunta dialog. All 8 runs pass. No console errors.
- Fixed bugs that the checks and audit found:
  - The Subir/Descer focus-restore selector had nothing to match, because the buttons carried no `data-act`.
  - Builder inputs were missing the shared `.input` class, so they were 21 px tall, below the 48 px target.

### Changed files (Task 4, a09f7c8)
- `Docs/Benchmark/prototype/v5/js/pages/{projetos,termo}.js` (new: public Projetos list with type filter + "Já realizados", project page with facts, vacancy meter, gallery, sticky CTA, closed/full notice, not-found state; Termo de privacidade page, version 2026-11)
- `Docs/Benchmark/prototype/v5/js/main.js`, `js/pages/stub.js` (Projetos/Termo stubs removed), `index.html` (public project CSS)
- `Docs/Benchmark/prototype/v5/checks/pair2-checks.js` (`public` section), `Proame.sln`

### Changed files (Task 5, 790bf43)
- `Docs/Benchmark/prototype/v5/js/pages/inscricao.js` (new: one question per screen, progress, before-note, validation on blur, review with Alterar, consent + term link, protocol confirmation with after-steps; editor preview dialog "Prévia: nada é salvo")
- `Docs/Benchmark/prototype/v5/js/pages/admin-projeto-editor.js` (Prévia button), `js/store.js` (signup save with `consentVersion`), `js/main.js`, `index.html` (signup CSS)
- `Docs/Benchmark/prototype/v5/checks/pair2-checks.js` (`signup` section), `Proame.sln`

### Verification evidence (Tasks 4–6, 2026-12-08)
- Full re-run, all sections: pair1 `data`, `ui`, `shells`, `editais`, `transparencia`; pair2 `data2`, `admin-list`, `editor`, `builder`, `public`, `signup`: 0 failures. Console errors: 0. External requests: only extension-injected `chrome-extension://` scripts.
- Signup audit over 5 states (q1 with a 120-character label, q4 with an error, review, done, closed) × 1280/390 × light/dark: 0 failures, no horizontal overflow. At 390 the sticky bar sits above the bottom nav and the preview dialog does not overflow (375 = 375).
- Fixed bugs that the checks found: an empty review answer used `muted` without `v` (now `v muted`, "Sem resposta"); pair1 `shells` still listed `#/termo` as a stub after Termo became a real page (removed from the stub list, now covered by pair2 `public`).
- Notes: when signups are switched off on a live project, the page shows no chip and no notice (nothing to sign up for). The preview check walks the existing questions only; it does not add an unsaved question first (minor gap, accepted).

### Carried to next pairs (corrected)
- Images: sample files in `v5/assets/samples/` only; compress/resize/crop is final-code scope (supersedes the pair 1 item).
- Telefone/e-mail either-or rule: removed everywhere (done).
- `.tasks li` wraps at 390: verified.
