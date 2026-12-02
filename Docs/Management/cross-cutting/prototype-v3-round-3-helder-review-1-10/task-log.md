# Task log — Prototype v3 round 3 (Helder review 1–10)

### Checkpoint
- **Step:** round 3 done — verifier blocker fixed (1169966), suites re-run green; next = merge to develop/main, backlog ✅, cleanup.
- **Context manifest:** `design.md` · `plan.md` · `Docs/Benchmark/prototype/v3/forms.js` · `data.js` · `pages-public.js` · `app.js` · `styles.css` · `DESIGN.md`
- **Reviews:** spec-reviewer FAIL → 3 blockers fixed in design.md; plan-reviewer FAIL → 4 issues fixed in plan.md (Task 7 added, strings inlined, Files/Consumes, Review Focus checks).

## 2026-12-02 — Round 3 implemented and verified — To Review → Done

Branch `task/prototype-v3-round3` (commits 93aa2ba..1169966), merged to develop and main.

### Changed files
- `Docs/Benchmark/prototype/v3/forms.js` — single-choice engine (≤ 6 radios / > 6 select), Outro → "Qual?", international phone, contact rule, summary focus.
- `Docs/Benchmark/prototype/v3/data.js` — 0.7.0 seed, project base block with optional E-mail, no Idade on Dança, consent v3.
- `Docs/Benchmark/prototype/v3/pages-public.js` — S06 order, "Quer contar mais?", hero accent, footer, services list, contact copy.
- `Docs/Benchmark/prototype/v3/pages-admin-projects.js` — field editor (masks/special fields); `pages-admin-system.js` — Configurações contact setting; `app.js` — accent help.
- `Docs/Benchmark/prototype/v3/styles.css` — choice grid span, footer grid, service/project grids, field alignment.
- `Docs/Benchmark/prototype/v3/DESIGN.md`, `BUILD-TASKS.md` — R3-1..R3-10 decisions and MudBlazor mapping.

### AC traceability matrix
| AC ID | Criterion | Implementation location | Test (Playwright `acs.py` / `matrix.py`) |
|---|---|---|---|
| AC-R3-1 | Outro shows required "Qual?" | forms.js | 1a Qual visible / aria-describedby / RF1 hidden on switch |
| AC-R3-1b | ≤ 6 options radios, > 6 select | forms.js | matrix form render checks |
| AC-R3-1c | maxlength 120, "Informe qual." | forms.js | 1c maxlength 120 / 1c empty Qual blocks |
| AC-R3-2 | Hero CTA uses accent, A/B switch | pages-public.js, styles.css | 2 hero btn-accent / 2 accent switch |
| AC-R3-3 | International phone unmasked, BR mask | forms.js | 3 intl unmasked / 3 BR mask / 3 intl error / RF2 |
| AC-R3-4 | Contact rule setting + messages | forms.js, pages-admin-system.js | 4 rule either/phone/email/none / 4 setting |
| AC-R3-5 | Project block E-mail, no Idade | data.js | 5.1 E-mail field / 5.2 no Idade |
| AC-R3-6 | Admin masks / special fields | pages-admin-projects.js | matrix admin pages, manual review |
| AC-R3-7 | Services 2/1, projects 3/2/1 cols | styles.css | 7 services cols / 7 projects cols @1280/768/390 |
| AC-R3-8 | Copy buttons named, inline | pages-public.js | 8 copy buttons named |
| AC-R3-9 | WhatsApp first, hints link | pages-public.js | 9 WhatsApp first |
| AC-R3-10 | Navegue/Contato tops aligned | styles.css | 10 heading tops within 2px |
| Release | 0 overflow, 0 errors, axe 0 | all | matrix.py |

### Verification evidence
- `acs.py`: **31/31 PASS**. `matrix.py`: **132 combos** (pages × 390/768/1280 × light/dark), **0 overflow, 0 console errors, axe 44 pages 0 serious/critical**.
- Tool order run: frontend-design → design-critique (fixed field stretch, footer baseline, services gap) → accessibility-review + axe (0 violations on colaborar error state; focus to summary; 48 px copy buttons) → ux-copy (contact promises made truthful under every contact rule; success text branches on no contact) → Playwright matrix → verifier.
- Intentional, accepted: Perfil radios vs Colaboração cards (same behaviour, descriptive options get cards); floating "Protótipo" button is prototype-only chrome.
- Verifier: **FAIL, 1 blocker** — project signup kept the base Telefone required, ignoring the R3-4 rule ("Somente e-mail", "Nenhum", "either"). Fixed in 1169966 (`data.js`: Telefone is a non-required locked base field). Re-check `proj.py` on `projeto/p-danca`: either → error on both + "(ou e-mail)/(ou telefone)"; phone → "Telefone *"; email → "E-mail *"; none → no error, both "(opcional)". Re-run after fix: acs 31/31, matrix 132 / 0 / 0 / axe 0.
- Verifier warnings, dispositions (pinned in design.md R3-4 note): Outro counts toward the ≤ 6 / > 6 threshold (it is one more choice to scan); "(ou e-mail)"/"(ou telefone)" label markers; "Quer contar mais?" maxlength 500 always; exact contact-copy strings.
