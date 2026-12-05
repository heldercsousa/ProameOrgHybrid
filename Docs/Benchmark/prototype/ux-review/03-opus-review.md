# PROAME prototype v2 vs v3 - independent UX review (pass 03)

Reviewed 2026-12-04. Scope: UI/UX only (no code, architecture, performance or stack). I used Playwright MCP over https in my own tab, at 1280x800 and 390x844. I covered the public areas and the admin of both versions. I did not modify any prototype file. I ignored the v3 reviewer tooling (accent and font switches, a11y simulators) except where it covers content.

- v2: https://heldercsousa.github.io/ProameOrgHybrid/v2/index.html (admin `#/admin`, no login)
- v3: https://heldercsousa.github.io/ProameOrgHybrid/v3/index.html (admin `#/admin/login`)

I read the two earlier reports after my own pass:
- `01-v2-review.md`, by reviewer A (v2 only)
- `02-v3-review.md`, by reviewer B (v3 only)

## 1. Own findings - v2

### Public
- **Logo collides with the nav.** At 1280 the logo overlaps "Início". This is the first thing a visitor sees.
- **Dark theme loses the CTAs.** "Ver projetos" and "Quero colaborar" lose their fill on the green band and read as plain text. This is the main conversion path.
- **Hero.** It is bold, but the right half is empty and there is no imagery. The display typography gives v2 a stronger personality than v3.
- **Digits.** The body font uses a slashed zero ("Ø4/12/2Ø26"). That hurts a low-literacy audience in dates, phone numbers and edital numbers.
- **Footer leftovers.** The footer shows prototype links (v1/v3), the version string and an A/B/C palette switcher. Its phone number differs from v3's, so one of them is wrong.
- **Signup form.**
  - Labels sit above the fields and the controls are large.
  - There is an error summary with anchor links.
  - Every inline error says the same generic "Preencha este campo."
  - Telefone is required, with no e-mail alternative. That excludes people without a phone.
  - The Turnstile placeholder checkbox sits outside the form flow.
- **Colaborar.**
  - The kind of help is chosen from a select, which hides the four options.
  - The consent says "fins de inscrição", which is wrong for a donor.
  - The button just says "Enviar".
- **Transparência.** There is no file size or type, and "Edital" is not explained.
- **Mobile.** No overflow and the forms are usable. The drawer has no current-page indicator.

### Admin
- **Navigation.**
  - Navigation is a hamburger even at 1280.
  - The drawer lists 13 flat items: Painel ... Ver site, Sair. There is no grouping.
  - "Sair" appears even though there is no login.
- **Leftovers inside admin.** The public footer, with its prototype links, renders inside admin. "Restaurar dados de exemplo" sits on the dashboard.
- **Inscrições.**
  - Good filters: Busca, Situação, Projeto, Exportar CSV.
  - CadÚnico is masked ("•••789"), with a note that the CSV holds full data.
  - Inline "Respostas" expanders are fast for triage.
  - Status is shown twice, as a chip and as a select next to it.
  - At 390 the table becomes labelled cards (good).
- **Project editor.**
  - Compact. One card holds Dados, Fotos and Salvar, then the field builder.
  - Fixed fields carry "Fixo" badges. Each field has Subir/Descer/Remover, and a live preview sits alongside.
  - "Novo campo" is simple. Its comma-separated options entry is crude but understandable.
  - For a non-technical admin, this is the easiest builder of the two.
- **Editais.** The form is short and the copy is clear ("O arquivo guardado é o mesmo que foi enviado..."). The list sits below.

## 2. Own findings - v3

### Public
- **Look.** Calm, card-based, dark green header, serif headings. It is more polished overall and more like a finished product.
- **Off-brand accent.** The default "Quero colaborar" accent is blue-violet, so the site reads as two brands. The Protótipo pill overlaps content on several pages.
- **Project signup form.** The best form in either version:
  - It explains CadÚnico/NIS and points to the CRAS.
  - It accepts phone or e-mail.
  - Escolaridade uses radios, not a select.
  - Errors are specific, in a GOV.UK-style summary, with inline "Erro:" messages.
