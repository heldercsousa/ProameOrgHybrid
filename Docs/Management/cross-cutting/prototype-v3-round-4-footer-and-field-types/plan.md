# Prototype v3 round 4 Implementation Plan

> **For agentic workers:** one implementor works in worktree `task/prototype-v3-round4` (branched from develop) and executes T1–T5 in order, committing after each task. The orchestrator runs T6 (tool order, Playwright/axe, verifier). Steps use `- [ ]`.

**Goal:** Fix the footer contact rows. Give the admin field builder a conflict-free settings system: number, money, date/time limits, three interval types, text lengths and choice display. Apply it in the public forms.

**Architecture:** static classic-script prototype, with no build step. A new `field-rules.js` (`window.ProameFieldRules`) is the single source of truth for types, owned settings, value parsing/formatting, runtime validation and admin config validation. `forms.js` (render + public validation) and `pages-admin-projects.js` (builder) consume it, so neither re-implements a rule. The onion order is field-rules → forms → builder.

**Tech stack:** vanilla JS (ES2020), CSS custom-property tokens, Playwright (Python) + axe-core for verification.

**Spec:** `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md` (§ and AC IDs below refer to it).

## Global constraints
- UI text is pt-BR, exactly as written in design §2–§4. Code and comments are in English.
- Colours come from the `styles.css` tokens only, with no new hex. `#A8CF45` is never used as text on light surfaces.
- No second library.
- Only `index.html` loads scripts (`admin.html` and `projeto.html` are redirect stubs and stay untouched). New order: `data.js` → **`field-rules.js`** → `forms.js` → ….
- Stored values are canonical: number `1234.56`, date `YYYY-MM-DD`, time `HH:MM`, datetime `YYYY-MM-DDTHH:MM`, range `{ini, fim}`. Display strings are never stored.
- "Hoje" is the local date in America/Sao_Paulo. Datetime min = 00:00 and datetime max = 23:59.
- Only settings listed in `TYPE_SETTINGS[type]` are ever stored on a field.
- Do not touch: `src/**`, `.claude/settings.json`, `critique-admin-390-before.png`.
- Tests are throwaway scratch scripts outside the repo (`<scratchpad>/r4/`), because the prototype has no test project. Server: `python -m http.server 8766` from the worktree's `Docs/Benchmark/prototype`.

## Review focus (inputs no AC hits directly; each gets a test in its owning task)
1. **Pasting a formatted number** ("1.234,56" or "R$ 1.234,56") into a number or money input must parse correctly and must not double the separators. Owned by T3b.
2. **Editing in the middle of a formatted number** (deleting a digit before a ".") must keep the caret next to the same digit. Owned by T3b.
3. **Old fields saved in localStorage** before round 4 (no `numberKind`, datetime-range with only `required`) must render as integer with no limits and with both ends = `required`. Owned by T2a, via `normalizeField`.
4. **Re-opening the admin builder on a field that already has an error** (e.g. min > max saved earlier) must show the error immediately, not only after an edit. Owned by T4b.
5. **The "Hoje" limit near midnight UTC** must use the São Paulo date, not the UTC date. Owned by T2b, via `today()` with a fake clock.

## Task index
Each task lists Files owned, Consumes, Produces, ACs and Review lane. Estimates are 45–90 min, each under the 2 h cap. Review lane for every task is the orchestrator's T6 verifier pass plus a self-check of the listed ACs before its commit.

---

### Task 1: Footer contact rows (R4-1), ~60 min
- **Files owned:** `app.js` (`CONTACT_ICON`, `contactRow` ~322, contact rows ~420-436), `styles.css` (footer ~306-311, ~460-484).
- **Consumes:** nothing. **Produces:** markup `li > .contact-text > (.contact-label, .contact-value > (value, .copy-btn))`.
- **ACs:** AC-R4-1a–e.
- [ ] `CONTACT_ICON.whatsapp`: copy the `<path d>` from `https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/whatsapp.svg` (24 viewBox, `fill="currentColor"`). Use it for the WhatsApp row and **delete** `CONTACT_ICON.chat`, after a grep confirms it has no other use. If it does, keep it and log the use.
- [ ] `contactRow`: wrap the value and its action in `<span class="contact-value">value action</span>`. The label stays a separate line above.
- [ ] Endereço: the value becomes `<a href=mapUrl target=_blank rel=noopener>address <svg class="ext-ico" aria-hidden="true">…</svg><span class="sr-only">(abre o mapa em nova aba)</span></a>`. Remove "Ver no mapa".
- [ ] CSS:
  - `.contact-text`: `flex: 0 1 auto; gap: 0`
  - `.contact-list`: `gap: var(--s4)`
  - `.contact-value`: `display: inline-flex; align-items: center; gap: var(--s1); flex-wrap: wrap`
  - contact value links: `min-height: 24px; min-width: auto`, overriding the 48 px of `.footer-grid li a`
  - `.copy-btn`: no border, 40×40 visual, svg 20 px, `--ink-2`, with a centred `::before` 48×48 hit area. Keep the hover, focus and `.is-copied` states.
  - `@media (min-width: 960px) .footer-grid { column-gap: var(--s7) }`
