# Task log archive 2026-12 - Task log: prototype v5 (Cerrado catalog, pairwise admin → public)

Closed entries rotated out of `task-log.md`. Text is unchanged.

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

## Pair 3: admin Inscrições list + detail + export (Done)

Plan: `plan-pair-3.md` (plan-reviewer findings applied 2026-12-08). Built inline, the orchestrator lane for the prototype.

### Changed files (Task 1, 49c7903)
- `Docs/Benchmark/prototype/v5/js/signups.js` (new: statuses, display name, answer text, removed answers, filter/sort, CSV with formula guard)
- `Docs/Benchmark/prototype/v5/js/store.js` (signup update/delete), `js/seed-projects.js` (12 seed signups), `plan-pair-3.md`, `Proame.sln`

### Changed files (Task 2, 4031856)
- `Docs/Benchmark/prototype/v5/js/pages/admin-inscricoes.js` (new: project select + name search + status chips with counts, filters in the hash query, table → mobile cards, both empty states)
- `js/main.js`, `js/pages/stub.js`, `js/shell-admin.js`, `index.html` (list CSS), `checks/pair3-checks.js` (`data3`, `inscricoes`), `Proame.sln`

### Changed files (Task 3, 7c9e26f)
- `Docs/Benchmark/prototype/v5/js/pages/admin-inscricao.js` (new: answers in current question order, removed answers shown apart, status saves at once with Desfazer, team note, consent line, Apagar via confirm dialog, not-found state)
- `js/pages/admin-inscricoes.js` (`listHash` back link), `js/ui.js` (toast action button), `js/projects.js` (`remainingVacancies`), `js/pages/projetos.js`, `js/main.js`, `index.html` (detail CSS, 48 px inline links, heading `overflow-wrap`), `checks/pair3-checks.js` (`detalhe`), `Proame.sln`

### Changed files (Task 4, 7a543fa)
- `Docs/Benchmark/prototype/v5/js/pages/admin-inscricoes.js` (export dialog: LGPD notice, count for the current filters, Baixar disabled at 0; CSV download + snack)
- `checks/pair3-checks.js` (`export`)

### Verification evidence (2026-12-08, Playwright against 127.0.0.1:8765)
- Full re-run, 15 sections: pair1 `data`, `ui`, `shells`, `editais`, `transparencia`; pair2 `data2`, `admin-list`, `editor`, `builder`, `public`, `signup`; pair3 `data3`, `inscricoes`, `detalhe`, `export`. Result: 0 failures, 0 console errors, 0 off-origin requests.
- Export: the filename is `inscricoes-todas-2026-12-05.csv`, or `inscricoes-bale-…` when the project filter is set. The file starts with a UTF-8 BOM and has a `Protocolo;Projeto;Enviada em;Situação;Consentimento;…` header. It has 13 lines for 12 signups, and the team note is absent. At 0 rows Baixar is disabled.
- Audits (overflow, contrast, 48 px targets) were clean at 1280/390 in light and dark for the list, the detail and the open export dialog.
- Keyboard pass at 1280:
  - List, 12 stops: Exportar → Projeto → Busca → 5 status chips → row Abrir links.
  - Detail, 9 stops: project link → phone link → 4 status options → note → Salvar → Apagar.
  - All 21 stops show a visible focus ring and match `:focus-visible`.
- Fixed during checks:
  - A persisted `aprovada` filter skewed the delete check, which now starts from the unfiltered list.
  - A long one-word name overflowed the h1 (scrollWidth 4436). Fixed with `overflow-wrap: anywhere` on headings.
  - Inline meta and answer links were 22 px tall. They are now 48 px.
- Deviation from the plan: the MCP browser emits no `download` event for blob anchors. The export check therefore captures the anchor click and reads the blob back with `ignoreBOM`, so the BOM assertion stays real.

### Carried to next pairs / final code
- Situação options are separate Tab stops. Final code uses `MudToggleGroup`, which brings radiogroup arrow-key behaviour.
- Search folds accents in JS for the prototype only. Final code uses PostgreSQL `ILIKE` + `immutable_unaccent` (constraints registry).
- No paging for 12 seed rows. Final code uses the shared list base with server paging.
- The export is generated in the browser for the prototype. Final code builds the CSV in the API (admin-authenticated, LGPD) and logs no personal data.

## Pair 4: admin Ofertas list + detail + Colaborar page editor → public Colaborar (Done)

Plan: `plan-pair-4.md` (reviewed by plan-reviewer). Built inline, in the orchestrator lane for the prototype. The "telefone ou e-mail" rule is gone: telefone is required and e-mail is optional.

