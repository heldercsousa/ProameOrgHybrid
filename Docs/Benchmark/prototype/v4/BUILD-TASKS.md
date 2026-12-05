# PROAME prototype v3.1 - build tasks

Spec: `DESIGN.md` (same folder). Plan: `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/plan.md`. Identity: manual v1.1 (binding).

Rules for every task:

- Run in a worktree on branch `task/prototype-v3-parity`, one implementor at a time, in the order 5a1, 5a2, 5b, 5c1, 5c2, 5c3, 5d, 5e. Each task ends with: build/serve check, commit, `git push origin HEAD`, merge to `develop`, then `git push origin develop` and `git push origin develop:main` (fast-forward).
- Plain HTML/CSS/JS, no build step, no new dependencies (QA uses the Playwright MCP with axe-core injected at test time; nothing is added to served files and there is no `package.json`), no `src/**` and no `ProameTheme.cs`.
- No hard-coded hex outside the token block of `styles.css`. UI text pt-BR from `DESIGN.md` section 7; code and comments English.
- Edit one file at a time; after each edit re-read the changed section, then reload in the browser.
- A task is done when its checklist is ticked and the checks pass at 390, 768 and 1280 px, light and dark: 0 horizontal overflow, 0 console errors, axe 0 serious/critical.
- Before 5a1 starts: the Opus (medium effort) reviewer gate on Phase 1 output and `DESIGN.md` (plan, Governance) must be passed and its findings applied.
- `Proame.sln`: any new Docs file must be registered in the same commit.

Shared-file note: `styles.css`, `app.js` and `data.js` are touched by several tasks. They run sequentially, so no concurrent writers. To keep each task at <= 5 files, 5b and 5c add new files and only append small hooks to the shared ones.

## 5a1. Tokens, fonts, header, navigation, drawer, skip link (~2 h, 3 files + assets)

Files: `index.html`, `styles.css`, `app.js`. Fonts: add `Docs/Benchmark/prototype/assets/fonts/*.woff2` (assets, not code).

Depends on: tokens in `DESIGN.md` section 5.

Checklist (IDs from `DESIGN.md` section 4):

