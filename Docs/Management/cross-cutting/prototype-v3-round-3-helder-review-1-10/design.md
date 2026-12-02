# Prototype v3 round 3 — decisions on Helder's review items 1–10

**Status:** decided by Claude (Helder delegated every decision on 2026-12-01: "all decisions regarding these points are yours and/or in charge of the tools"). Helder may override any line.
**Scope:** the static prototype in `Docs/Benchmark/prototype/v3/`. Each decision maps to a MudBlazor component, so the real app can carry it over.
**Recon baseline:** develop at 693d255.

## Design principles used

These sources settle the calls below:

- NN/g: *radio buttons vs dropdowns*, *proximity*, *progressive disclosure*, *fat footers*.
- MD3: tertiary colour role.
- WCAG 2.1 AA: 1.3.1, 2.4.4, 2.5.8, 3.3.2.
- `DESIGN.md` is the authoritative spec. When the code contradicts it, the code is wrong.

---

## 1. Lists with "Outro" in forms: one shared pattern

**Finding.**
- Choosing Outro turns the "Quer contar mais?" textarea, three fields further down, into a required "Descreva…" field.
  - The cause sits far from its effect, which breaks the proximity principle.
  - The optional "Quer contar mais?" field disappears.
- Perfil is a `<select>` of 5 short options. Colaboração is radio cards.
- The difference between the two is accidental, not intentional. Nothing in DESIGN.md justifies it.

**Decision: R3-1. One rule for every single-choice list in a form.** It applies to the public forms and to admin-built project forms.

| Options | Control | MudBlazor |
|---|---|---|
| ≤ 6 and short | Radio group, all options visible | `MudRadioGroup` + `MudRadio` |
| ≤ 6, each with a description | Radio **cards** (same radio semantics) | `MudRadioGroup` with each `MudRadio` inside a `MudPaper` |
| ≤ 6, long labels and no descriptions | Radio group (labels wrap) | `MudRadioGroup` + `MudRadio` |
| > 6 (with or without descriptions) | Dropdown; the description of the selected option is shown as helper text below it | `MudSelect` + `HelperText` |

- Descriptions alone never force cards: cards apply only when there are ≤ 6 options.
- Colaboração already ends with "Outro" (`data.js:53`), so the Outro pattern applies to it.

- The count is computed at render time. A list the admin grows to 7 or more options switches to a dropdown automatically. This lets the NGO grow, and other NGOs reuse the form.
- **Outro pattern (option B of the review):**
  - When the list has an "Outro" option and it is chosen, a single-line field appears **immediately after the Outro option**, inside its card for radio cards.
  - Label: **"Qual?"**. Required while Outro is selected (error **"Informe qual."**). maxlength 120.
  - It appears below the control for a dropdown.
  - Focus does not move. The field comes next in DOM order. It is announced through `aria-describedby` on the Outro radio.
  - MudBlazor: a conditional `MudTextField`.
- "Quer contar mais?" goes back to being a permanent optional textarea, never relabelled.
- Perfil (5 options) becomes a plain radio group. It gets the same Outro → "Qual?" field.
- Colaboração keeps its radio cards, because each option has a description.
- S06 field order:
  1. Nome
  2. Perfil
  3. Colaboração
  4. Telefone | E-mail
  5. Quer contar mais?
  6. Consent
  7. Enviar
- Telefone and E-mail no longer sit between a cause and its effect, so they stay where they are.
- Multi-pick lists, later: a checkbox group (`MudCheckBox` list) with the same Outro → "Qual?" rule. They are not built now (YAGNI).

## 2. Accent ("Cor de destaque") not visible on Home

**Finding.**
- Commit 66271cb ("one accent per screen") changed the hero "Quero colaborar" from `btn-accent` to `btn-outline`.
- DESIGN.md:312 still requires a **Filled tertiary** button. The code therefore contradicts the spec.
- After the change, the Protótipo option "Cor de destaque" has no visible effect on Home.

**Decision: R3-2. Restore the spec.**
- "Quero colaborar" in the Home hero is filled tertiary (`btn-accent`).
- The two hero CTAs serve two audiences, beneficiaries and collaborators:
  - "Ver projetos" is primary;
  - "Quero colaborar" is the contrasting accent, the role MD3 gives to tertiary.
- MudBlazor: `MudButton Variant="Filled" Color="Color.Tertiary"`.
- The Protótipo modal gets one help line under "Cor de destaque": **"Aparece no botão Quero colaborar, nos filtros e nas etiquetas selecionadas."**

## 3. International phone

**Decision: R3-3. No checkbox.** A checkbox would be an extra control that 99% of users must read and skip.
- **Rule:** if the value starts with "+", the Brazilian mask switches off.
  - The input keeps "+" and digits, up to 15 digits (E.164).
  - Validation: 8–15 digits.
- Otherwise the current BR mask applies, with 10–11 digits.
- Help text: **"Com DDD. Do exterior? Comece com +."**
- Error messages:
  - BR number: the current "Telefone incompleto. Use (DDD) e o número.";
  - international number: **"Telefone internacional incompleto. Use + código do país e o número."**