### Changed files (Task 1, 7167a60)
- `Docs/Benchmark/prototype/v5/js/offers.js` (new: statuses, `validateOffer`, `validateColaborarPage`, `shownTypes`, `showPix`, `typeLabel`, `newTypeId`, `phoneDigits`)
- `js/seed-offers.js` (new), `js/store.js` (offers + Colaborar page), `js/signups.js`, `checks/pair4-checks.js` (`data4`), `Proame.sln`

### Changed files (Task 2, f2170c5)
- `js/pages/admin-ofertas.js` (new: type select + name search + status chips with counts, filters in the hash, table → mobile cards, empty states)
- `js/shell-admin.js` (Ofertas badge, sub-route highlight), `js/main.js`, `js/pages/stub.js`, `checks/pair4-checks.js` (`ofertas`), `Proame.sln`

### Changed files (Task 3, 71a7405)
- `js/pages/admin-oferta.js` (new: tel:/mailto: contact, their note, Situação saves at once with Desfazer, team note, consent line, Apagar via confirm dialog, not-found state)
- `index.html`, `js/main.js`, `checks/pair4-checks.js` (`oferta`), `Proame.sln`

### Changed files (Task 4, 6b014ae)
- `js/pages/admin-colaborar.js` (new: intro, help types (name, short description, "Mostrar no site"), Adicionar tipo, Pix text; at least one type must stay visible)
- `index.html`, `js/main.js`, `js/shell-admin.js`, `checks/pair4-checks.js` (`colaborar-admin`), `Proame.sln`

### Changed files (Tasks 5–6, b8581bc)
- `js/pages/colaborar.js` (new: tiles, Pix note only for money, name/phone/e-mail/note, consent with the term version, error summary + focus on the first error, thanks screen)
- `js/pages/inscricao.js` + `js/pages/colaborar.js` (consent label class `sf-consent` → `sf-agree`), `index.html` (Colaborar CSS, `.check:has(input:focus-visible)` ring), `js/main.js`, `js/pages/stub.js`, `checks/pair4-checks.js` (`colaborar`), `checks/pair2-checks.js`, `Proame.sln`

### Verification evidence (2026-12-08, Playwright against 127.0.0.1:8765)
- Full re-run, 20 sections: pair1 (5), pair2 (6), pair3 (4), pair4 `data4`, `ofertas`, `oferta`, `colaborar-admin`, `colaborar`. Result: 0 failures, 0 console errors.
- Audits (overflow, contrast, 48 px targets, focus ring): clean for public Colaborar at 1280/390 in light and dark, in the form, errors and thanks states. The admin pages passed the same audit as each one was built.
- Keyboard pass at 1280:
  - Ofertas list: Editar página Colaborar → Tipo → Busca → 5 status chips → row Abrir links.
  - Oferta detail: Todas as ofertas → phone link → 4 Situação options → note → Salvar observação → Apagar oferta.
  - Colaborar editor: back link → intro → per type (Nome, Descrição, Mostrar no site) → Adicionar tipo → Pix → Salvar.
  - Public Colaborar: 4 tiles → name → phone → e-mail → note → consent → term link → Enviar oferta.
  - Every stop shows a focus ring.
- Fixed during checks:
  - The `stored` check read `getOffers()[0]`, but `addOffer` appends to the end of the list. It now uses `.at(-1)`.
  - **Filter-list finding:** the browser's cosmetic filter list hides the exact class `.sf-consent` (`display:none`). Our CSS has no rule for it. This would hide the LGPD consent checkbox from real visitors who run ad blockers, so they could not submit. The class is renamed to `sf-agree` in both forms, and visibility checks (label height ≥ 48 px) were added to `signup` and `colaborar`.
  - Checkbox labels had no visible focus ring because the input uses `appearance: none`. The label now outlines when its input matches `:focus-visible`.
- Audit note: when the theme is toggled just before measuring, colour transitions give false contrast failures. Checks wait about 800 ms after a theme change.

### Carried to next pairs / final code
- **Class and id naming:** avoid names that ad-block filter lists target (`*consent*`, `*cookie*`, `*banner*`, `*ad-*`, `*sponsor*`, `*popup*`) on elements that must stay visible. Keep this in mind for MudBlazor `Class=` values.
- The help-type tiles are separate Tab stops with `aria-pressed`. Final code uses `MudToggleGroup` SingleSelection.
- Leaving the Colaborar editor with unsaved edits is not guarded in the prototype. Final code uses `NavigationLock`.
- Offer contact data is personal data (LGPD). Final code keeps it behind the private, admin-authenticated API, same as signups.

## Pair 5: admin Páginas list + block editor → public Início, Quem somos, O que realizamos (Done)

Plan: `plan-pair-5.md` (reviewed by plan-reviewer; its 9 findings applied). Built inline, in the orchestrator lane for the prototype.

