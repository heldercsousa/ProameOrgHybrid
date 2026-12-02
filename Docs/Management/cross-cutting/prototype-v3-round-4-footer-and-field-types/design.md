# Prototype v3 round 4: footer contact and field-type settings

**Status:** decided by Claude. Helder delegated every decision: "all decisions regarding these points are yours and/or in charge of the tools". He may override any line.
**Scope:** the static prototype in `Docs/Benchmark/prototype/v3/`. Each decision is mapped to the MudBlazor component that will carry it into the real app.
**Recon baseline:** develop at c7db76c.
**Sources:**
- MD3: icon buttons, text fields, date/time pickers.
- NN/g: proximity; radio buttons vs dropdowns; form-builder progressive disclosure; "prevent errors before they happen" (heuristic 5).
- WCAG 2.1/2.2 AA: 1.3.1, 2.5.8, 3.3.1, 3.3.2, 3.3.3.
- Simple Icons (CC0) for brand glyphs.

---

## 1. Footer contact rows

**Root causes (from recon, `styles.css:310,472-478`, `app.js:322,434`):**

| Symptom | Cause |
|---|---|
| Copy buttons look like part of Navegue | `.contact-text` is `flex:1 1 auto`, so the text block fills the column and pushes each button to the column's right edge, next to Navegue. |
| Copy buttons look too big | 48 px outlined box with a 24 px glyph. It weighs more than the 24 px leading icon and the 14 px label. |
| Unclear which row a button copies | Rows are only `--s1` apart, while the button floats far from its value. |
| Value sits too far below its label | `.footer-grid li a { min-height: var(--target) }` (48 px, centred) also hits the contact value links, adding ~14 px above the text. |
| Endereço lost its link | The address is a plain `<span>`. "Ver no mapa" is a separate grid line in `.contact-text` and reads as stray text. |
| WhatsApp shows a chat bubble | The `CONTACT_ICON.chat` path is generic. |

**Decision R4-1: each row is one tight unit; the copy action sits right after its value.**

```
[icon] Label (caption, 600)
       value-link  [⧉]
                                 ← row gap --s4 (16 px)
[icon] Label
       value-link  [⧉]
```

- **Row layout:**
  - `.contact-text` becomes `flex: 0 1 auto` (shrink-to-content).
  - The copy button moves *inside* the value line: `<span class="contact-value">link copyBtn</span>`, an inline-flex with `gap: var(--s1)` and `align-items: center`.
  - The button no longer reaches the column edge.

  > **Spec updated 2026-12-02:** `.contact-value` uses `flex-wrap: nowrap` instead of `wrap`. With `wrap`, a long Endereço link takes a full line and the copy button drops below it, which fails AC-R4-1a; the link now wraps its own text and the button stays beside it.

- **Copy button (MD3 standard icon button):**
  - No border; a 20 px glyph in a 40 × 40 px visual container; colour `--ink-2`.
  - Hover/focus state layer as today.
  - The hit area is 48 × 48 px, kept by a centred `::before` (MD3 touch target). AC-R3-8 still holds: ≥ 24 px.
  - Leading icon stays at 24 px. MD3 list leading icons are 24 px; the visual weight now matches the 20 px trailing glyph.
- **Spacing:**
  - label → value gap is 0 (the label line-height gives the breathing room);
  - row → row gap is `--s4`.
  - Contact value links get `min-height: 24px` and `min-width: auto`. Their 24 px height plus the 16 px row gap meets WCAG 2.5.8 (target ≥ 24 px, or spacing ≥ 24 px).
  - Navegue links keep the 48 px target.
- **Column separation:** at ≥ 960 px the footer grid gets `column-gap: var(--s7)`. Because the buttons now hug their values, nothing sits at the Contato/Navegue boundary.
- **Endereço:**
  - The address text itself is the link (`https://www.google.com/maps/search/?api=1&query=…`, `target=_blank rel=noopener`).
  - The link is followed by a 16 px "abre em nova aba" glyph and the sr-only text "(abre o mapa em nova aba)".
  - The separate "Ver no mapa" text is removed. Every row now follows the same pattern: the value is the link.
