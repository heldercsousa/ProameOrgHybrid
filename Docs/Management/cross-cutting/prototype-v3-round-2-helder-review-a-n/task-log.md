# Task log — Prototype v3 round 2

### Checkpoint
- Step: Tasks 0–10 done on branch (..66271cb); next: Task 11 (release 0.6.0, docs, full matrix), verifier, merge.
- Context manifest: design.md · plan.md · Docs/Benchmark/prototype/v3/DESIGN.md
- Updated: 2026-12-01

## Reviews
- Spec review (fresh spec-reviewer): FAIL, 4 blocking + 13 non-blocking → all addressed in design.md (corner, Home empty state, LGPD AC R2-L4, F2/F4 precedence, plus I4, N3, exact strings, page list, 0.6.0).
- Plan review (fresh plan-reviewer): PASS with minor issues → fixed (page list, R2-J1 check, file names, Task 10 dependency, native date check).

## Batch 1 — Tasks 0–3 (To Review)
### Changed files
- v3/DESIGN.md (§10 Round 2) · v3/app.js · v3/admin-shell.js · v3/styles.css
### Evidence
- A1–A5, B1–B3, C1, C2, D1 PASS (Playwright 390/1280; dark-mode overflow and axe deferred to Tasks 10–11).
- Footer landmark renamed "Rodapé" (J1 head start). Showmodal did not trap Tab in Chromium → explicit wrap handler.
- Carried to batch 2: stale pre-paint comment in index.html, dead `.footer-options` CSS.

## Batch 2 — Tasks 4–6 (To Review)
### Changed files
- v3/pages-public.js · v3/pages-admin-system.js · v3/pages-admin-inbox.js · v3/forms.js · v3/data.js · v3/styles.css · v3/index.html
### Evidence
- G1 PASS (h1 left 16 px @390, 64 px @1280 on 6 pages; baseline 405.56 px FAIL). F1–F6 PASS. H1–H5 PASS. Review Focus 3, 4 PASS. 390/1280 light+dark: 0 console errors, 0 overflow.
### Builder decisions (recorded in design.md § Builder decisions)
- Situação from dates only · Tipo chips list only types with published projects · blank threshold stored as 0, missing = 7 · threshold must be integer ≥ 0 ("Informe um número inteiro, a partir de 0.") · Configurações section "Projetos públicos" · the 4 explanatory cards removed (H1) · new copy `collab.otherText` → ux-copy in Task 10.

## Batch 3 — Tasks 7–9 (To Review)
### Changed files
- v3/forms.js · v3/pages-admin-projects.js · v3/pages-public.js · v3/pages-admin-inbox.js · v3/pages-admin-system.js (admin Editais lives here) · v3/app.js (emptyWanted/emptyState) · v3/data.js · v3/styles.css
### Evidence
- L1–L4, M1–M4, I1–I4 PASS in 390/1280 × light/dark (T7 72/72, T8 76/76, T9 108/108 scripted checks); 0 console errors, 0 overflow.
### Builder decisions
- Paste keeps the last N digits (phone 11, CEP 8, NIS 11); NIS now exactly 11 digits (was 9–11). Home strip heading "Projetos" → "O que temos" (R2-I3). Editais empty-state action focuses the upload field. Commit trailer named Haiku 5.5 (subagent model) — accepted, history not rewritten.
- To check in Task 10: empty-state copy containing the literal "PROAME" (R2-N3 — must come from `S.org`).

## Task 10 — Review passes (To Review)
### Changed files
- v3/app.js · v3/admin-shell.js · v3/forms.js · v3/pages-public.js · v3/pages-admin.js · v3/pages-admin-projects.js · v3/pages-a11y.js · v3/data.js (`org.city`) · v3/styles.css — commit 66271cb
### Evidence
- R2-J1/J3 removals: brand link name duplicated by img alt (img now aria-hidden) · footer "Contato" region duplicating its h2 → plain div · separate "(abre em nova aba)" text nodes on Instagram/YouTube (kept only in the map link name) · "Informação:" prefix on 2 info alerts · choice-card radios: name = title, description via aria-describedby · builder Subir/Descer, checkbox and help labels now name the field. Residual (accepted): "Projetos" breadcrumb + rail link share a name; per-row "Início/Fim"/"Descrição da foto" repeat.
- axe-core 4.10.2, 11 pages × light/dark: 0 serious/critical; 1 moderate (heading-order on O que temos).
- ux-copy: no wording changed; admin e-mail example → "como nome@exemplo.com." (design message list).
- design-critique 390/1280: High — hero "Quero colaborar" second accent → btn-outline. Medium — count line spacing; odd last choice card spans two columns. Open → Task 11: editor datetime "Fim" touches card edge @1280; footer contact icons to confirm visually. Open → Helder: Protótipo pill overlaps content while scrolling (R2-B3 places it literally).
- Contrast from tokens: ink-2/surface 8.06:1 · ink-2/bg 8.95:1 · primary/bg 6.14:1 · white/tertiary 6.43:1 · outline/surface 3.85:1.
- R2-N3: org name, city, e-mail, phone only in data.js across page/component code. Exceptions (static head markup): index.html title + meta description; admin.html/projeto.html redirect titles. theme-color: `#166E00` (light) and `#1E201C` (dark) — the only raw hex outside styles.css tokens.
- Sweep 390/1280 × light/dark, 11 pages: 0 overflow, 0 console errors.