### Changed files (Task 1, 6f8ee59 and 25e2b0a)
- `Docs/Benchmark/prototype/identity/catalog.html` (block types, `i-dn` icon, content page pattern: `.pg-img`, `.svc`, hero + Projetos)

### Changed files (Task 2, 4644ce6)
- `v5/js/page-rules.js` (new: `PAGE_ROUTES`, block types, `newBlock` with `nextSeq`, `validatePage`, `paragraphs`, `openProjects`)
- `v5/js/seed-pages.js` (new), `v5/js/store.js`, `v5/index.html`, `v5/checks/pair5-checks.js` (`data5`), `plan-pair-5.md`, `Proame.sln`

### Changed files (Task 3, 830d8c7 and 2c8a5ae)
- `v5/js/pages/admin-paginas.js` (new: the three pages, with Editar and Ver no site links)
- `v5/js/main.js`, `v5/js/pages/stub.js`, `v5/checks/pair5-checks.js` (`paginas`), `Proame.sln`

### Changed files (Task 4, fc0de42)
- `v5/js/pages/admin-pagina.js` (new: block editor with add, Subir/Descer/Remover + Desfazer, per-block fields, sample image picker, error summary, Salvar)
- `v5/index.html`, `v5/js/main.js`, `v5/checks/pair5-checks.js` (`pagina-editor`), `v5/checks/pair1-checks.js`, `Proame.sln`

### Changed files (Task 5, cf71767)
- `v5/js/pages/pagina.js` (new: public renderer for the 7 block types; heading levels follow the first Título)
- `v5/js/pages/stub.js` (Início stub removed), `v5/js/main.js`, `v5/js/shell-public.js` (footer: Quem somos, O que realizamos), `v5/index.html` (content page CSS), `v5/checks/pair5-checks.js` (`publico`), `Proame.sln`

### Verification evidence (2026-12-08, Playwright against 127.0.0.1:8765)
- Full re-run, 24 sections: pair1 (5), pair2 (6), pair3 (4), pair4 (5), pair5 `data5`, `paginas`, `pagina-editor`, `publico`. Result: 0 failures, 0 console errors.
- `publico` failed before `pagina.js` existed and passes after it.
- Audits (overflow, contrast, 48 px targets, focus ring): clean for Início, Quem somos and O que realizamos at 1280/390 in light and dark. The admin pages passed the same audit as each one was built.
- Keyboard pass at 1280:
  - Páginas list: Editar / Ver no site for each page.
  - Editor: Ver no site → Salvar → Título → per block, its fields → Subir/Descer/Remover. After Descer, focus stays on the moved block's Descer button, and the label updates ("Descer bloco 2…", then "bloco 3…").
  - Public pages: main content links → footer (Quem somos, O que realizamos, Acessibilidade, Termo) → skip link → header.
  - All stops ≥ 48 px, each with a focus ring. The logo link is named by its img alt.
- Audit note: when measuring 390-light right after a dark run, wait about 2 s, or theme transitions give false contrast failures.

### Carried to final code
- Draft/published state per page. In the prototype, Salvar publishes at once.
- External links in Botão. The prototype accepts `#/` routes only and falls back to `#/projetos`.
- Drag reorder (MudDropZone) as an extra to the Subir/Descer buttons, which stay.
- No image size limit (design §8.4, Helder 2026-12-05). Images are stored as uploaded.
- Leaving the editor with unsaved edits is not guarded. Final code uses `NavigationLock`.

## Pair 6: admin Entrar, Hoje, Configurações, Administradores → public Acessibilidade, Termo (Done)

Plan: `plan-pair-6.md` (reviewed by plan-reviewer, findings applied). Built inline, in the orchestrator lane for the prototype. With this pair no stub route is left in v5.

### Changed files (Task 1, 3fd8ae4)
- `Docs/Benchmark/prototype/identity/catalog.html` (sign-in figure)

### Changed files (Task 2, a08c41f)
- `v5/js/admin-rules.js` (new: `validateAdmin`, `validateSettings`, e-mail rule, duplicate check that ignores case and surrounding spaces)
- `v5/js/store.js` (admins store, settings, sessionStorage session), `v5/checks/pair6-checks.js` (`data6`), `plan-pair-6.md`, `Proame.sln`

### Changed files (Task 3, bb9eb50)
- `v5/js/pages/entrar.js` (new: sign-in with error summary), `v5/js/router.js` (session gate on `#/admin/*`), `v5/js/shell-admin.js` (Sair)
- `v5/index.html`, `v5/js/main.js`, `v5/checks/pair6-checks.js` (`login`), `v5/checks/pair1-checks.js`, `Proame.sln`

### Changed files (Task 4, 302301a)
- `v5/js/pages/admin-hoje.js` (new: Painel Hoje)
- `v5/index.html`, `v5/js/main.js`, `v5/js/pages/stub.js`, `v5/checks/pair6-checks.js` (`hoje`), `Proame.sln`