- **WhatsApp:** the official WhatsApp glyph (Simple Icons `whatsapp`, CC0), monochrome in `--ink-2`, which the WhatsApp brand guidelines allow. Instagram and YouTube already use brand glyphs. MudBlazor: `Icons.Custom.Brands.WhatsApp` (to be confirmed with the MudBlazor MCP at the manifest version when the real app is built; fallback: the same SVG path as a custom icon).
- **MudBlazor:** `MudList` + `MudListItem` (leading `MudIcon`), value `MudLink`, `MudIconButton Size.Small` + `MudTooltip`.

## 2. Single choice: radios vs dropdown

**Compliance check against R3-1:**
- "Tamanho da camiseta" has 4 options and renders as radios. Escolaridade has 9 and renders as a dropdown.
- Both follow R3-1 (≤ 6 → radios, > 6 → dropdown), which is the NN/g guidance: radios when all options fit at a glance, a dropdown when the list is long.
- So the difference is **intentional and compliant**.
- What was missing is the case Helder named: the admin had **no way to choose**.

**Decision R4-2: an "Exibição" setting on every Escolha única field.**

| Value (pt-BR) | Behaviour |
|---|---|
| **Automática (recomendado)**, the default | R3-1: ≤ 6 options, Outro included, render as radios (cards when options have descriptions); > 6 render as a dropdown. |
| **Botões de opção** | Always radios or cards. |
| **Lista suspensa** | Always a dropdown. |

- Help under the setting: "Automática mostra botões até 6 opções e lista acima disso."
- Conflict rule: see §4, C-12.
- MudBlazor: `MudRadioGroup` / `MudSelect`, chosen by the same rule.
- The type is renamed **"Escolha única (lista de opções)"**, because the stored type `select` no longer means "dropdown".

## 3. Field types and their settings

The admin type picker groups the types with `<optgroup>` and shows each type's format next to its name (extending R3-6).

| Group | Type (stored `type`) | Picker label | Settings beyond label/help/required |
|---|---|---|---|
| Texto | `text` | Texto curto | `minLength`, `maxLength` (default 200, cap 500) |
| | `textarea` | Texto longo | `minLength`, `maxLength` (default 1000, cap 5000) |
| | `email` | E-mail — nome@exemplo.com | none |
| | `phone` | Telefone — (61) 99999-9999 ou +… | none |
| | `cep` | CEP — 00000-000 | none |
| | `nis` | NIS (CadÚnico) — 000.00000.00-0 | none |
| Números | `number` | Número — 1.234 ou 1.234,5 | `numberKind` (`integer`/`decimal`), `decimals` (1–4, default 2, decimal only), `min`, `max` |
| | `money` **new** | Valor em reais — R$ 1.234,56 | `min`, `max` (2 decimals fixed) |
| Datas e horas | `date` | Data — dd/mm/aaaa | `min`, `max` (date limits) |
| | `time` | Hora — hh:mm (24 h) | `min`, `max` (time limits) |
| | `datetime` **new** | Data e hora — dd/mm/aaaa hh:mm | `min`, `max` |
| | `date-range` **new** | Intervalo de datas — dd/mm/aaaa a dd/mm/aaaa | interval settings (§3.3) |
| | `time-range` **new** | Intervalo de horas — hh:mm a hh:mm | interval settings |
| | `datetime-range` | Intervalo de datas e horas — dd/mm/aaaa hh:mm a … | interval settings |
| Escolha | `select` | Escolha única (lista de opções) | `options`, `allowOther`, `display` (§2) |
| | `checkbox` | Sim/não (caixa de seleção) | `required` means "must be ticked" |

- Picker label changes vs today: "Texto" → "Texto curto", "Número" keeps its name, "Seleção (lista)" → "Escolha única (lista de opções)". Stored `type` keys do not change.
- Settings appear in a **"Regras de preenchimento"** block inside the field card, and only for types that have them (progressive disclosure). Any setting left blank means "no limit". The admin preview reflects every setting live.

