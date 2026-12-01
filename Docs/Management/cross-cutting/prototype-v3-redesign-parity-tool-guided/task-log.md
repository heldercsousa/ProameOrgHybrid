# Task log — prototype-v3-redesign-parity-tool-guided

---
## Task: 5e QA matrix
**Plan:** `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/plan.md`
**Status:** To Review
**Started:** 2026-12-01
**Completed:** 2026-12-01

### Changed files:
- `Docs/Benchmark/prototype/v3/app.js` (4dad0ef: `syncTitle`, `<title>` follows the route)
- `Docs/Benchmark/prototype/v3/styles.css` (699af98 table-wrap; 1c1287d targets use `--target`, 48 px)
- `Docs/Benchmark/prototype/v3/BUILD-TASKS.md` (5e boxes)
- `Docs/Benchmark/prototype/v3/DESIGN.md` (line 7 status)
- `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/task-log.md`
- `Proame.sln`

### Method
Playwright (node + playwright-core + system Chrome) run from the session scratchpad, outside the repo, against `python -m http.server 8799` rooted at `Docs/Benchmark/prototype`; axe-core injected at test time. No script and no npm dependency added to the repo. Admin routes reached through the UI login (`ana@exemplo.org`, any password, any 6-digit code).

### Matrix (checklist 1)
Routes: 21 screens + S22 + 404 + aliases. Widths 390, 768, 1280. Modes light and dark. Accents A, B, C on S01, S05, S12, S16; other routes once with B. Checks: no horizontal overflow, 0 console errors, axe 0 serious/critical, theme and accent attributes applied.

| Run | Cells | Bad |
|-----|-------|-----|
| Initial run | 204 | 0 (title and table-wrap defects found by other checks) |
| After title fix 4dad0ef | 204 | 0 |
| After target-size fix 1c1287d | 204 | 0 |

### Contrast (checklist 2)
150 samples (text/surface pairs, hover, pressed, selected chip, disabled note) x light/dark x accents A/B/C: **0 FAIL**. 6 samples not measured (chip accent selector absent on the sampled route). Disabled controls are exempt (WCAG 1.4.3).

### Zoom (checklist 3)
| Test | Result |
|------|--------|
| 640 CSS px viewport from 1280 (= 200%), 23 routes | 23 ok after 699af98 (no 2D scroll, no content lost) |
| 195 CSS px from 390 (stress; WCAG 1.4.10 reference is 320) | 7 of 23 ok; 16 overflow by about 54-176 px: OPEN |

### Keyboard (checklist 4)
| Flow | Result |
|------|--------|
| S09 login | focus on `#l-email`, Enter to `#l-code`, Enter to Painel: pass |
| S05 signup | all fields reachable by Tab; Enter on submit: invalid gives error summary, valid gives success text: pass |
| S06 offer | same as S05: pass |
| S16 edital upload | fields and file input reachable by Tab; the native picker cannot be driven headless, file attached with `setInputFiles`; Enter on submit gives toast "Edital enviado. Ele ainda não está publicado.": pass |
| Focus trap, Esc, focus return | PASS: S16 over-cap, S16 Excluir confirm, S05 term, S05 help, S06 term, drawer 390, S14 detail |
| Not individually trapped | S13 remove-field and S17 dialogs (same `sheet` helper): OPEN, low risk |
| Targets >= 48 px | before: controls were 44 px; fixed in 1c1287d. Remaining under 48: native checkbox/radio inputs (24 px; label rows are 48 px), footer "Início" link (now 48x48), admin switch inputs (44x24; label rows 48 px) |

Tab from the last control of a native modal `<dialog>` passes to the browser UI (`activeElement` BODY): the native modal cycle, not a leak.

### 5d2 open items (checklist 5)
- `<title>` after hash navigation: was static (defect, fixed in 4dad0ef), verified per route.
- Banner height at 390 with all simulators on: 263 px (271 px after 1c1287d), about 29% of a 900 px viewport. 12 cells (6 routes x light/dark): 0 overflow, 0 axe serious/critical, 0 console errors.
- Header not fixed: note only.