### Changed files (Task 5, 6ef1b01)
- `v5/js/pages/admin-configuracoes.js` (new: edital PDF size cap, 1–50 MB; the Editais upload follows it)
- `v5/js/pages/admin-administradores.js` (new: list, Você chip, remove with confirm dialog, add form)
- `v5/js/main.js`, `v5/js/pages/stub.js`, `v5/checks/pair6-checks.js` (`config`, `admins`), `Proame.sln`

### Changed files (Task 6, b7466a1)
- `v5/js/pages/acessibilidade.js` (new: commitment, what the site offers, contact as a 48 px outlined button)
- `v5/js/pages/termo.js` (six sections + provisional-text notice; `TERM_VERSION` unchanged)
- `v5/js/pages/stub.js` (deleted), `v5/js/main.js`, `v5/checks/pair1-checks.js` (stub loop removed), `v5/checks/pair6-checks.js` (`publico6`), `Proame.sln`

### Verification evidence (2026-12-08, Playwright against 127.0.0.1:8765)
- Full re-run, 30 sections: pair1 (5), pair2 (6), pair3 (4), pair4 (5), pair5 (4), pair6 `data6`, `login`, `hoje`, `config`, `admins`, `publico6`. Result: 0 failures, 0 console errors.
- `publico6` checks every public and admin route (22, signed in) for exactly one h1 and no "Em construção".
- Audits (overflow, contrast, 48 px targets, focus ring): clean for Entrar, Hoje, Configurações (errors shown), Administradores (errors shown), Acessibilidade and Termo at 1280/390 in light and dark. The first Acessibilidade audit flagged the inline e-mail link at 154×22, so it is now an outlined button.
- Keyboard pass on Entrar, Hoje, Configurações and Administradores at 1280 (7/17/15/17 stops) and 390 (7/7/5/7 stops; the sidebar sits behind the menu button): every stop ≥ 48×48 with a focus ring.
- Network: all 23 routes (public, admin and Entrar) make no off-origin requests (the only foreign URLs were the test browser's own extensions).
- Audit note: the audit runner disables transitions, or a theme switch measured mid-transition gives false contrast failures.

### Carried to final code
- Sign-in and password reset through ASP.NET Core Identity. The prototype accepts any seeded admin e-mail.
- Invite e-mail when an admin is added. The prototype only shows the help text.
- Admin e-mail uniqueness through a `citext` column (no C#-side normalization).
- Roles: none in the prototype. Every admin can do everything.
- Acessibilidade and Termo are fixed pages. They may move to Páginas so the NGO can edit them. The final Termo text comes from PROAME's legal support.

## Theme sets: Cerrado and Cerrado Cinza (Done)

Spec: `design-theme-sets.md`. A review-only selector offers two ready-made colour sets. There is no free colour editing, and the current set stays the default.

### Changed files (theme sets)
- `v5/index.html` (`?tema` pre-paint script, selector styles, `[data-set="cinza"]` light and dark tokens, `i-palette` symbol)
- `v5/js/ui.js` (palette button beside light/dark, "Conjunto de cores" dialog)
- `v5/checks/theme-sets-checks.js` (new), `design.md` (pointer), `design-theme-sets.md` (new), `plan-pair-7-evaluation.md` (new, next session), `Proame.sln`

### Verification evidence (2026-12-10, Playwright against 127.0.0.1:8765)
| AC | Criterion | Implementation | Check | Result |
|----|-----------|----------------|-------|--------|
| AC1 | Current set unchanged | `index.html` (new rules scoped to `data-set` or the selector) | `theme-sets-checks.js` token values | Pass |
| AC2 | Cinza passes strict contrast, light and dark | `index.html` `[data-set="cinza"]` | `theme-sets-checks.js`: 168 audits (21 routes, 2 sets, 2 themes, 390 and 1280) | 0 failures |
| AC3 | Choice survives reload, URL wins | `index.html` script, `ui.js` | `theme-sets-checks.js` selector section | Pass |
| AC4 | Existing checks still pass | all of the above | 30 sections, pair1 to pair6, default set | 0 failures |

- Selector dialog audited at 390 and 1280, both sets, light and dark: 0 failures, focus starts on the set in use.
- The 30 sections ran before the last two selector-only edits (initial focus and row focus ring). The theme-sets check and the dialog audit ran after them.
- Fixed during verification: the gray set also repainted the amber warning dot on Painel Hoje (1.14:1 in dark). Also fixed: the selector rows had no row-level focus ring.

### Carried to final code
- The selector does not ship. If the stakeholders pick Cinza, its tokens go into `ProameTheme.cs`.