### 3.1 Numbers and money
- **Display format:** always pt-BR. Thousands use `.` and decimals use `,`, as in `1.234.567` and `1.234,56`. The money field shows an `R$` prefix adornment.
- **Input:**
  - `type="text"` with `inputmode="numeric"` for integers and `inputmode="decimal"` otherwise.
  - Formatted live on input, like the existing masks; the caret keeps its position relative to the digits.
  - Only digits, one `,` (decimal and money), and a leading `-` are accepted. The `-` is accepted only when the effective minimum is < 0.
  - Extra decimal digits beyond `decimals` (2 for money) are not typed in.
- **Effective minimum:**
  - When `min` is blank, the lower bound is **0**. Negatives must be enabled on purpose by entering a negative minimum. This replaces today's "> 0" rule.
  - Money never accepts negatives.
- **Stored value:** a canonical number, e.g. `1234.56`. The display string is never stored.
- **MudBlazor:** `MudNumericField<int|decimal>` with `Min`/`Max`, `Format="N0|N{d}"` and `Culture="pt-BR"`. Money adds `Adornment.Start` with the text "R$".

### 3.2 Date and time limits
- `min` / `max` each take one of three values:
  - **Sem limite**: blank;
  - **Hoje**: stored as `"today"`, resolved when the form is filled;
  - **Data fixa**: `YYYY-MM-DD`; for `time` it is `HH:MM`; for `datetime` it is `YYYY-MM-DDTHH:MM`.
- "Hoje" is offered for date and datetime only. A typical use is Data de nascimento with max = Hoje.
- "Hoje" is the local calendar date in America/Sao_Paulo. For `datetime` limits it means 00:00 of today as a minimum and 23:59 of today as a maximum. It is resolved when the form is filled (runtime check) and when the admin saves (config check C-1).
- Native inputs receive the resolved `min`/`max` attributes. Validation re-checks them, because typed values can bypass the picker.
- MudBlazor: `MudDatePicker MinDate/MaxDate`, `MudTimePicker`, and the datetime pair.

### 3.3 Interval types (`date-range`, `time-range`, `datetime-range`)
- **Per-end required:**
  - `startRequired` and `endRequired` replace the single "Campo obrigatório" checkbox. The legend carries no marker.
  - Each end label carries its own trailing marker, like any field: "Início *" or "Início (opcional)", and "Fim *" or "Fim (opcional)".
  - `required` is derived as `startRequired || endRequired`. It is used by the inbox and export.
- **Rule between the ends:** `rule`, a select placed **between** the "Início obrigatório" and "Fim obrigatório" checkboxes in the field card:

  | `rule` | Admin label | Meaning |
  |---|---|---|
  | `none` | Sem regra | No order check. Needed for a time range that crosses midnight, e.g. 22:00–06:00. |
  | `lt` (default) | Início antes do fim (<) | Início < Fim |
  | `lte` | Início antes ou igual ao fim (≤) | Início ≤ Fim |
  | `eq` | Início igual ao fim (=) | Início = Fim |

  - The mirrored forms ("fim depois do início", ">", "≥") are the same rules read from the other end, so they are not listed twice.
  - The admin help states this: "Fim depois do início é a mesma regra (<)."
  - **The rule runs only when both ends are filled.** When an optional end is empty, nothing is compared. This is the "doesn't work when min or max is optional" case Helder raised.
- **Limits:** `min` / `max` as in §3.2, applied **to each filled end**. Both ends must fall inside the limits. An empty optional end is not checked. With `rule = none` and time limits, both ends must still be inside the window, so a range crossing midnight is only possible without limits (the C-10-style informative note in the card says so).
- **MudBlazor:** two pickers inside a `MudStack` under one fieldset legend. `MudDateRangePicker` is not used, because it cannot express per-end required.

> **Spec updated 2026-12-02 (T4a admin type picker and interval card):** Choices not spelled out in §3 or §3.3. (a) The rule select's label is "Regra entre início e fim" (the help is the §3.3 sentence, linked with aria-describedby). (b) The interval card is a plain `div`, not a fieldset, so the legend carries no marker. (c) The type picker keeps the §3 `optgroup` order. A select keeps `options` only when its type owns them, so the save and validate steps read `options` for select only.

### 3.4 Text lengths
- `minLength` and `maxLength` are whole numbers. `maxLength` becomes the `maxlength` attribute, with a live counter "N/max" under the field (`MudTextField Counter`).
- `minLength` on an optional field means "if filled, at least N". The admin card says so: "Vale quando a pessoa preencher."