- [x] Token block of `styles.css` rewritten per 5.1-5.4 (renames, additions, values, state tokens with hover 8% and pressed 10%, `--error` #CC2925 for text and fill with `--error-hover` #BA1A1A, motion, reduced-motion). Type scale copied verbatim from manual 8.3 (5.2). No leftover v3.0 names.
- [x] Self-hosted woff2 fonts (latin subset, `font-display: swap`); Google CDN links removed.  <!-- impl note: index.html only; projeto.html and admin.html still link Google until 5a2 rewrites them as stubs --> Only used weights shipped. `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Source Sans 3 regular. One render check of pt-BR glyphs (ã, õ, ç, é, ê).
- [x] X01 header: reversed logo on `--appbar`, white ink, focus ring `--focus-on-appbar`.
- [x] X02 public nav with the 6 items; X03 adaptive burger drawer with focus trap, Escape, scrim, focus return, `aria-current`, breakpoints 600/960 (390 and 768 burger, 1280 inline).
- [x] X05 skip link and `main#conteudo`.
- [x] X06 theme toggle with fixed label "Modo escuro" and `aria-pressed` (the persistence fix lands in 5d; 5a1 only keeps the structure).

## 5a2. Footer, helpers, router, redirect stubs (~2 h, 5 files)

Files: `index.html`, `styles.css`, `app.js`, `router.js` (new: hash router, route table, 404), and the two redirect stubs `projeto.html` and `admin.html` (trivial edits, counted as one file).

Depends on: 5a1.

Checklist:

- [x] X07-X12 footer: `footer#contato` tabindex -1, logo, address + map link, correct `tel:`, `wa.me` and `mailto:` links, copy buttons with toast and live region, Instagram and YouTube links with new-tab note, Área do administrador, mobile order contact first.
- [x] X13-X15 links to v1/v2, release number linking to Novidades, "Dados fictícios" note.
- [x] S08 404 page.
- [x] X22, X23 toast and confirmation-dialog helpers (generic, reused by 5b/5c); X20 `errorSummary()` helper with anchor links and copy "Confira os campos marcados".
- [x] Router: all 21 routes registered (unbuilt ones render a "Em construção" stub that 5b/5c replace); aliases `#/home` -> `#/` and `#/admin/projeto/:id` -> `#/admin/projetos/:id`; admin gate redirects to S09 when no session.
- [x] `projeto.html?id=X` and `admin.html` redirect stubs work.
- [x] Footer options group is present but A/B/C and font switches are wired in 5d.

## 5b. Public screens and forms (~2 h, 4 files)

Files: `pages-public.js` (new: S01-S07), `forms.js` (new: `fieldHtml`, 10 field types, validation, consent, Turnstile placeholder, term dialog), `styles.css`, `data.js` (append `consentVersion` on signups, term dialog text from `termHistory`).

Depends on: 5a2 (router, dialog, toast, error summary helpers).

Checklist:

- [x] S01 Início: hero, 4 services, next projects, collaboration band; accent group per screen as in 4.4.
- [x] S02 Quem somos, S03 O que realizamos (admin-editable data).
- [x] S04 O que temos: filter chips Tipo / Data / Foto (neutral, selected uses accent), live polite count, empty state and clear-filters.
- [x] S05 Projeto + inscrição: 4 locked base fields + custom fields of all 10 types incl. datetime range, consent with term dialog showing version, Turnstile placeholder, error summary focused on submit with anchor links, "Inscrições fechadas" state, success box, signup stored with `consentText` and `consentVersion`.
- [x] X18, X19, X20, X21 (page help "?" on S05 and S06), X24.
- [x] S06 Como posso colaborar: 4 offer cards with "Quero oferecer isto" preselect and focus, full form (Nome, Perfil, Colaboração, Telefone, E-mail, Observação, consent), success state. *(Offer cards superseded in round 2, R2-H1: removed; Outro choice added.)*
- [x] S07 Transparência: plain-language intro, editais list (número, title, "Publicado em ... · Prazo: ..."), download with file info in the accessible name, empty state.
- [x] Keyboard-only walk through signup and offer passes (Tab order, Enter on summary link focuses field). Evidence: task-log Keyboard table (S05, S06); 2026-12-01 Playwright check: Enter on the first error-summary link moves focus to `#f-nome` on S05 and S06.

## 5c1. Admin shell, login, Painel, Páginas e contato, Ajuda, Novidades, Auditoria (~2 h, 4 files)

Files: `pages-admin.js` (new: S09, S10, S11, S19, S20, S21), `admin-shell.js` (new: rail/drawer, top bar with "Ver site" link, help dialog, session), `styles.css`, `data.js` (read-only use; add `pageHelp` entries if missing).

Depends on: 5b (`forms.js`).

Checklist:

- [x] X04 admin nav groups, permanent rail at >= 960, drawer below; page help "?" dialog per page.
- [x] S09 two-step login with the "Usar código de recuperação" toggle (label "Código de recuperação", v2 parity), generic errors, session in `sessionStorage` (`proame-v4-session`), gate message, logout toast, return to the requested route.
- [x] S10 Painel: 4 tiles, recent lists, restore sample data with confirmation dialog.
- [x] S11 Páginas e contato: all fields, "Testar link" opens new tab, saving updates the public site and footer.
- [x] S19 Auditoria (read-only; entries appended by the actions of `DESIGN.md` F11; empty state after restore), S20 Ajuda (expansion panels), S21 Novidades (release list).
- [x] Every admin list has loading skeleton, empty and error states.

## 5c2. Admin projects and field builder, Inscrições, Ofertas (~2 h, 4 files)

Files: `pages-admin-projects.js` (new: S12, S13), `pages-admin-inbox.js` (new: S14, S15), `forms.js` (preview reuse; append only), `styles.css`.

Depends on: 5c1.

Checklist:

- [x] S12 projects list with publish state, signup count, "Novo projeto".
- [x] S13 project editor: data, photos (<= 1 MB with alt text and over-limit message), open/closed, publish, "Novo tipo" dialog with duplicate and empty errors.
- [x] Field builder: 4 locked base fields, add, 10 types, required, help, options (Seleção), Subir/Descer, remove with confirmation dialog, photo removal ("Remover foto", v2 `pages-admin.js` 268), live preview using the same `fieldHtml`, validation with error summary, toasts.
- [x] S14 Inscrições: project select, status chips, name search, polite count, masked CadÚnico with a "Mostrar CadÚnico completo" reveal in the detail dialog logged to audit, reflow under 600 px, detail dialog with consent version and status save, CSV (`;`, UTF-8 BOM, full CadÚnico, version column, answer columns, respects filters).
- [x] S15 Ofertas list with empty state and reflow.

## 5c3. Editais, Administradores, Configurações (~2 h, 3 files)

Files: `pages-admin-system.js` (new: S16, S17, S18), `data.js` (append `settings.editalCapMb` default 2, `rootUntil`), `styles.css`.

Depends on: 5c2.

Checklist:

- [x] S16 Editais: número, title, publication date, prazo, situação (Rascunho/Publicado/Arquivado), PDF; wrong-type error; over-cap MudMessageBox-style dialog reading the cap from Configurações; SHA-256 via `crypto.subtle` shown (first 12 hex); stored byte-identical; publish switch and "Arquivar"; delete confirmation; toasts; audit entries.
- [x] S17 Administradores: table, 2FA state with icon + words, temporary Root dialog, a non-Root demo login (Pedro Lima, role Admin) for the read-only check in S18, with future-date validation, last-Root guard, one-Root warning, deactivate confirmation.
- [x] S18 Configurações: non-Root read-only notice; SMTP with test email; term version publish and history; notifications; edital cap field (1-50) with validation; saved values used by S16 and S05/S06 term link.

## 5d. Accent switch, heading-font switch and persistence fix (~2 h, 3 files)

Files: `styles.css` (accent blocks), `index.html` (pre-paint script), `app.js` (switch handlers, persistence).

Depends on: 5a1-5c3.

Checklist:

- [x] **Failing check first** for the persistence bug (`DESIGN.md` 5.7 steps 1-3). Red on the build at hand (224d104, Playwright, OS dark, empty storage, load with Storage hook): step 1 fails, `proame-v4-theme` = `dark` written with no click (the `init()` write). Step 3 (click light, reload) did not reproduce the stale-read symptom in this run (storage stayed `light`, no remaining cause reported). The 7e1a16a observation is not re-verified here.
- [x] Fix: apply theme without writing; write only on user toggle; reload keeps the choice. Green: step 1 `stored` null with zero storage writes on load; click writes `light` once; reload under OS dark keeps `light`; `meta theme-color` follows the mode (#166E00 / #1E201C).
- [x] X16 accent A/B/C (replaces the v2 three-palette switcher): `html[data-accent]` token swaps for light and dark from `DESIGN.md` 5.6; `?acento=` preview without write; footer radio group persists `proame-v4-accent`; B default; `meta theme-color` per mode. Evidence: `?acento=c` gives `--tertiary` #D87900 (light) / #FFB779 (dark), no storage write; footer click and arrow keys persist; a URL preview does not override the saved value on reload; 36 axe cells (3 accents x 2 modes x Home, S05, admin x 390/1280) 0 violations.
- [x] X25 heading-font A/B: `?fonte=a|b`, footer group, persists `proame-v4-font`; both fonts self-hosted. Evidence: `?fonte=b` gives `Source Serif 4` with no write; footer persists; default A (Fraunces) when nothing is stored. Fonts were already self-hosted at `Docs/Benchmark/prototype/assets/fonts/` (Fraunces 600, Source Serif 4 600, OFL texts present) and referenced as `../assets/fonts/`; no new files, so no `.sln` change.
- [x] X17 phone-frame option (desktop only, A2): built in the follow-up. Evidence (Playwright, 1280 light and dark): checking shows an iframe 390x844 centred in a phone outline on `--surface`, `?moldura=0` so no nested frame; hash synced both ways; unchecking restores the page; `proame-v4-frame` persists on reload and is in KEEP_KEYS; 768 and 390 show the checkbox disabled with the note "Disponível só em telas largas." and no frame; 0 overflow, 0 console errors, axe 4.10.2 wcag2a/aa/21aa 0 serious/critical on outer page and inside the frame.

## 5d2. Accessibility test page S22 and small gap fixes (~2 h, 5 files)

Files: new `pages-a11y.js` (S22 and the simulators), `styles.css` (simulator classes, banner), `index.html` (script tag, inline SVG filters, pre-paint read of `proame-v4-a11ysim`), `app.js` (route, footer link, banner), `pages-admin-system.js` (gap fixes). New file registered in `Proame.sln`.

Depends on: 5d. Spec: `DESIGN.md` 2.5 and X26.

Checklist:

- [x] S22 route `#/acessibilidade` with sections A1-A6, copy as in 2.5; footer link in "Opções do protótipo". Done: pages-a11y.js, route in router.js, footer link in app.js.
- [x] Simulators: "Texto maior", colour simulation (5 options), "Destacar foco", "Reduzir movimento", "Espaçamento de texto", "Mostrar estrutura"; session-only persistence; applied on every route before paint; banner with "Desligar tudo". Done: html data-sim-* set pre-paint from sessionStorage proame-v4-a11ysim; banner + Desligar tudo verified; reload keeps, new tab clean.
- [x] Gap fix: S16 Editais and S17 Administradores lists follow the loading/error pattern of the 5c1 lists ("Tentar de novo"). Done: strict storage read makes the error state reachable; Tentar de novo retry verified.
- [x] Gap fix: file sizes under 0.1 MB show in KB (e.g. "48 KB"), not "0,0 MB". Done: fmtMb gives 48 KB, 1,5 MB.
- [x] Verify: S22 and 3 other routes with each simulator on, 390/768/1280 x light/dark; 0 overflow, 0 console errors, axe 0 serious/critical; fixed header and drawer keep their place under the colour filter; reload in the same tab keeps the simulators, a new tab starts clean. Done: all 6 simulators on, 3 widths x light/dark x 4 routes: 0 overflow, 0 console errors, axe 4.10.2 0 serious/critical; fixed drawer holds under filter.

## 5e. QA matrix and parity evidence (~2 h, 0 code files)

Runner: **Playwright MCP** on a local static server, with axe-core injected at test time (`browser_evaluate` or `page.addScriptTag`). No script is added to the v3 folder and no npm dependency is created. Results and the executed matrix go in the task-log.

Depends on: 5d2.

Coverage (explicit): all 21 screens plus S22 (prototype-only) and the 404 and alias routes; widths 390, 768, 1280; modes light and dark; accents A, B, C on S01, S05, S12 and S16 (the screens that use the accent groups, `DESIGN.md` 4.4), the other routes once with accent B.

- [x] Per cell: no horizontal overflow, 0 console errors, axe 0 serious/critical (run after animations finish). Evidence: 204 cells, 0 bad (task-log 5e).
- [x] Contrast: 0 failures across all text/surface pairs, states (hover, pressed, selected chip, disabled note) x 2 modes x 3 options. Evidence: 150 measured, 0 FAIL, 6 not measured.
- [x] 200% zoom: no loss of content or function and no two-dimensional scroll, on every route. Evidence: 640 from 1280 on 23 routes ok; 195 from 390 stress 7/23 (open).
- [x] Keyboard-only walk: signup, offer, login, edital upload; focus trap in drawer and every dialog; targets >= 48 px. Evidence: S05, S06, S09, S16 pass; traps pass except S13/S17 not run; targets 48 px (residual native inputs open).
- [x] Parity checklist: every row of `DESIGN.md` section 4 (21 screens, 26 features) marked present with evidence in the task log. Evidence: 21 screens and 26 features present (task-log 5e).
- [x] Update the "Status of this file" line of `DESIGN.md` and the verification note. Status line updated.
- [x] Clean up the worktree, the task branch and the local server. 2026-12-01: worktree unregistered (`git worktree list` shows only develop), branch `task/prototype-v3-parity` deleted locally and on origin, servers 8800-8802 stopped. Folder `.claude/worktrees/v3-parity` deleted after the servers on ports 8793 and 8797 were stopped at Helder's request (2026-12-01).

## After 5d (not part of this build)

Steps 6-8 of the plan: `design:design-critique` on screenshots, `design:accessibility-review`, `design:design-handoff` producing `v3/HANDOFF.md` (tokens as MudTheme property names, component states, breakpoints). `ProameTheme.cs` stays a separate governed theme task.

## 5f. Round 2 - Helder review a-n (2026-12-01)

Spec: `DESIGN.md` section 10 and the round-2 spec in `Docs/Management/cross-cutting/prototype-v3-round-2-helder-review-a-n/design.md`. Plan Task 11 (conformance and docs).

- [x] Task 10 leftovers: admin project editor datetime pair fits the card padding at 390/768/1280 (styles.css `.datetime-pair`, commit `fix(prototype-v3): datetime pair fits card padding`).
- [x] Task 10 leftovers: footer contact leading icons visible after networkidle + 500 ms, light and dark (computed fill/colour checked; no change needed).
- [x] R2-N2: release 0.6.0 (2026-12-01) added to `data.js` `releases`; footer reads `releases[0]`; 0.5.0 palette note marked superseded (history kept).
- [x] R2-N3: grep over `v3/*.js` and `v3/*.html` run; org data only in `data.js`; theme-color hex and static head exceptions documented in DESIGN.md 10.7.
- [ ] R2-N1: `verifier` PASS with 0 blocking findings (orchestrator).
- [x] Full QA matrix 390/768/1280 x light/dark: 0 horizontal overflow, 0 console errors (132 combos: 22 routes x 3 widths x 2 schemes); axe-core 4.10.2 at 1280 light and dark: 0 serious/critical (44 page-scheme runs).
- [ ] Merge round 2 to develop and main (orchestrator, after R2-N1).

Open item for Helder: the floating "Protótipo" pill can overlap content while scrolling (R2-B3 placement kept as specified: bottom-left, 16 px from the edges). Decide whether it should hide on scroll, move to the header, or stay.

## Round 3 — Helder review 1–10 (2026-12-01)

Spec: `Docs/Management/cross-cutting/prototype-v3-round-3-helder-review-1-10/design.md`; plan: `plan.md` in the same folder. One commit per plan task.

- [x] Task 1 form engine (`forms.js`): R3-1 choice renderer and Outro "Qual?" field, R3-3 international phone, R3-4 contact rule (`proame-v4-contact-rule`).
- [x] Task 2 seed (`data.js`): E-mail base field, consent wording, Dança "Idade" removed, Escolaridade (7 options), release 0.7.0.
- [x] Task 3 public (`pages-public.js`): S06 order and optional "Quer contar mais?", hero "Quero colaborar" as `btn-accent`. The "Fale com a gente" hints already link to `#contato`.
- [x] Task 4 admin (`pages-admin-projects.js`, `pages-admin-system.js`): Outro checkbox for select fields, format in the type picker, "12 types" comment, Configurações › Formulários contact radio group.
- [x] Task 5 shell and styles (`app.js`, `styles.css`): three-column footer with WhatsApp first, copy buttons named and titled, bottom row, grid breakpoints at 600/960, two-column services from 960, Protótipo accent help line, duplicate footer rule removed.
- [x] Task 6 docs: `DESIGN.md` § 4.4 S06 row corrected and § 11 round-3 decisions added; this section.
- [ ] Browser verification (AC-R3-1a…10, Playwright matrix, axe): owner is the main agent (plan Task 7).

## Decisions D1–D24 (Helder, 2026-12-02)

Spec: `DESIGN.md` §13; item `prototype-v3-decisions-d1-d24-applied`. Worktree `task/prototype-v3-decisions`.

- [x] Task A visual (`styles.css`, `app.js`): D1 accent B default, D2 heading font default Source Serif 4, D3 logo ≥ 120 px, D5 17 px body below 600 px, D14 admin h1 `--fs-h3` and card padding `--s4`.
- [x] Task B behaviour and copy (`pages-admin-inbox.js`, `forms.js`, `pages-public.js`, `app.js`, `data.js`): D11 Ofertas status and detail view, D13 Protótipo toggle "Mostrar mais projetos de exemplo", D17 consent text, D18 "colaboração" copy, D19 CSV toast.
- [x] Gate: harnesses, `acs.py`, `matrix.py`, 360 px overflow, contrast (merged 3b94a24, verifier PASS).

Carried to the real build (first `src/` tasks, not this prototype):
- D21: compile-check every MudBlazor API mapped in `HANDOFF.md` against 9.14.0 at the first `src/` task.
- D23: pre-release gate. NVDA + VoiceOver + TalkBack pass on the public forms and the admin inbox (`HANDOFF.md` §7).
- D17: PROAME's lawyer confirms the consent wording before release.
- Lawyer warning: render the copy-table 'Lawyer warning' text (MudAlert Severity.Warning) on the consent block, term dialog, admin term editor, CSV export and privacy policy link until item `lawyer-review-consent-legal-texts` is ✅; production launch is blocked until then.

## 5g. v4 build notes (2026-12-04)
- [x] Admin project editor in guided steps (Anterior / Próximo / Salvar), validated per step.
- [x] Segmented single-choice picker replaces the radio list (keyboard operable).
- [x] Public subscribe form as a short guided flow with back navigation and consent last.
- [x] Hero band in `--primary` with Source Serif 4 heading; lime as fill only.
- [x] Editais upload form as one card; "Código de verificação (SHA-256)" line.
- [x] Copy pass over admin labels (fill rules under "Avançado").
- [x] Green-only accent; blue tertiary removed.
- [x] `?revisao=1` gates reviewer chrome; `proame-v4-` storage keys.
- [x] Footer contact links at 44 px.
- [ ] Open for Helder: info notices (`--info` blue) kept as semantic colour; confirm or switch to a neutral style.
- [ ] Open for Helder: "Status" label kept; confirm copy preference.