- **Form weak points.**
  - The character counter renders above the hint.
  - A legal-review banner is visible on the public form.
  - At 390 the form starts around y=2540, which is far down for a mobile visitor who came to sign up.
- **Colaborar.**
  - Radio cards with descriptions (good). There is a large empty area beside the name field.
  - **The consent text mentions CadÚnico and endereço**, which this form does not collect. This is an LGPD copy bug.
- **Transparência.** It explains what an edital is and shows file info. Clearly better than v2.
- **Tap targets.** Footer links are 26px tall and radios are 24px.

### Admin
- **Login and navigation.**
  - Login, then 2FA with a recovery-code option.
  - A persistent sidebar groups items as Conteúdo / Participação / Sistema / Suporte, with a clear active state.
  - At 390 the header wraps to two rows (about 128px).
- **Dashboard.**
  - 4 stat cards.
  - The H2 "Inscrições recentes" is visually larger than the H1 "Painel", an inverted hierarchy.
  - A stray "· " appears before project names.
  - There is a large empty column.
  - The "Restaurar dados de exemplo" block is still there.
- **Inscrições.**
  - Filter chips plus Projeto and Busca. "Baixar CSV" carries a "Guarde com cuidado" warning.
  - The "Ver" detail dialog shows the accepted consent version ("Termo aceito: versão 4"). CadÚnico is masked with an explicit "Mostrar CadÚnico completo", and the status is changed in one place.
  - Smaller issues: the active chip is blue (off-brand), the column header says "Status" while the rest of the app says "Situação", and the CadÚnico note appears twice.
- **New bug, missed by B: the dialog persists across routes.**
  - With the inscription dialog open, I changed the hash to `#/admin/projetos`.
  - Maria da Silva's personal data stayed on screen over the new page and blocked clicks.
  - This is an LGPD exposure (personal data visible on an unrelated screen) and also a trap for the admin.
- **Project editor.**
  - The page is 5016px long, and Salvar is only at the bottom.
  - Every field card is always expanded, including "Regras de preenchimento".
  - The Tipo select truncates its labels.
  - **New, missed by B:** the subtitle lists the fixed fields as "Nome, Endereço, Telefone e CadÚnico", but E-mail is also badged "Fixo".
  - Good: "Copiar campos de outro projeto" and "Prévia do formulário".
  - The Protótipo pill covers "Novidades" in the sidebar.
- **Editais.**
  - The upload copy is excellent ("Somente PDF, até 2 MB ... publicado exatamente como você enviou").
  - **New, missed by B:** each list row has three overlapping state controls (Situação select, Situação chip, "Publicado no site" toggle). A non-technical admin cannot tell which one wins.

## 3. Re-normalised scores (1-5, one standard for both)

I applied the same yardstick to both versions: the audience is low-literacy beneficiaries on phones and non-technical admins, and bugs count against the version they appear in.