- [ ] Check at 1280, 768 and 390 with a Playwright measurement script:
  - **1a:** value→button gap ≤ 48 px; the button is farther from Navegue than from its value; the 48 px hit rects don't intersect across rows; no horizontal overflow.
  - **1b:** the copy svg is 20×20; the button is 40×40; the `::before` box is 48×48; the button has no border.
  - **1c:** the Endereço `<a>` href is the maps URL, `target=_blank`, and contains the sr-only "(abre o mapa em nova aba)"; no "Ver no mapa" text remains.
  - **1d:** the WhatsApp row svg `d` equals the Simple Icons path.
  - **1e:** label bottom → value top ≤ 4 px, and row gap = `--s4`.
- [ ] Commit `fix(prototype-v3): footer contact rows — copy beside value, WhatsApp glyph, address map link`.

### Task 2a: `field-rules.js` — types, settings, migration (§3, §4 type-switch), ~60 min
- **Files owned:** create `field-rules.js`; `index.html` (add `<script src="field-rules.js">` between lines 63 and 64).
- **Consumes:** nothing. **ACs:** AC-R4-3a (data), AC-R4-4b, AC-R4-4d. Review Focus 3.
- **Produces (`window.ProameFieldRules`):**
  - `TYPES`: an ordered array of `{key, label, group, format}`, the 16 types of §3 with the exact picker labels and formats. Groups: `Texto`, `Números`, `Datas e horas`, `Escolha`.
  - `TYPE_SETTINGS`: `{[type]: string[]}`, the owned keys:
    - `number`: `['numberKind','decimals','min','max']`
    - `money`: `['min','max']`
    - `date`, `time`, `datetime`: `['min','max']`
    - intervals: `['startRequired','endRequired','rule','min','max']`
    - `text`, `textarea`: `['minLength','maxLength']`
    - `select`: `['options','allowOther','display']`
    - others: `[]`
    - Common keys `key, label, help, required, locked` are always kept.
  - `DEFAULTS`: textarea maxLength 1000, cap 5000; text maxLength 200, cap 500; decimals 2; rule `'lt'`; display `'auto'`; numberKind `'integer'`.
  - `normalizeField(f) → f`: fills defaults and migrates legacy fields. An interval with only `required` gets `startRequired = endRequired = required`.
  - `switchType(f, newType) → f`: the §4 type-switch rule. It drops keys not owned by `newType`, carries over within a family, re-clamps, and maps interval ↔ `required`.
  - `isRequired(f) → bool`: `startRequired || endRequired` for intervals, otherwise `required`. This is the derived `required` of §3.3; T3 and the inbox/export code call it.
- [ ] Scratch harness `r4/rules.html` loads `field-rules.js` and logs one PASS/FAIL per case: each AC-R4-4b/4d switch case, legacy migration, `isRequired`. Run it headless and confirm FAIL before the code exists.
- [ ] Implement until all pass, then commit `feat(prototype-v3): field-rules types, owned settings, type switch`.

### Task 2b: `field-rules.js` — values, limits, runtime validation (§3.1–3.4, §4 order), ~75 min
- **Files owned:** `field-rules.js`.
- **Consumes:** T2a. **ACs:** AC-R4-3b–3e (logic), AC-R4-4c, AC-R4-4e. Review Focus 5.
- **Produces:**
  - `today() → 'YYYY-MM-DD'`: `Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'})` of `ProameFieldRules._now()`, which defaults to `new Date()` and can be overridden in tests.
  - `effectiveMin(f) → number|null`: for number and money, a blank min returns 0 (§3.1); for other types it returns the resolved min or null.
  - `resolveLimit(f, side: 'min'|'max') → canonical|null`:
    - `'today'` resolves through `today()`; datetime gets `T00:00` for min and `T23:59` for max;
    - a blank number/money min goes through `effectiveMin`.
  - `parseNumber(str) → number|NaN`: strips "R$", spaces and "." thousands, then reads "," as the decimal point.
  - `formatNumber(n, decimals, {money}) → string`: pt-BR, e.g. `"1.234.567"`, `"R$ 1.234,56"`.
  - `formatLive(str, kind: 'integer'|'decimal'|'money', decimals, allowNeg) → {text, caretFromRight}`
  - `validateValue(f, value) → msg|null`:
    - `value` is canonical; intervals use `{ini, fim}` with `''` for an empty end;
    - order follows §4: required → format → type limits → range → cross-end;
    - an empty optional field returns null;
    - messages are verbatim from the spec.
