# v5 UI patterns round — open issues (Helder, 2026-12-18)

**Blocked by predecessors:** (1) the Claude Code guidelines group (`claude-code-guidelines-tasks.md`), (2) the catalog usage gate. Do not start before both are done. Start in a **fresh session**, in plan mode, on the latest Opus. Before any visual change: read the `ui-visual` skill, the catalog (`Docs/Benchmark/prototype/identity/catalog.html`) and `design.md` §3; query Context7 / MudBlazor MCP / Microsoft Learn for the MD3 pattern of each item; use the design plugin skills (`design:design-critique`, `design:design-system`, `design:accessibility-review`). Decide the **pattern first and write it into the catalog**, then apply it everywhere, then add one check per pattern. Do the audit across all pages before fixing (Helder reported these one by one; find the siblings of each).

## 1. Consent checkbox and the "versão" — DONE 2026-12-18
- Version text removed from every user-facing place (consent labels, Termo page, admin consent lines); the termo link is merged into the label text and still opens `#/termo` in a new tab. The stored `consentVersion` field is kept internally (LGPD record); no admin feature to publish termo versions exists or is planned.

## 2. Telefone field
- Every phone field needs the **same helper-label pattern** below it. Today the inscrição form shows only "Número de fora do Brasil? Comece com +", while Colaborar adds "Usamos só para combinar a ajuda." above it.
- Proposal to evaluate: custom explanation as **placeholder** (con: truncated on narrow mobile inputs). Decide one rule for helper vs placeholder for all fields and document it in the catalog.
- **Decided (Helder, 2026-12-19), not built yet:**
  - All explanations go in the helper text below the input, always visible. The placeholder never holds information someone needs.
  - Every phone field, public and admin, shows exactly one helper line below it: "Número de fora do Brasil? Comece com +". No purpose sentence (Colaborar's "Usamos só…" goes). No placeholder.
  - Masked fields (phone, CPF, NIS, CEP, CadÚnico) have no placeholder: the mask shows the format.
  - The Inscrição question's "Explicação" stays above the input, as the question's heading.
  - Build from the free-hand plan, which covers all four phone fields (see handoff).

## 3. Colaborar error state
- On submit with nothing filled, the type picker, the "Outro / observações" field and the error "Escolha um tipo de ajuda ou escreva em Outro…" read as if the error belonged only to "Outro". Make the group clearly one family (fieldset with group outline/legend; the error belongs to the group, not to the Outro input; the Outro input must not turn red on its own unless it is the only invalid part).

## 4. Field title/label pattern
- Labels are inconsistent across forms (compare public project signup vs Colaborar: required/optional markers, "(opcional)", capitalisation, group titles such as "Como você quer ajudar?"). Review every public form, define the pattern (label text, optional/required marker, helper, error position), write it in the catalog, apply it.

## 5. Home page cards and sections
- "Inscrições abertas" cards and "Momentos" cards use different internal layouts (image arrangement inside the card). Unify (one card anatomy).
- On the Projetos page the cards are clickable; on Home they are not. Make behaviour consistent (all cards that represent an item are clickable, one affordance).
- The hero text is glued to "Inscrições abertas" while "Momentos" is separated by a divider. Pick one section rhythm.
- Each section's navigation action differs (link, transparent button, two primary buttons). Primary (filled) is for the main action only; section "see all" navigation must use one secondary/tertiary pattern. Fix all home sections and check other pages.

## Process note
Helder lost many hours on piecemeal visual fixes. Do a complete catalog-first review per item, search all siblings, verify with screenshots at 1280 and 390, light and dark, before reporting done.