| # | Criterion | v2 (A) | v2 (mine) | v3 (B) | v3 (mine) | Note |
|---|---|---|---|---|---|---|
| 1 | Visual identity | 4 | 3.5 | 3 | 3 | v2 is bolder but has the logo overlap and invisible dark CTAs. v3 is polished but the blue accent is off-brand. Neither has photos. |
| 2 | Typography / hierarchy | 3.5 | 3 | 4 | 3.5 | v2: slashed zero in every number. v3: inverted dashboard H1/H2. |
| 3 | Layout / whitespace | 3.5 | 3 | 3 | 3 | v2: logo collision and empty hero half. v3: empty columns, pill overlap, signup deep on mobile. |
| 4 | Navigation / IA | 3.5 | 3 | 4 | 4 | Hamburger-only, ungrouped admin nav at desktop is a real cost. A was lenient. |
| 5 | Forms | 4 | 3 | 4 | 4 | Same score from A and B, but v3's forms are clearly better: masks, autocomplete, specific errors, phone-or-e-mail, radios. A overrated v2. |
| 6 | Admin usability | 3.5 | 3 | 2 | 3 | v2: simplest builder, worst nav. v3: best nav, detail dialog, CSV warning; long editor, dialog bug, triple edital state. B was harsh. |
| 7 | Mobile | 4 | 3.5 | 3 | 3 | v2: no overflow, cards. v3: two-row admin header, one overflow, deep signup form. |
| 8 | Accessibility | 3.5 | 3 | 4 | 3.5 | v3 has better contrast discipline and aria-invalid, but the persisting dialog blocks interaction. |
| 9 | Consistency | 3.5 | 3 | 3 | 3 | v2: Situação twice, CTA differs by theme. v3: Status/Situação, Fixo mismatch, triple state control. |
| 10 | Copy pt-BR | 4 | 3.5 | 4 | 4 | v3 explains CadÚnico and edital. Both have a wrong-purpose Colaborar consent. |
| 11 | Empty / error / loading | 3 | 3 | 3 | 3.5 | Neither has loading states. v3's error specificity and CSV warning lift it. |
| | **Total (of 55)** | 40.5 | **34.5** | 37 | **37.5** | |

**Inconsistencies between A and B, on the raw numbers:**
- **Forms.** Both gave 4, although v2 has no masks, no autocomplete and only generic errors. One of them is miscalibrated, and it is A.
- **Admin usability.** A gave v2 3.5 and B gave v3 2. Yet v3 has the grouped persistent nav that A itself named as v2's main fix (A's priority 2). On a shared standard the gap reverses or closes.
- **Visual identity.** A rewarded boldness (4) and did not deduct for the CTA/logo bugs it found itself. B deducted for the accent (3). The deductions are applied unevenly.
- **Mobile.** A gave 4 despite the invisible dark-theme hero CTA on mobile. B deducted for a 10px overflow on one admin page. B is the stricter of the two.

Overall, A scored generously and B strictly, so their raw totals (40.5 vs 37) point the wrong way.

## 4. Agreements and disagreements with the reports

### 01-v2-review.md (A)
- **Confirmed:**
  - logo/nav overlap
  - dark-theme hero CTAs invisible
  - slashed zero
  - prototype leftovers (footer, palette switcher, "Restaurar dados")
  - hamburger-only admin with flat items
  - Situação shown twice
  - no photography
  - tables become cards at 390
  - no loading states
- **Overstated:**
  - "Forms 4 / best part of the prototype". The error pattern is sound, but generic messages, required phone and no masks make it weaker for this audience than A credits.
  - "Mobile 4" is generous given the invisible CTA.
- **Missed:**
  - the public footer (with prototype links) rendering inside admin
  - Colaborar consent saying "fins de inscrição"
  - Colaborar using a select that hides the 4 offer types
  - Telefone required with no e-mail alternative
  - footer phone number differing from v3
  - Transparência giving no explanation of "Edital" and no file size or type
- **Unresolved:** A states that the default theme is dark. After I cleared the stored theme key, the site loaded light. The default may depend on the OS colour scheme, so this is worth confirming before acting on any dark-only finding.

### 02-v3-review.md (B)
- **Confirmed:**
  - Protótipo pill overlap
  - wrong Colaborar consent
  - 5016px editor with technical rules
  - truncated Tipo select
  - stray "·"
  - blue-violet default accent
  - two-row mobile admin header
  - restore block on the dashboard
  - small "Editar" targets
  - grey photo placeholders
- **Not re-tested by me, plausible:** stale Telefone error after correction, the 10px Editais overflow at 390, and the Home vs /projetos order difference.
- **Overstated:** admin usability 2. The editor length is a real problem, but B under-weights the grouped sidebar, the 2FA flow, the inscription detail dialog with consent version and explicit CadÚnico reveal, the CSV warning, and "Copiar campos de outro projeto".
- **Missed:**
  - **The detail dialog persists across route changes, keeping personal data on screen and blocking clicks.** This is the most serious finding in v3.
  - The three overlapping edital state controls.
  - The E-mail "Fixo" vs subtitle mismatch.
  - The "Status" header against "Situação" elsewhere.
  - The duplicated CadÚnico note.
  - Inverted H1/H2 sizes: B noticed the oversized card headings but did not name the hierarchy inversion against the page H1.
  - The public legal-review banner.
  - The signup form starting about 2540px down on mobile.