### Defects fixed
| Commit | Defect | Root cause / fix |
|--------|--------|------------------|
| 4dad0ef | `<title>` stale after hash navigation | S22 set it and nothing restored it; `syncTitle` in router render and notFound |
| 699af98 | Editais table widened the document at 640 px | sr-only caption escaped the scroller; `.table-wrap` positioned and clipped |
| 1c1287d | Targets 44 px against 48 px spec (`--target`) | 17 hard-coded values replaced by `var(--target)`; `.btn-text`, `.skip`, `.section-head a` get min-height |

### Parity checklist (checklist 6), status in v3.1
Evidence: routed and matrix cell passes with the h1 present; S05, S06, S09, S14, S16 also by keyboard run; footer and form facts from a DOM probe.

| ID | Status | Evidence |
|----|--------|----------|
| S01-S04 | present | routes `/`, quem-somos, servicos, projetos in matrix; 6-item nav |
| S05 | present | term dialog, help dialog, Turnstile placeholder, 10 fields (text, tel, select, checkbox, datetime-local, textarea), error summary with 7 anchors |
| S06 | present | submit success by keyboard; term dialog trap pass |
| S07 | present | transparencia in matrix; edital download |
| S08 | present | 404 cells in matrix |
| S09 | present | two-step login by keyboard |
| S10 | present | Painel h1; "Restaurar dados de exemplo" |
| S11 | present | admin/paginas in matrix |
| S12 | present | admin/projetos in matrix, 3 accents |
| S13 | present | builder: Novo tipo, remove field/photo, Subir/Descer; remove-confirm trap pass (steps 6-8); photo-count cap was missing, now enforced (max 6, assumption) |
| S14 | present | filters, detail dialog (trap pass), Baixar CSV |
| S15 | present | admin/ofertas in matrix |
| S16 | present | upload, cap dialog, Excluir confirm |
| S17 | present | grant, deactivate, reactivate buttons (dialog trap not individually run) |
| S18 | present | cap setting, test e-mail, publish new version |
| S19-S21 | present | h1 Auditoria, Ajuda, Novidades; matrix cells |
| X01 | present | header logo |
| X02 | present | Início, Quem somos, O que realizamos, O que temos, Como posso colaborar, Transparência |
| X03 | present | drawer trap pass at 390 |
| X04 | present | admin shell nav (rail + drawer) in matrix cells |
| X05 | present | skip link and `main#conteudo` |
| X06 | present | "Modo escuro" label; persists (`proame-v3-theme`) |
| X07 | present | `footer#contato` |
| X08 | present | `tel:+5561991616494`, `wa.me/5561991616494`, `mailto:` |
| X09 | present | 3 "Copiar" buttons |
| X10 | present | address with "Ver no mapa (abre em nova aba)" |
| X11 | present | Instagram and YouTube with new-tab note |
| X12 | present | "Área do administrador" link |
| X13 | present | "Protótipo v1", "Protótipo v2" |
| X14 | present | "Versão 0.5.0. Ver novidades" |
| X15 | present | "Protótipo com dados fictícios" |
| X16 | present | accent radios A/B/C (roxo, azul-violeta, âmbar), token swap |
| X17 | present | Corrected: the 5e check was wrong (checkbox did nothing). Built in the X17 follow-up; checking shows an iframe 390x844 centred in a phone outline on `--surface`, `?moldura=0` so no nested frame; hash synced both ways; unchecking restores the page; `proame-v3-frame` persists on reload and is in KEEP_KEYS; 768 and 390 show the checkbox disabled with the note "Disponível só em telas largas." and no frame; 0 overflow, 0 console errors, axe 4.10.2 wcag2a/aa/21aa 0 serious/critical on outer page and inside the frame. |
| X18 | present | term dialog with version (S05, S06) |
| X19 | present | Turnstile placeholder in S05 |
| X20 | present | "Confira os campos marcados" with anchors |
| X21 | present | help "?" button and dialog (S05) |
| X22 | present | toasts (S16, S05, S06) |
| X23 | present | confirmation dialogs: Excluir, over-cap, detail |
| X24 | present | 10 field types in the builder select; rendered in S05 |
| X25 | present | heading-font radios A/B; Fraunces and Source Sans 3 loaded |
| X26 | present | S22 and simulators; 12 of 12 simulator cells clean |

