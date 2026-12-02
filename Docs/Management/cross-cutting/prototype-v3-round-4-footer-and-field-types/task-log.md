# Task log: prototype v3 round 4 (footer contact + field-type settings)

### Checkpoint
- **Step:** round 4 closed. T1–T5 and 4 ITFs committed on `task/prototype-v3-round4` (HEAD c83b07f). Wave-0 regression run green (T6 entry below). Closed: verifier PASS (recorded in the deep-review task-log, W0 entry), merged into develop and main, backlog ✅ (W9-11). Follow-up work continues in `cross-cutting/prototype-v3-deep-review/`.
- **Context manifest:**
  - `design.md` + `plan.md` (this folder)
  - `Docs/Benchmark/prototype/v3/app.js`, `styles.css`, `forms.js`, `field-rules.js`, `pages-admin-projects.js`, `data.js`
- **Updated:** 2026-12-02
---
## Task: T3b Public forms: numbers, text, hints, error a11y
**Plan:** Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md
**Status:** To Review
**Started:** 2026-12-02
**Completed:** 2026-12-02

### Changed files:
- `Docs/Benchmark/prototype/v3/forms.js`
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md` (dated note, T3b)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md` (Task 3b boxes ticked)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`

### Build notes
Build: n/a (prototype, no .NET change) | Scratch: t3b_forms.py 30/30, rules_test.py 141/141, t3a_forms.py 27/27 | 0 console errors
Files written and re-read: forms.js (listener, fieldHtml, validateField, answersFor), design.md note, plan.md ticks

### AC matrix (T3b)
| AC | Implementation | Test |
|---|---|---|
| AC-R4-3b | forms.js applyNumber / fieldHtml NUMERIC branch, hint in help | t3b: integer, decimal, money hint, out-of-range message |
| AC-R4-3c | allowNeg from effectiveMin < 0 | t3b: blank min "-5" -> "5"; min -10 keeps "-5" |
| AC-R4-3f | maxlength + counter c-key; validateValue for text/textarea | t3b: 10/20 message, "10/1000", aria-live polite |
| AC-R4-4c | checkbox validateValue, aria-required | t3b: checkbox message and aria-invalid |
| AC-R4-4e | required before validateValue; empty optional skips | t3b: required-only message; optional submits |
| AC-R4-4f | aria-required, aria-invalid, describedby, summary focus | t3b: attributes and activeElement = form-summary |
| Review Focus 1 | parseNumber on display value | t3b: paste "R$ 1.234,56" -> "1.234,56", canonical 1234.56 |
| Review Focus 2 | applyNumber caret from right | t3b: Backspace after "1" in 1.234 -> "234", caret 0 |

### Spec notes / deviations
- Spec note in design.md (T3b): number and money answers store the formatNumber display string, as interval answers already do.
- Review Focus 2 says "press Delete" after "1"; that removes the ".", not the digit. The scratch test uses Backspace (deletes the digit before the separator).
- Open (not changed): on an integer field, pasting "1.234,56" gives "123.456" because "," is dropped, not truncated. Needs a Helder decision.

---
## Task: Round 4 T4a — admin type picker and interval card (+ T3b fixups A1/A2)
**Plan:** Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md (Task 4a)
**Status:** To Review
**Started:** 2026-12-02
**Completed:** 2026-12-02

### Changed files:
- `Docs/Benchmark/prototype/v3/forms.js` (fixups A1 paste, A2 raw; commit dab54f9)
- `Docs/Benchmark/prototype/v3/pages-admin-projects.js`
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md` (T3b note (a) replaced; T4a dated note)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md` (Review Focus 2 Backspace; Task 4a boxes ticked)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`

### Build notes
Build: n/a (prototype, no .NET change) | Scratch: t4a_fix.py 19/19, t4a_admin.py 20/20, t3a_forms.py 27/27, t3b_forms.py 30/30, rules_test.py 141/141 | 0 console errors
Files written and re-read: forms.js (paste listener, answersFor), pages-admin-projects.js (picker, intervalCardHtml, builderItemHtml, change handler, save/validate options guard), design.md notes, plan.md ticks

