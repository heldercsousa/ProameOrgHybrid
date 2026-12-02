# Task log: prototype v3 round 4 (footer contact + field-type settings)

### Checkpoint
- **Step:** spec and plan reviewed, findings fixed (plan split into T1, T2a–c, T3a–b, T4a–b, T5). Next: commit the docs on develop, create the worktree `task/prototype-v3-round4`, dispatch the implementor for T1–T5.
- **Context manifest:**
  - `design.md` + `plan.md` (this folder)
  - `Docs/Benchmark/prototype/v3/app.js` (contactRow ~322, contact rows ~420-436)
  - `Docs/Benchmark/prototype/v3/styles.css` (footer ~306-311, ~460-484)
  - `Docs/Benchmark/prototype/v3/forms.js` (choiceHtml, fieldHtml, validateField, readValue)
  - `Docs/Benchmark/prototype/v3/pages-admin-projects.js` (FIELD_TYPES 16-19, builderItemHtml ~200, new field ~429)
  - `Docs/Benchmark/prototype/v3/data.js` (field() 6, seeds 222/241-246)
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