- The same rule applies to every Telefone field: S06, the project base field, and admin-built Telefone fields.
- No admin setting is needed. The mask costs nothing to users who don't use it.
- MudBlazor: a `MudTextField` whose mask is chosen in code from the first character.

## 4. People without e-mail or phone

**Finding.** Many beneficiaries have no e-mail, and some have no phone. A collaborator without any contact cannot be answered.

**Decision: R3-4. One organisation-wide admin setting.**
- It lives in Admin › Configurações › Formulários: **"Contato exigido nos formulários"**.
- Options, as a radio group:
  1. **Telefone ou e-mail (pelo menos um)**, the default
  2. Somente telefone
  3. Somente e-mail
  4. Nenhum (o contato pode ser feito pessoalmente)
- Error messages:
  - default: **"Informe um telefone ou um e-mail para podermos responder."**, shown on both fields;
  - "Somente telefone": **"Informe um telefone para podermos responder."**;
  - "Somente e-mail": **"Informe um e-mail para podermos responder."**;
  - "Nenhum": no contact error.
- The setting is org-wide, not per project. A per-project version would add a setting each project editor must understand, for a need no-one has stated.
- The international-phone question is settled by R3-3, so it needs no setting.
- *Implementation note (2026-12-02, verification):* field labels follow the rule — under the default, **"Telefone (ou e-mail)"** and **"E-mail (ou telefone)"**; under "Somente telefone"/"Somente e-mail", **"*"** on the required field and **"(opcional)"** on the other; under "Nenhum", both **"(opcional)"**. Contact promises in the S06 lead, info box and success text refer to "o telefone ou e-mail que você informar" (lead and info box: **"… responde pelo telefone ou e-mail que você informar."**); success text: **"A equipe do {org} responde em breve pelo contato que você informou."**, or, when no contact was given, **"Como você não deixou telefone nem e-mail, fale com a gente pelos contatos no rodapé."** The project base Telefone is not required by itself (like E-mail), so project signup follows this same rule. Also recorded: the R3-1 ≤ 6 / > 6 threshold counts Outro as an option, because it is one more choice the person scans; "Quer contar mais?" keeps maxlength 500 at all times so free text stays bounded.

## 5. Project signup forms

**5.1. They follow R3-1, R3-3 and R3-4.**
- The base block becomes Nome, Endereço, **Telefone, E-mail**, Cad. Único.
  - E-mail is a new optional base field.
  - LGPD: the signup consent text names "telefone e e-mail" among the contact data. E-mail is private data with the same retention and admin-only access as the other base fields.
  - The Telefone and E-mail requirement follows R3-4.
- Admin select fields get a checkbox: **"Incluir opção Outro (com campo Qual?)"**.
- Admin select fields render per the R3-1 table.

**5.2. "Idade" removed** from the "Oficina de dança esportiva" seed. Age is derived from "Data de nascimento". The same pair in v1 and v2 is left as it is, because those are historical versions.

## 6. Masks in the admin form builder

**Decision: R3-6. Option A, which the builder already does: the mask belongs to the field type.**
- The types are Telefone, CEP and NIS.
- Option B, a mask attached to any type, is rejected:
  - it creates invalid type/mask pairs;
  - it needs a rule for what happens when the type changes;
  - it adds a concept for the admin.
- Under option A that conflict cannot happen.
- Each masked type in the type picker gets its format as help text:
  - "Telefone — (61) 99999-9999 ou +…"
  - "CEP — 00000-000"
  - "NIS — 000.00000.00-0"
- **Foreign postal codes:** the admin uses "Texto".
- **No CPF type.** It is LGPD-sensitive and no spec asks for it. A new type needs a spec line first.
- Fix the stale "10 types" comment to 12.

## 7. "O que realizamos" uses one column

**Finding.**
- `.service-list` is one column up to 1200 px, which wastes the right half on desktop.
- The projects grid `.grid-cards.three` jumps from 1 to 3 columns with no tablet step.

**Decision: R3-7.** Grid steps use the MudBlazor breakpoints, sm = 600 px and md = 960 px, so the prototype matches what `MudGrid` can do.
- Services: 1 column, then **2 columns at ≥ 960 px**.
  - Service text is long. Below 960 px, two columns would be too narrow to read.
  - MudBlazor: `MudItem xs="12" md="6"`.
- `.grid-cards.three`: 1 column, then 2 at ≥ 600 px, then 3 at ≥ 960 px.
  - MudBlazor: `xs="12" sm="6" md="4"`.
- `.grid-cards.four`: its 900 px step moves to 960 px (`xs="12" sm="6" md="3"`).

## 8. Footer

**Finding.**
- The footer grid has 3 tracks but 2 children, which leaves the right blank.
- Contato is stacked under the logo, so Navegue starts higher than Contato.
- Icons are middle-aligned against two-line rows.
- The copy buttons sit in a far column, detached from the value they copy.
- v1 and v2 gave contacts their own column. v3 merged them into the brand block, which was the regression.