### AC matrix (T4a)
| AC | Implementation | Test |
|---|---|---|
| AC-R4-3a | fieldTypeOptionsHtml from TYPES (4 optgroups, label — format) | t4a_admin: 4 groups in order, 16 options, Data/Hora/Telefone text |
| AC-R4-4b | change handler data-fb=type -> R().switchType | t4a_admin: number min/max dropped; required text -> interval gives both ends; date max=today kept |
| AC-R4-4d | switchType (same as 4b) | t4a_admin: textarea 3000 -> Texto curto 500; time min/max kept on Intervalo de horas |
| Plan 4a card | intervalCardHtml (startRequired, rule, endRequired, help, time-range note) | t4a_admin card checks |

### Spec notes / deviations
- Spec note in design.md (T4a): rule label "Regra entre início e fim" is my wording (not in spec); card is a div, not a fieldset.
- AC-R4-4d decimal(2) min 0,5 -> integer blocking by C-3 is not in 4a (the config check UI is Task 4b); not tested here.
- Save and validate read `options` only for select, because switchType drops options for other types (was a crash on save after a type switch).
- Review fixup A1 resolves the "open" paste issue noted under T3b.


---
## Task: Round 4 T4b — admin builder settings with live conflict checks
**Plan:** Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md (Task 4b)
**Status:** To Review
**Started:** 2026-12-02
**Completed:** 2026-12-02

### Changed files:
- `Docs/Benchmark/prototype/v3/pages-admin-projects.js`
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md` (dated T4b note, §3–§4)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md` (Task 4b boxes ticked)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`

### Build notes
Build: n/a (prototype, no .NET change) | Scratch: t4b_admin.py 111/111 (Red: 67 FAIL before implementation, `scratchpad/r4/red_4b.txt`) | rules_test 141/141, t3a_forms 27/27, t3b_forms 30/30, t4a_fix 19/19, t4a_admin 20/20 | 0 console errors
Files written and re-read: pages-admin-projects.js (helpers, rulesHtml, intervalCardHtml, builderItemHtml, renderPreview, validate, bindEditor), design.md note, plan.md ticks

### AC matrix (T4b)
| AC | Implementation | Test |
|---|---|---|
| AC-R4-2 | Exibição select (`fb-display-<key>`), preview via forms.js radios/select | t4b: 3 values, default Automática, 9 options forced to Botões → radios + C-12 note; 4 options forced to Lista → dropdown |
| AC-R4-4a | checkConfig through `syncChecks` (block → `error-msg` + aria-invalid; warn → note); `validate()` blockers | t4b: 12 block rules (C-1, C-3–C-7b, C-13–C-17) save blocked + summary link; 5 warn rules (C-2, C-8, C-9, C-10, C-12) save goes through; live C-1 on input |
| AC-R4-4f | aria-invalid + aria-describedby to the slot; failed save focuses `#form-summary`; link focuses setting | t4b: attributes on failed save, focus on summary, link focuses `fb-min-<key>` |
| Review Focus 4 | `syncAllChecks` runs inside `renderPreview` (first render included) | t4b: stored min > max shows C-1 and aria-invalid before any input |

### Spec gap / deviations (all recorded in design.md, T4b note)
- Time limit mode reads "Horário fixo" (spec gives "Data fixa" for date kinds only). Minimal choice; flagged for review.
- Value labels ("Data mínima", "Horário mínimo" …) and money labels ("Mínimo (R$)") are my wording; ux-copy review is in T6.
- A blank length removes the key, so the §3.4 default applies (not "no limit"). Blank number/money limit = no limit.
- The save-time wording "Dê um nome ao campo." and "Informe pelo menos 2 opções." is replaced by checkConfig C-15 and C-13 wording (spec §4).
- No screenshot or design-critique review in this task (T6 orchestrator pass).

