# Prototype v3 round 3 — Implementation Plan

> **For agentic workers:** single implementor, tasks in order, one commit per task. Steps use checkbox syntax.

**Goal:** apply decisions R3-1…R3-10 of [design.md](design.md) to the static prototype.
**Architecture:** vanilla HTML/JS/CSS in `Docs/Benchmark/prototype/v3/`, no build step. The worktree is on branch `task/prototype-v3-round3`, created from develop.
**Spec:** `design.md` in this folder. Read it in full first; its strings are exact copy.

## Global Constraints
- UI text in pt-BR, copied verbatim from design.md. Code and comments in English.
- Colours come only from CSS custom properties (`--tertiary*` etc.), with no new hex. Each decision maps to the MudBlazor component that design.md names.
- Edit only files under `Docs/Benchmark/prototype/v3/`. Never touch `src/**`, `.claude/settings.json` or v1/v2.
- Use the existing live region for announcements. Do not add native `alert()`/`confirm()`.

## Review Focus
1. Switching away from Outro hides "Qual?", clears its error and drops its required state. Submit must not be blocked by a hidden field.
2. Paste "+55 61 99999-9999": the leading + keeps international mode. Deleting the + returns to the BR mask.
3. Changing the R3-4 setting in admin must affect S06 and project signup on the next render. It is persisted in localStorage like the other prototype settings.
4. An admin select field that goes from 6 to 7 options re-renders as a dropdown with no data loss in an open preview.
5. Footer at 600–959 px: Marca spans 2 columns with no orphan column. Copy buttons keep a ≥ 24 px target (2.5.8).

---

### Task 1: Form engine (`forms.js`)
**Files:** `v3/forms.js`
**Produces:**
- `renderChoice(field)`: the R3-1 table rule, chosen from the option count and whether options have descriptions.
- An Outro → "Qual?" sub-field with name `<field>_outro`.
- Phone mode switching (R3-3).
- `contactRule()` reads the setting key `proame-v3-contact-rule`, with values `either` (default) · `phone` · `email` · `none`. It returns the R3-4 validation and messages.

- [ ] Implement the R3-1 renderer and the Outro sub-field (aria-describedby, required only while Outro is selected, error "Informe qual.").
- [ ] Implement R3-3 with design.md § 3 strings (help "Com DDD. Do exterior? Comece com +."; international error "Telefone internacional incompleto. Use + código do país e o número."). Start with "+" → no mask, 8–15 digits; otherwise the BR mask. Deleting the "+" returns to the BR mask (Review Focus 2).
- [ ] Implement R3-4 validation on forms with Telefone/E-mail, using the four messages of design.md § 4 verbatim.
- [ ] Check in the browser: AC-R3-1a, 1c, 3, 4 and Review Focus 1–2. Commit `feat(prototype-v3): R3-1/3/4 form engine` with `Item: prototype-v3-round-3-helder-review-1-10`.

### Task 2: Data seed (`data.js`)
**Files:** `v3/data.js` · **Consumes:** Task 1 `allowOther`/Outro sub-field · **Produces:** seed for Tasks 3–4
- [ ] Remove "Idade" from the Dança seed (R3-5.2).
- [ ] Add optional E-mail to the base fields and "telefone e e-mail" to the consent text (R3-5.1).
- [ ] Mark the Perfil list as having Outro.
- [ ] Add an `allowOther` flag to select fields. Seed one admin-built select with 7+ options for AC-R3-1b, e.g. Escolaridade.
- [ ] Put WhatsApp first in the contact list (R3-9).
- [ ] Add a new `releases[0]` with version **0.7.0** (current is 0.6.0) and the pt-BR summary "Campo Qual? para Outro, telefone internacional, contato exigido configurável, rodapé em três colunas e serviços em duas colunas."
- [ ] Commit.

### Task 3: Public pages (`pages-public.js`)
**Files:** `v3/pages-public.js` · **Consumes:** Tasks 1–2
- [ ] S06 in the R3-1 order. Remove the `syncOther` relabel. "Quer contar mais?" is always optional.
- [ ] Home hero "Quero colaborar" → `btn btn-accent` (R3-2).
- [ ] Services list per the R3-7 classes.
- [ ] Make the "Fale com a gente" hints links to `#contato` (R3-9).
- [ ] Check AC-R3-1a, 2, 9. Commit.

### Task 4: Admin (`pages-admin-projects.js`, `pages-admin-system.js`)
**Files:** those two · **Consumes:** Task 1 `renderChoice`, `contactRule()` key `proame-v3-contact-rule`
- [ ] Field editor:
  - add the "Incluir opção Outro (com campo Qual?)" checkbox for select fields;
  - add the format help for the Telefone/CEP/NIS types (R3-6);
  - fix the "10 types" comment to 12 (the `FIELD_TYPES` count).
- [ ] Configurações › Formulários: add the "Contato exigido nos formulários" radio group with the 4 R3-4 options, persisted to `proame-v3-contact-rule`.
- [ ] Check AC-R3-1b (7+ options → dropdown, ≤ 6 → radio; Review Focus 4), AC-R3-4, 5, 6. Commit.

### Task 5: Shell and styles (`app.js`, `styles.css`)
**Files:** `v3/app.js`, `v3/styles.css`
- [ ] Footer per R3-8:
  - 3 columns at ≥ 960 px; 600–959 px with Marca spanning 2 columns; 1 column below 600 px;
  - icons top-aligned; inline copy buttons with "Copiar telefone/e-mail/endereço" names and tooltips, showing "Copiado" for 2 s;
  - bottom row on one baseline;
  - remove the duplicate rule at styles.css:307-308.
- [ ] Grids per R3-7 (600/960 steps for `.three` and `.four`; services at 960).
- [ ] Add the Protótipo modal help line under "Cor de destaque": "Aparece no botão Quero colaborar, nos filtros e nas etiquetas selecionadas." (R3-2).
- [ ] Check AC-R3-7, 8, 10 and Review Focus 5 (copy target ≥ 24 px) at 390/768/1280, light and dark. Commit.

### Task 6: Docs
**Files:** `v3/DESIGN.md`, `v3/BUILD-TASKS.md`
- [ ] Update `v3/DESIGN.md` for R3-1…R3-10, including the stale 4.4 S06 accent line.
- [ ] Add a round-3 section to `v3/BUILD-TASKS.md`.
- [ ] Commit, push the branch, and report the commit list plus any deviation.

### Task 7: Verification (main agent, after merge to develop is NOT yet done)
**Owner:** the main agent, not the implementor.
- [ ] Run the round-2 Playwright matrix script on the branch, covering the 22 pages × 390/768/1280 × light/dark. Pass means no horizontal overflow, 0 console errors, and axe 0 serious/critical (AC-R3-G).
- [ ] Run design-critique, accessibility-review and ux-copy on screenshots of S01, S06, O que realizamos and the footer. Fix the findings in the worktree.
- [ ] Run the verifier subagent on the branch diff. Then merge into develop and main, and push.

Estimate: Tasks 1–6 take about 2 h for one implementor; Task 7 takes about 45 min.