- [ ] Harness cases, each confirmed failing first:
  - `parseNumber("R$ 1.234,56") === 1234.56`;
  - `formatNumber(1234567,0) === "1.234.567"`;
  - `today()` with `_now` = 2026-12-02T02:30Z → `"2026-12-01"`;
  - each AC-R4-4c and 4e row;
  - interval rule `lt`/`lte`/`eq`/`none`, with one end empty → no comparison.
- [ ] Implement until all pass, then commit `feat(prototype-v3): field-rules values, limits and runtime validation`.

### Task 2c: `field-rules.js` — config matrix and hints (§3.5, §4), ~60 min
- **Files owned:** `field-rules.js`.
- **Consumes:** T2a, T2b. **ACs:** AC-R4-4a, AC-R4-3f (hint text).
- **Produces:**
  - `checkConfig(f) → [{id:'C-1', level:'block'|'warn', setting:'min', msg}]`: the full §4 matrix, C-1…C-17 without C-11. It covers the blank-min negative-max message for C-1, C-14 with the literal "Outro" plus allowOther, and C-17 lt with min = max.
  - `hint(f) → string`: the §3.5 sentences.
- [ ] Harness: one case per C-rule plus one per §3.5 hint row, all failing first. Then implement until all pass.
- [ ] Commit `feat(prototype-v3): field-rules config matrix and hints`.

### Task 3a: Public forms — choice display, dates, intervals (§2, §3.2–3.3), ~75 min
- **Files owned:** `forms.js` (`choiceHtml`, `fieldHtml`, `readValue`, answer formatting ~318).
- **Consumes:** `normalizeField`, `resolveLimit`, `isRequired`, `validateValue`, `hint`. Delete the local datetime-range order check, which T2 now owns.
- **ACs:** AC-R4-2 (public), AC-R4-3d, AC-R4-3e.
- [ ] `choiceHtml` honours `f.display`: `auto` uses the current R3-1 rule (radios up to 6, select above), `radios` forces radios or cards, `select` forces a dropdown.
- [ ] Date, time and datetime: the native `min`/`max` come from `resolveLimit`. Add the `datetime` type using `datetime-local`.
- [ ] Intervals (`date-range`, `time-range`, `datetime-range`):
  - a fieldset whose legend has no marker;
  - Início and Fim labels each get their own trailing marker, `*` plus sr-only "obrigatório", or "(opcional)";
  - required/`aria-required` per end;
  - per-end messages "Informe o início." / "Informe o fim.";
  - `readValue` returns `{ini, fim}`.
- [ ] Answer display: ranges use `fmt(ini) até fmt(fim)`, or one side alone when the other is empty.
- [ ] Playwright scratch on the project signup covers AC-R4-2 (public half), 3d and 3e. Commit `feat(prototype-v3): forms choice display, date limits, interval ends`.

### Task 3b: Public forms — numbers, text, hints, error a11y (§3.1, §3.4, §3.5), ~75 min
- **Files owned:** `forms.js` (`fieldHtml`, `validateField`, mask wiring, answer formatting).
- **Consumes:** `parseNumber`, `formatNumber`, `formatLive`, `effectiveMin`, `validateValue`, `hint`. Delete the local number checks.
- **ACs:** AC-R4-3b, 3c, 3f, 4c, 4e, 4f (public half). Review Focus 1 and 2.
- [x] Number and money inputs:
  - `type=text`, `inputmode` `numeric` or `decimal`, and an "R$" prefix for money;
  - live format through `formatLive`, with the caret restored from the right;
  - `-` is accepted only when `effectiveMin(f) < 0`;
  - the stored value is canonical;
  - answers display through `formatNumber`.
- [x] Text and texto longo: the `maxlength` attribute plus a live counter "N/max" (`aria-live=polite`, debounced). `minLength` goes through `validateValue`.
- [x] Every field:
  - append `hint(f)` to its help;
  - on error, set `aria-invalid` and `aria-describedby`;
  - a failed submit moves focus to the error summary;
  - a required checkbox shows "Marque esta opção para continuar.".
- [x] Playwright scratch tests:
  - AC-R4-3b, 3c, 3f, 4c, 4e and 4f, the last checking `aria-required`, `aria-invalid`, describedby and `document.activeElement` = the summary;
  - Review Focus 1: paste "R$ 1.234,56" → shown "1.234,56", stored 1234.56;
  - Review Focus 2: on "1.234", put the caret after "1" and press Backspace → "234" with the caret before "2".
- [x] Commit `feat(prototype-v3): forms number masks, text lengths, hints, error a11y`.