## 5. Pros and cons

### v2
**Pros**
- Bold, recognisable identity and display typography.
- Simplest field builder (compact rows, Subir/Descer, Fixo badges, live preview).
- Inline "Respostas" expanders for fast triage.
- Zero overflow at 390, with tables turning into cards.
- Safe edital delete dialog.

**Cons**
- Logo/nav collision.
- Invisible dark-theme CTAs.
- Slashed-zero digits.
- Hamburger-only, ungrouped admin nav at desktop.
- Generic error copy.
- Phone required, with no masks.
- Colaborar options hidden in a select, and the wrong consent.
- Prototype leftovers in public and admin.
- No explanation of what an edital is.
- Photo removal has no confirm (per A).

### v3
**Pros**
- The best beneficiary form: plain explanations, phone or e-mail, specific errors, masks.
- Transparência that explains editais and shows file info.
- Grouped persistent admin sidebar.
- 2FA flow.
- LGPD affordances: consent version in the detail view, masked CadÚnico with explicit reveal, CSV warning.
- Clear upload copy.
- "Copiar campos de outro projeto".
- Stronger overall polish and contrast discipline.

**Cons**
- Blue-violet accent instead of brand green.
- Dialog persists across routes (LGPD).
- 5016px editor with always-open technical rules.
- Three state controls per edital.
- Wrong Colaborar consent.
- Inverted dashboard hierarchy.
- Signup form deep on mobile.
- Two-row mobile admin header.
- Protótipo pill over content.
- Restore block on the dashboard.

## 6. Verdict

**v3 is the better base.** Its advantages sit where this product succeeds or fails:
- low-literacy beneficiaries completing a signup
- donors understanding Transparência
- admins finding things and handling personal data safely

v2's advantages are mostly visual boldness and a simpler builder, and both can be transplanted. v3's problems are bounded and fixable: an accent colour, an editor layout, one dialog-lifecycle bug and copy fixes. v2's problems are more structural: admin IA, form error model, data-entry inclusivity and information on Transparência.

### Top fixes for v3 (priority order)
1. Close any open dialog on route change, and never leave personal data on screen after navigation.
2. Make the accent brand green: a `#A8CF45` fill with dark ink, and a darker green where text contrast is needed. Remove blue from chips and CTAs.
3. Split the project editor into steps or tabs (Dados, Fotos, Formulário, Prévia). Keep field cards collapsed by default, put "Regras de preenchimento" under "Avançado", widen or shorten the Tipo labels, and add a sticky Salvar.
4. Write a Colaborar-specific consent with no CadÚnico or endereço.
5. Give each edital a single state control: Situação, or a "Publicado" toggle, not both plus a chip.
6. Move the signup form up on mobile (an anchor CTA under the project title, or the form before long descriptions). Keep the admin header on one row at 390.
7. Re-validate fields on blur, and clear errors once a value is valid.
8. Fix the dashboard hierarchy (H1 above H2) and remove the stray "· ".
9. Make tap targets 44px for "Editar", footer links and radio/checkbox hit areas.
10. Remove reviewer artifacts from real screens: the Protótipo pill, the restore block, the public legal-review banner. Align "Status" to "Situação" and fix the "Fixo" subtitle.

### What to borrow from v2
- The compact field-builder rows (Subir/Descer/Remover, one line per field) as the collapsed state of v3's field cards.
- Inline "Respostas" expansion in Inscrições, for quick triage without opening a dialog.
- The bolder brand presence: a confident green band and display H1, on a font with an unslashed zero.
- The simpler "Novo edital" form layout, single-card with the list below.