### 3.5 Hints shown to the person filling in (error prevention)
Every active limit is described **before** any error. The hint is an auto-generated line appended after the admin's help text, formatted pt-BR:

| Setting | Hint |
|---|---|
| number min+max | "Entre 1 e 1.000." |
| number min only, when min ≠ 0 | "A partir de 10." |
| number max only | "Até 1.000." |
| decimal | adds "Até 2 casas decimais." |
| money | "Valor em reais, entre R$ 10,00 e R$ 5.000,00." (or "a partir de" / "até") |
| date | "De 01/01/2026 a 31/12/2026.", "Até hoje.", "A partir de hoje." |
| text minLength | "Mínimo de 20 caracteres." |
| time | "Entre 07:00 e 22:00.", "A partir de 07:00.", "Até 22:00." |
| datetime | "De 01/01/2026 08:00 a 31/12/2026 18:00.", "A partir de hoje.", "Até hoje." |
| interval limits | same wording as its base kind, prefixed "Início e fim: " |
| interval rule | "O fim deve ser depois do início." (lt), "…igual ou depois do início." (lte), "…igual ao início." (eq) |

## 4. Conflict-free settings: the configuration matrix

The admin's configuration is validated **live**, on each change, and **on save**. These are business rules: in the real app the API enforces C-1…C-17 on save (service layer, `[Unamendable]`) and the admin UI only mirrors them for immediate feedback; the prototype implements the mirror.
- **Bloqueia** errors stop the save. The error shows inline under the setting and in the existing error summary, which links to the setting.
- **Aviso** warnings save, and the warning stays visible in the card.

| ID | Condition | Level | Message (pt-BR) |
|---|---|---|---|
| C-1 | effective `min` > `max` (any type, incl. text lengths; blank number min counts as 0 per §3.1, so a negative max with blank min blocks; "Hoje" resolved at save time per §3.2) | Bloqueia | O mínimo não pode ser maior que o máximo. (blank-min case: "Para aceitar valores negativos, informe um mínimo negativo.") |
| C-2 | `min` = `max` (number, money, date, time, datetime, interval) | Aviso | Só um valor será aceito. |
| C-3 | integer with a fractional `min`/`max` (also after switching decimal → integer) | Bloqueia | Use números inteiros no mínimo e no máximo. |
| C-4 | `min`/`max` with more decimals than `decimals` (2 for money) | Bloqueia | Use no máximo N casas decimais. |
| C-5 | `decimals` outside 1–4 | Bloqueia | Escolha de 1 a 4 casas decimais. |
| C-6 | money `min` < 0 | Bloqueia | Valor em reais não pode ser negativo. |
| C-7a | `maxLength` not a whole number in 1…cap | Bloqueia | Informe um número inteiro entre 1 e {cap}. |
| C-7b | `minLength` not a whole number in 0…cap | Bloqueia | Informe um número inteiro entre 0 e {cap}. |
| C-8 | `minLength` set on an optional field | Aviso (informative) | Vale quando a pessoa preencher. |
| C-9 | interval `rule = eq` | Aviso | Com a regra "igual", início e fim terão o mesmo valor. Um campo simples de {data / hora / data e hora} pode ser mais fácil. |
| C-10 | interval with neither end required | Aviso (informative) | Campo opcional: a pessoa pode deixar início e fim em branco. |
| C-12 | `display = radios` with > 6 options (Outro counts) | Aviso | Com mais de 6 opções, a lista suspensa é mais fácil de usar. |
| C-13 | select with < 2 options (Outro counts) | Bloqueia | Informe pelo menos 2 opções. |
| C-14 | duplicate option (exact match after trim, case-insensitive); a literal "Outro" option while `allowOther` is on also counts as a duplicate | Bloqueia | A opção "X" aparece mais de uma vez. |
| C-15 | empty label | Bloqueia | Informe o rótulo do campo. |
| C-16 | the "Data fixa" mode with no value | Bloqueia | Informe a data do limite. |
| C-17 | interval `rule = lt` and the limits leave a single possible value (`min` = `max`) | Bloqueia | Com a regra "início antes do fim", os limites precisam permitir pelo menos dois valores. |