Totals (corrected in steps 6-8: the earlier 21/21 overstated S13, whose photo-count cap (F5) was not enforced until steps 6-8): screens **21 present, 0 partial, 0 missing**; features **26 present, 0 partial, 0 missing**.

### Open items
1. 195 px stress reflow: 16 of 23 routes overflow by 54-176 px (below the 320 px WCAG reference; 640 from 1280 passes everywhere). DESIGN states no 195 px requirement: spec ambiguity.
2. Under 48 px: native checkbox/radio and switch inputs (label rows are 48 px); footer "Início" link now 48x48 (follow-up).
3. S13 remove-field and S17 dialogs not individually focus-trapped.
4. Banner at 390 with all simulators on is 263-271 px (about 29% of a 900 px viewport).
5. Header is not fixed (note only).
6. Native file picker not drivable headless; `setInputFiles` used.
7. 6 contrast samples not measured (chip accent selector absent).
8. (closed in the X17 follow-up)
9. Cleanup of worktree, task branch and server: deferred to final cleanup.

### Build notes
Static prototype, no .NET build. Matrix after final fix: cells 204, bad 0. Commit: `test(prototype-v3): 5e QA matrix and parity evidence`.

---
## X17 follow-up: phone-frame preview, footer target size
**Status:** To Review

### Changed files:
- `Docs/Benchmark/prototype/v3/app.js`
- `Docs/Benchmark/prototype/v3/styles.css`
- `Docs/Benchmark/prototype/v3/admin-shell.js`
- `Docs/Benchmark/prototype/v3/BUILD-TASKS.md`
- `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/task-log.md`

### Verification
Evidence (Playwright, 1280 light and dark): checking shows an iframe 390x844 centred in a phone outline on `--surface`, `?moldura=0` so no nested frame; hash synced both ways; unchecking restores the page; `proame-v3-frame` persists on reload and is in KEEP_KEYS; 768 and 390 show the checkbox disabled with the note "Disponível só em telas largas." and no frame; 0 overflow, 0 console errors, axe 4.10.2 wcag2a/aa/21aa 0 serious/critical on outer page and inside the frame. Footer "Início" link measured 48x48 (`min-width: var(--target)`). Server on port 8800 stopped.

---
## Steps 6-8: critique, accessibility review, handoff
**Status:** To Review | **Date:** 2026-12-01

### Changed files
- `Docs/Benchmark/prototype/v3/pages-admin-projects.js` (photo-count cap, max 6)
- `Docs/Benchmark/prototype/v3/DESIGN.md` (F5 cap + copy row, tagged impl decision)
- `Docs/Benchmark/prototype/v3/HANDOFF.md` (new)
- `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/task-log.md`
- `Proame.sln` (HANDOFF.md registered)

### Critique summary (design-critique, 6 pages x 390/1280 x light/dark)
No clear low-risk cosmetic findings, so no style edits. Deferred recommendations:
- Project page photo placeholder is a large empty block; give it an empty-state treatment.
- "Cad. Único" label differs from "CadÚnico" elsewhere; copy decision.
- Photo cap value (6) is an assumption; Helder to set the real number.

### Accessibility summary (WCAG 2.1 AA, axe-core 4.10.2)
- 42-cell sweep (pages + S22, 390/768/1280, light/dark): 0 overflow, 0 console errors, 0 axe violations of any impact.
- Keyboard: focus trap, Esc and focus return pass for S13 remove-field and S17 deactivate / temporary Root.
- Not covered: real screen readers (NVDA, VoiceOver, TalkBack); headless Chrome only.

### F5 result
DESIGN F5 had no photo-count cap and the editor did not enforce one. Implemented `MAX_PHOTOS = 6` with a pt-BR block message; 7 uploads left 6 photos plus the error, remove-then-add cleared it. Spec gap (Blocking: No): 6 is an assumption tagged in DESIGN; Helder decides the final number.

### Verification
Editor re-checked at 390/768/1280, light and dark: 0 overflow, 0 console errors, axe 0 serious/critical. Build: n/a (static prototype).