### Task 4a: Admin builder — type picker and interval card (§3, §3.3), ~60 min
- **Files owned:** `pages-admin-projects.js`: remove `FIELD_TYPES`/`TYPE_FORMAT` (16-19) in favour of `TYPES`; `builderItemHtml` ~200; new field ~429.
- **Consumes:** `TYPES`, `switchType`, `normalizeField`. **ACs:** AC-R4-3a, AC-R4-4b, AC-R4-4d (UI).
- [x] The type `<select>` uses one `<optgroup>` per group, and each option reads `label — format`.
- [x] A type change calls `switchType` and re-renders the card.
- [x] Interval card, in order:
  1. a checkbox "Início obrigatório";
  2. a `rule` select with the §3.3 labels and the help "Fim depois do início é a mesma regra (<).";
  3. a checkbox "Fim obrigatório".

  These replace "Campo obrigatório". For `time-range`, add the informative note "Com limites de horário, um intervalo que passa da meia-noite (ex.: 22:00–06:00) não é aceito. Para isso, deixe os limites em branco e use Sem regra." (my wording of §3.3; ux-copy reviews it in T6).
- [x] Playwright scratch covers AC-R4-3a, 4b and 4d. Commit `feat(prototype-v3): admin type picker groups and interval card`.

### Task 4b: Admin builder — Regras de preenchimento and live conflict checks (§2, §3, §4), ~90 min
- **Files owned:** `pages-admin-projects.js`.
- **Consumes:** `TYPE_SETTINGS`, `checkConfig`, `resolveLimit`, and the `forms.js` render for the preview. **ACs:** AC-R4-2 (admin), AC-R4-4a (UI), AC-R4-4f (admin half). Review Focus 4.
- [x] Add a "Regras de preenchimento" block. Show only the settings in `TYPE_SETTINGS[type]`:
  - **number:** Tipo (Inteiro / Decimal), Casas decimais (1–4, hidden for Inteiro), Mínimo, Máximo.
  - **money:** Mínimo, Máximo (R$).
  - **date, datetime and intervals:** limit mode (Sem limite / Hoje / Data fixa) plus a value. `time` and `time-range` have no Hoje.
  - **text:** Mínimo de caracteres, Máximo de caracteres.
  - **select:** Exibição (Automática (recomendado) / Botões de opção / Lista suspensa), with the help "Automática mostra botões até 6 opções e lista acima disso."
- [x] Run `checkConfig` on every input change **and on the card's first render**:
  - show `block` results inline under their setting, with `aria-invalid` and describedby;
  - show `warn` results as a note;
  - block saving while any `block` remains;
  - the existing error summary lists each blocker, and its link focuses the setting.
- [x] The preview re-renders through `forms.js` on every change.
- [x] Playwright scratch tests:
  - AC-R4-2 (admin), 4a (one case per block/warn rule), 4f (admin);
  - Review Focus 4: put a field with min > max into localStorage, open the builder, and check that the C-1 error is visible before any input.
- [x] Commit `feat(prototype-v3): admin builder settings with live conflict checks`.

### Task 5: Seeds, release entry, DESIGN.md (§5), ~45 min
- **Files owned:** `data.js` (lines 222, 241, 244 and the release list), `DESIGN.md`.
- **Consumes:** the T2a field shape. **ACs:** AC-R4-5.
- [ ] Seeds per §5:
  - `periodo`: `startRequired`, `endRequired`, `rule: 'lt'`;
  - `data_nascimento`: `max: 'today'`;
  - `horario` becomes a `time-range` "Horário disponível": Início required, Fim optional, `lt`, 07:00–22:00;
  - new `pessoas_casa`: integer 1–20, required, with the LGPD purpose help from §5.
- [ ] Add the release entry "Rodada 4", with pt-BR bullets.
- [ ] DESIGN.md: add R4-1 and R4-2 sections plus a field-type and config-matrix summary, linking the spec rather than copying its tables. Mark AC-R3-8 as superseded by AC-R4-1.
- [ ] Playwright scratch covers AC-R4-5, and each seed passes `checkConfig` with no `block` result.
- [ ] Commit `docs(prototype-v3): round-4 seeds, release note, DESIGN.md`. Push the branch, then report the changed files and AC → test mapping.

### Task 6 (orchestrator): tool order, matrix, verifier, merge
- [ ] Use frontend-design and design-critique on footer and builder screenshots, then accessibility-review + axe (AC-R4-G scope), then ux-copy on the new strings.
- [ ] Write `r4/acs4.py` covering every AC-R4 row. Rerun `r3/acs.py`, excluding the superseded check 8, and `r3/matrix.py` (22 pages × 390/768/1280 × light/dark).
- [ ] Fill in the task-log `### Changed files` and the AC matrix.
- [ ] Run the verifier subagent. Merge `task/prototype-v3-round4` → develop → main, push, mark the backlog ✅ Done, then clean up (server, worktree, branch).