**Type switch rule (no stale settings):**
- When the type changes, `label`, `help` and `required` are kept. Every setting the new type does not own is **dropped**.
- Same-family settings carry over:
  - `min`/`max` from `date` to `date-range` and `datetime`, and from `time` to `time-range`;
  - text lengths from `text` to `textarea`, re-clamped to the new cap.
- Switching to an interval sets `startRequired = endRequired = required`.
- Switching from an interval sets `required = startRequired || endRequired`.
- Settings the field does not own are never stored. Owned settings come from one table, `TYPE_SETTINGS`, and both the admin UI and the cleanup read it. One source of truth.

> **Spec updated 2026-12-02:** Implementation choices in `field-rules.js` not spelled out above. (a) Fixed `min`/`max` carry from `date` to `datetime` as `YYYY-MM-DDT00:00` / `YYYY-MM-DDT23:59`; `today` carries unchanged. (b) `number` → `money` drops `min`/`max` (no carry pair listed in this section). (c) `normalizeField` fills the §3 defaults for missing `maxLength` (text 200, textarea 1000), `numberKind` (integer), `decimals` (2, decimal only), `rule` (lt) and `display` (auto); a missing `maxLength` is therefore not "no limit" for text fields. (d) `key` and `type` are kept alongside the common keys.

> **Spec updated 2026-12-02 (T2b values and validation):** Wording and representation not spelled out above. (a) A blank number/money min counts as 0 in range messages too (the effective minimum of §3.1), so the message reads "Informe um valor entre 0 e 10." for max-only. (b) New format messages: "Informe uma data válida.", "Informe um horário válido.", "Informe uma data e hora válida.". (c) Datetime range messages say "Informe uma data e hora …"; time range messages say "Informe um horário …". (d) Text overflow past `maxLength` gives "Escreva até N caracteres.". (e) C-16 detection: a `min`/`max` stored as `""` means "Data fixa" with no value; an absent key means "Sem limite". (f) An empty required select says "Escolha uma opção." (existing forms.js wording).

> **Spec updated 2026-12-02 (T2c config matrix and hints):** Choices not spelled out in §3.5 or §4. (a) Hint wording: a number shows "Entre/A partir de/Até"; a money hint is "Valor em reais, entre/a partir de/até …"; an interval prefixes its base wording with "Início e fim: "; money with no limit has no hint. (b) Setting keys reported per rule: C-2 `max`, C-9 `rule`, C-10 `startRequired`, C-12 `display`, C-13/C-14 `options`, C-15 `label`, C-16 `min`/`max`, C-17 `min`. (c) Select counts ignore blank options; "Outro" counts when `allowOther` is on and is compared with literal options case-insensitively after trim. (d) C-9 noun: "data", "hora", "data e hora" for the three interval kinds. (e) C-8 fires only for a positive `minLength` on an optional field. C-4 on an integer kind is covered by C-3 and is not repeated.

> **Spec updated 2026-12-02 (T3a public forms):** Choices not spelled out in §2–§3.3. (a) `validateRange(f, {ini, fim})` returns `{msg, end: 'ini'|'fim'}` or null, and `validateValue` delegates to it. Cross-end and rule errors are attributed to `fim`. (b) One message per interval, shown under the field. `aria-invalid` goes on the failing end, and the error-summary link targets that end. (c) An interval answer is "início até fim", or the single filled end. (d) Date, time and datetime inputs take native `min`/`max` from `resolveLimit`. (e) Date-kind fields are validated only through `validateValue`, which normalizes the field, so a `requiredMessage` key on those kinds is no longer used (no seed or admin control sets it).

> **Spec updated 2026-12-02 (T3b public number, text and error a11y):** Choices not spelled out in §3.1, §3.4, §3.5 or §4. (a) Answers carry `value` (pt-BR display, used by inbox/export) and `raw` (canonical: number, YYYY-MM-DD…, {ini,fim}). (b) The money `R$` prefix is a text caption in the existing `.input-row` (no new CSS). (c) The §3.4 counter is a `<p>` with id `c-<key>` and `aria-live="polite"`, updated after a 300 ms debounce; it is shown for text and texto longo only. (d) The counter is not added to `aria-describedby`; the error and hint are. (e) A checkbox marked required carries `aria-required="true"`. (f) Number and money validation calls `validateValue` with the parsed number, so the local `Number(v) <= 0` check and its message are removed.