**Decision: R3-8. Three aligned columns at ≥ 960 px, all top-aligned on one baseline.**

| Column | Content |
|---|---|
| Marca | Logo, full name, city |
| Contato | `h2` "Contato" + contact list |
| Navegue | `h2` "Navegue" + links |

- Layout by width:
  - 600–959 px: Marca spans 2 columns, with Contato | Navegue below it;
  - below 600 px: one column.
- **Contact row:**
  - The icon is top-aligned with the label line (`align-items:start`).
  - The value is a link (`tel:`, `mailto:`, `wa.me`, maps).
  - The copy icon button follows the value inline, so there is no separate column.
  - Its accessible name says what it copies: **"Copiar telefone"**, **"Copiar e-mail"**, **"Copiar endereço"**.
  - A tooltip carries the same text. After a click, the button shows "Copiado" for 2 s, announced via the existing live region.
  - MudBlazor: `MudIconButton` + `MudTooltip`.
- **Bottom row:** "© 2026 PROAME" on the left and "Versão X · Ver novidades" on the right, on one baseline at ≥ 600 px. Below that they stack.
- The duplicate `2fr 1fr 1fr` rule at styles.css:307-308 is removed.

## 9. Contact page or message form

**Decision: R3-9. No page, no form, no new menu item.**
- **Why not a form:**
  - it duplicates e-mail and WhatsApp;
  - it needs anti-spam (Turnstile), an admin inbox, outbound e-mail and LGPD retention of message bodies;
  - it slows replies compared with WhatsApp, the dominant channel in Brazil.
- The two needs with their own forms are already covered: signup (beneficiaries) and Como posso colaborar (collaborators).
- **What exists and stays:** the "Contato" item in the menu drawer jumps to `#contato` in the footer and focuses it.
- **Improvement:**
  - the WhatsApp row comes first in the contact list;
  - the "Fale com a gente" hints in pages link to `#contato`.
- **Revisit** if PROAME reports that people want to write without exposing their WhatsApp or e-mail. That would be a new spec.

## 10. "Navegue" in the footer

**Decision: R3-10. Keep it.**
- A footer site map ("doormat" navigation) is an established pattern, especially on mobile.
- On mobile the header menu is hidden behind the burger. A reader who reaches the end of a long page would otherwise scroll back up.
- It is also the natural home of "Área do administrador".
- After R3-8 it no longer misaligns.

---

## Acceptance checks (prototype)

| ID | Check |
|---|---|
| AC-R3-1a | S06: choosing Outro in Perfil or Colaboração shows a required "Qual?" field right after that option; "Quer contar mais?" stays optional and keeps its label. |
| AC-R3-1b | A select field with ≤ 6 options renders as a radio group, > 6 as a dropdown (seed one admin-built field with 7+ options to show it). |
| AC-R3-1c | "Qual?" has maxlength 120; leaving it empty with Outro selected blocks submit with "Informe qual."; for a dropdown with Outro, "Qual?" appears directly below the dropdown. |
| AC-R3-2 | Home "Quero colaborar" is filled with `--tertiary`; switching A/B/C in the Protótipo modal changes its colour; the help line is shown. |
| AC-R3-3 | Telefone accepts "+44 20 7946 0958" unmasked; "6199999999" masks as BR; "+44 12" shows the international error, "(61) 9999" the BR error. |
| AC-R3-4 | Configurações shows the setting; submitting S06 without phone and e-mail shows, per option, the matching R3-4 message (default, Somente telefone, Somente e-mail); with "Nenhum" it submits. Project signup follows the same setting. |
| AC-R3-5 | Project base block includes optional E-mail; admin select fields offer "Incluir opção Outro"; Dança seed has no Idade. |
| AC-R3-6 | Type picker shows format help for Telefone, CEP, NIS; the comment matches the 12 entries of `FIELD_TYPES` (`pages-admin-projects.js:16-20`). |
| AC-R3-7 | O que realizamos: 2 columns at 1280, 1 at 768 and 390. Projects: 3 at 1280, 2 at 768, 1 at 390. |
| AC-R3-8 | Footer at 1280: 3 top-aligned columns, no empty track; copy buttons inline with an accessible name naming what is copied; bottom row on one line. |
| AC-R3-9 | WhatsApp is the first contact row; "Fale com a gente" hints link to `#contato`. |
| AC-R3-10 | Navegue present; at 1280 the tops of the "Navegue" and "Contato" headings differ by ≤ 2 px. |
| AC-R3-G | Playwright matrix (the 22 pages of the round-2 matrix × 390/768/1280 × light/dark): no horizontal overflow, 0 console errors, axe 0 serious/critical. Release entry in `data.js`. DESIGN.md updated for R3-1…R3-10, including the stale 4.4 S06 accent line ("offer-card icons", removed in R2). |

## Tool order (standing)
1. frontend-design (layout of R3-1/R3-7/R3-8)
2. design-critique on screenshots
3. accessibility-review + axe
4. ux-copy on new strings
5. Playwright matrix
6. verifier
