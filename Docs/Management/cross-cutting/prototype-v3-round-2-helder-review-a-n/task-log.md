# Task log — Prototype v3 round 2

### Checkpoint
- Step: batches 1–2 (Tasks 0–6) done on branch (..bcd3913); batch 3 (Tasks 7–9) dispatched; next: reviews (10), docs+verifier (11).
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