> **Spec updated 2026-12-02 (T4b admin builder rules):** Choices not spelled out in §3.1–§3.5 or §4. (a) Limit modes read "Sem limite", "Hoje", "Data fixa"; time limits use "Horário fixo" and have no Hoje. Value labels: "Data mínima/máxima", "Data e hora mínima/máxima", "Horário mínimo/máximo". (b) Money labels: "Mínimo (R$)", "Máximo (R$)". (c) A blank number or money limit removes the key (no limit). A blank length removes the key, so the §3.4 default applies. (d) Number kind is "Tipo" (Inteiro/Decimal); decimals are "Casas decimais" (1–4). A stored value outside 1–4 is listed as it is, so C-5 stays visible. (e) Blocking messages in the card and in the save summary come only from checkConfig (C-13 and C-15 use the §4 wording, replacing the earlier admin wording). (f) Warnings show as notes and never set aria-invalid. Checks refresh on every draft change and on first render.

**Runtime validation order** (public form, per field): the first failing step gives the message.
1. **Required:** for intervals, per end, "Informe o início." / "Informe o fim.". For checkbox: "Marque esta opção para continuar.".
2. **Format/parse:** existing masks; for numbers, "Informe um número válido.".
3. **Type limits:** decimals ("Use até N casas decimais."), length ("Escreva pelo menos N caracteres.").
4. **Range:** "Informe um valor entre A e B." / "a partir de A" / "até B", or the date equivalents "Informe uma data entre … e …" / "até hoje"; for intervals, each filled end.
5. **Cross-end rule:** intervals only, both ends filled; the hint sentences of §3.5.

- Empty optional fields skip steps 2–5.
- The same validators are used by the admin preview, the public form, and the admin config check (C-1 reuses the step-4 comparator). There is one comparator per value kind: number, date, time, datetime.
- The prototype implements this table in `forms.js`. In the real app the API validates it again (business logic stays in the service layer). The prototype's role is the spec of behaviour.

## 5. Seeds (data.js)
- Existing `periodo` (datetime-range): `startRequired` and `endRequired` true, `rule: 'lt'`. Same behaviour as today.
- The `data_nascimento` field (`data.js:241`) gets `max: 'today'`.
- One project gets the new `pessoas_casa` field: "Quantas pessoas moram na casa?", `number`, integer, min 1, max 20, required.
- `horario` (`data.js:244`) becomes `time-range` "Horário disponível": Início required, Fim optional, `rule: 'lt'`, min 07:00, max 22:00. This shows per-end markers and the optional-end rule.
- Money is exercised through the admin builder and its preview; no seeded beneficiary form needs it.
- `pessoas_casa` (household size) supports the cesta-básica/eligibility triage the NGO already does. It is personal but not sensitive data (LGPD art. 5 II); like every signup answer it stays on the private, admin-authenticated API.
- Release entry "Rodada 4" in `data.js` with the user-visible changes.

## Acceptance checks (prototype)