---
## Task: Round 4 T5 seeds, release note, DESIGN.md (§5)
**Plan:** `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md` (Task 5)
**Status:** To Review
**Started:** 2026-12-02
**Completed:** 2026-12-02

### Changed files:
- `Docs/Benchmark/prototype/v3/data.js`
- `Docs/Benchmark/prototype/v3/DESIGN.md`
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/plan.md` (T5 boxes)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`

### Seeds changed (data.js)
- `periodo`: `startRequired`, `endRequired`, `rule: 'lt'` (via new helper `withSettings`).
- `data_nascimento`: `max: 'today'`.
- `horario`: `time-range`, label "Horário disponível", Início required, Fim optional, `lt`, min 07:00, max 22:00.
- `pessoas_casa` (new, on p-danca): "Quantas pessoas moram na casa?", number, integer 1–20, required, LGPD help.
- Release entry "Rodada 4" (4 pt-BR bullets) at the top of `releases`.

### AC matrix (T5)
| AC | Criterion | Implementation location | Test |
|----|-----------|------------------------|------|
| AC-R4-5 | `pessoas_casa` integer 1–20, hint "Entre 1 e 20." | data.js (p-danca fields) | t5_seeds.py: pessoas_casa renders / inputmode / hint / validateValue |
| AC-R4-5 | `horario` time-range, Início * / Fim (opcional) | data.js (p-danca fields) | t5_seeds.py: horario markers, time inputs 07:00–22:00 |
| T5 | every seeded field passes checkConfig, no block | data.js (all projects, base block) | t5_seeds.py: seed audit |
| T5 | `periodo` markers, `data_nascimento` max today, release entry | data.js | t5_seeds.py |

Scratch test (not in repo): `<scratchpad>/r4/t5_seeds.py`, 16/16 pass, 0 console errors.

### Regression harnesses (all green, not edited)
rules_test.py 141/141 · t3a_forms.py 27/27 · t3b_forms.py 30/30 · t4a_fix.py 19/19 · t4a_admin.py 20/20 · t4b_admin.py 111/111.

### DESIGN.md
R3-8 row marked superseded by R4-1 (AC-R4-1a–e). New §12 with R4-1, R4-2, a field-type and config-matrix summary that links the spec (no copied tables), and the open gaps below.

### Spec gaps / deviations
- **Spec gap (Blocking: No, draft used):** design §5 names the LGPD purpose help for `pessoas_casa` but gives no text. The field carries a draft: "Usada só pelo PROAME para organizar o atendimento da família (LGPD). Conte você também." Helder to approve or replace.
- **Spec gap (Blocking: No, literal used):** release label "Rodada 4" renders in the footer as "Versão Rodada 4 · Ver novidades". Keep, or switch to a semantic version.
- **Assumption (Blocking: No):** `pessoas_casa` placed on the "Dança" project (spec says only "one project").
- **Seed refresh:** no seed-version key exists. Browsers that saved project edits (`proame-v3-projects`) keep the old `periodo`/`horario` seeds until "Restaurar dados de exemplo" runs. Adding a version key would touch app.js/admin-shell.js, outside this task's files, so it is not done here.
- **Stale answer label (not changed):** the sample inscription in data.js (~line 343) still labels `horario` "Horário preferido" with value "08:00". Display text still reads correctly; left as is because the sample answer is outside the T5 bullets.

### Build notes
Prototype has no build. Tests: t5_seeds 16 passed, 0 failed; regressions as listed above.
Files written and re-read: data.js (withSettings, periodo, data_nascimento, horario, pessoas_casa, releases), DESIGN.md (R3-8 row, §12), plan.md (T5 boxes).
Commit SHA: ef57f05 (branch `task/prototype-v3-round4`)

---
## Task: Round 4 T6 closure (orchestrator: ITFs, regression run, AC matrix)
**Plan:** `plan.md` (Task 6)
**Status:** To Review
**Started:** 2026-12-02
**Completed:** 2026-12-02