| ID | Check |
|---|---|
| AC-R4-1a | At 1280, 768 and 390 px, each copy button's left edge is ≤ 48 px from the right edge of its value text, and the button sits in the same row box as its label. At 1280, no copy button is within 32 px of the Navegue column. The 48 px hit areas of adjacent rows do not overlap. |
| AC-R4-1b | Copy button: no border, glyph 20 px, hit area ≥ 48 × 48; accessible names unchanged ("Copiar WhatsApp/telefone/e-mail/endereço"). |
| AC-R4-1c | Value top minus label bottom ≤ 4 px; row-to-row gap ≥ 16 px. |
| AC-R4-1d | The Endereço value is a link to Google Maps with `target=_blank` and an sr-only "(abre o mapa em nova aba)"; no "Ver no mapa" text remains. |
| AC-R4-1e | The WhatsApp row uses the WhatsApp glyph path, not `CONTACT_ICON.chat`. |
| AC-R4-2 | Admin: Escolha única shows "Exibição" with 3 values (default Automática). Forcing Botões on a 9-option field renders radios and shows the C-12 warning; forcing Lista on a 4-option field renders a dropdown, in the preview and in the public form. |
| AC-R4-3a | The type picker lists the 16 types in 4 optgroups with the format text of §3, including Data "dd/mm/aaaa" and Hora "hh:mm (24 h)". |
| AC-R4-3b | Number integer: typing "1234567" shows "1.234.567"; "," is not accepted. Decimal (2): "1234,567" shows "1.234,56". Money shows "R$" and 2 decimals. Out-of-range input gives the step-4 message; the hint line matches §3.5. |
| AC-R4-3c | Blank min: "-5" cannot be entered. Min −10: "-5" is accepted. |
| AC-R4-3d | Interval: the end labels show their own markers (Início * / Fim (opcional) for the `horario` seed); the legend has no marker. Leaving the optional Fim empty submits. Fim < Início with `lt` gives "O fim deve ser depois do início."; with `lte`, equal ends pass; with `eq`, unequal ends fail. A time outside 07:00–22:00 fails. |
| AC-R4-3e | Data de nascimento with a future date gives "Informe uma data até hoje." |
| AC-R4-3f | Texto longo min 20 required: 10 chars gives "Escreva pelo menos 20 caracteres."; the counter shows N/1000. |
| AC-R4-4a | Each Bloqueia rule C-1, C-3, C-4, C-5, C-6, C-7a, C-7b, C-13, C-14, C-15, C-16, C-17 blocks save, with the inline message and a summary link. Each Aviso rule C-2, C-8, C-9, C-10, C-12 shows and lets the save through. |
| AC-R4-4b | Type switch: a number with min/max switched to Texto curto keeps no `min`/`max` in the saved field (localStorage). A date with max = Hoje switched to Intervalo de datas keeps max = Hoje. Required true switched to an interval gives both ends required. |
| AC-R4-4c | A checkbox marked required blocks submit when unticked ("Marque esta opção para continuar."). |
| AC-R4-4d | Type switch: decimal (2) with min 0,5 → integer blocks with C-3; textarea maxLength 3000 → Texto curto is re-clamped to 500; time min/max → Intervalo de horas keeps both. |
| AC-R4-4e | Runtime order: a required empty number shows only the required message; an out-of-range value shows only the range message; an empty optional field with limits submits. |
| AC-R4-4f | Required inputs (incl. each required interval end) carry `aria-required="true"`; on a failed submit/save, invalid inputs get `aria-invalid="true"` plus `aria-describedby` to their message, and focus moves to the error summary whose links focus the field/setting. |
| AC-R4-5 | Seeds: `pessoas_casa` renders as integer 1–20 with hint "Entre 1 e 20."; `horario` renders as time-range with Início * / Fim (opcional). |
| AC-R4-G | Playwright matrix: the 22 pages × 390/768/1280 × light/dark. No horizontal overflow, 0 console errors, axe 0 serious/critical on all pages, and 0 wcag2a/wcag2aa/wcag22aa violations of any impact on the footer, the project signup and the admin field builder (covers 1.4.11 glyph and focus contrast). Round-3 acs.py still passes; AC-R3-8 is replaced by AC-R4-1a–e. DESIGN.md is updated for R4-1…R4-2 and §3–§4. |

## Non-goals
- Min/max duration of an interval, field conditional logic (show X when Y), multi-choice fields, per-field custom error text in the admin, and currency other than BRL. Each is a later request if a real need appears.
- Mirrored interval rules (> and ≥ phrased from the Fim side): they are the same rules (§3.3).

## Left to the builder
- Exact CSS values inside the token scale.
- The caret-preservation technique for live number formatting.
- The glyph file for "abre em nova aba".
- The layout of the "Regras de preenchimento" block, within the progressive-disclosure rule.

## Tool order (standing)
1. frontend-design (footer row, settings block)
2. design-critique on screenshots
3. accessibility-review + axe
4. ux-copy on the new strings (§3.5 hints, §4 messages, admin labels)
5. Playwright matrix + acs4.py
6. verifier