### Changed files:
- `Docs/Benchmark/prototype/v3/data.js` (ITF 37302f7: version 0.8.0, sample `horario` answer "08:00 – 12:00"; ITF 3840535: `pessoas_casa` help without jargon)
- `Docs/Benchmark/prototype/v3/field-rules.js` (ITF 7055e7d: lowercase after "Início e fim:")
- `Docs/Benchmark/prototype/v3/styles.css` (ITF c83b07f: `.contact-value` top-aligned, `.copy-btn` `margin-block: -8px 0`)
- `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`

### T5 spec gaps, resolved
- Release label: semantic version `0.8.0` (37302f7). Stale sample answer `horario`: fixed (37302f7).
- `pessoas_casa` LGPD help: plain text "Usada só pelo PROAME para organizar o atendimento à família. Inclua você na conta." (3840535). **Still a draft pending Helder's approval** (design §5).
- Seed refresh without a version key: still open, carried to the deep review (W3/W9).

### AC traceability matrix (round 4)
| AC | Criterion (short) | Implementation location | Test |
|----|-------------------|-------------------------|------|
| AC-R4-1a | copy button ≤ 48 px from value, same row, ≥ 32 px from Navegue, no hit overlap | app.js contactRow; styles.css footer | t1_footer.py 1a |
| AC-R4-1b | no border, glyph 20, hit ≥ 48 (::before), names unchanged | styles.css `.copy-btn` | t1_footer.py 1b |
| AC-R4-1c | label→value ≤ 4 px, row gap ≥ 16 | styles.css `.contact-value` (c83b07f) | t1_footer.py 1c/1e; foot_m.py |
| AC-R4-1d | Endereço → Maps, `_blank`, sr-only text, no "Ver no mapa" | app.js contact rows | t1_footer.py 1d |
| AC-R4-1e | WhatsApp glyph, not `CONTACT_ICON.chat` | app.js contact icons | t1_footer.py 1e (path = whatsapp.svg) |
| AC-R4-2 | Exibição Automática/Botões/Lista, C-12 warning | pages-admin-projects.js; forms.js choiceHtml | t3a_forms.py; t4b_admin.py |
| AC-R4-3a–f | type picker 16 types / 4 groups, masks, intervals, number, money, text min length | pages-admin-projects.js FIELD_TYPES; forms.js; field-rules.js | t4a_admin.py; t4a_fix.py; t3a_forms.py; t3b_forms.py; rules_test.py |
| AC-R4-4a–f | checkConfig block/warn rules, live conflict checks, save blocked + summary focus | field-rules.js checkConfig; pages-admin-projects.js | rules_test.py (141); t4b_admin.py (111) |
| AC-R4-5 | seeds: periodo, data_nascimento, horario, pessoas_casa; all seeds pass checkConfig | data.js | t5_seeds.py (16) |
| AC-R4-G | 22 pages × 3 widths × 2 modes: no overflow, 0 console errors, axe 0 serious/critical; axe any-impact 0 on footer/signup/builder; interval error-summary focus | all | matrix.py; acs4.py (G, G2) |

### Verification evidence (2026-12-02, HEAD c83b07f)
rules_test 141/141 · t3a_forms 27/27 · t3b_forms 30/30 · t4a_admin 20/20 · t4a_fix 19/19 · t4b_admin 111/111 · t5_seeds 16/16 · t1_footer ALL PASS (3 widths) · acs4 11/11 (axe any-impact 0 in 8 states; G2: summary focused after submit, `horario` link → `#f-horario_fim`, Enter focuses it) · r3 acs.py 31/31 · matrix.py 132 combos: overflow 0, console errors 0, axe serious/critical 0.
- `acs4.py` rewrite: axe path resolved from `__file__`; the duplicate footer block was removed (it measured the 40 px box instead of the 48 px `::before` hit area and matched unrelated `li`), because t1_footer.py is authoritative for AC-R4-1a–e; G2 interval error-summary check added.

