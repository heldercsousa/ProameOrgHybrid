# v5 UI patterns round — open issues (Helder, 2026-12-18)

**Status:** unblocked 2026-12-19 (guidelines group and catalog usage gate done). This doc is the guide for the round: a fresh session starts here.

**Order (recommended, Helder agreed 2026-12-19):** §2 Telefone → §4 field labels → §3 Colaborar error state (its error position follows §4's rule) → §5 Home cards and sections. One item per session; mark the item `DONE <date>` here, and add a handoff line, when it is merged.

**Steps for each item:**
1. Fresh session, latest Opus, plan mode. Read this doc, the item, and the catalog-gate bullet in `handoff.md`.
2. Run the `ui-visual` order (the hook enforces it): catalog, `design.md` §3, the skill, Context7 (MD3), MudBlazor MCP, one `design:*` skill.
3. Audit every page for siblings of the item. For §3–§5, present the pattern options and ask Helder to decide before building.
4. Write the pattern into the catalog with a `data-pattern` name. Then apply it everywhere and map the v5 elements to that name in `v5/js/patterns.js`.
5. Add the item's section to `v5/checks/catalog-checks.js` (plus behaviour checks where needed), and update any old check whose expectation the spec changed (say so in the commit).
6. Task branch off `develop`. Verify with `ui-verifier` at 1280 and 390, light and dark. Run the `reviewer` agent, then commit, merge and push.
7. After the last item: in `catalog-checks.js`, make untagged inputs, buttons and dialogs fail instead of only being reported. **DONE (2026-12-20)**: the 47 untagged elements were 5 unnamed components, now catalog patterns `radio-list`, `switch`, `tabs`, `accordion`, `question-card`. Blind spot: controls inside a tagged container (open question card, page section, drawer) count as tagged through the ancestor.

**Rules that still hold:** Start in a **fresh session**, in plan mode, on the latest Opus. Before any visual change: read the `ui-visual` skill, the catalog (`Docs/Benchmark/prototype/identity/catalog.html`) and `design.md` §3; query Context7 / MudBlazor MCP / Microsoft Learn for the MD3 pattern of each item; use the design plugin skills (`design:design-critique`, `design:design-system`, `design:accessibility-review`). Decide the **pattern first and write it into the catalog**, then apply it everywhere, then add one check per pattern. Do the audit across all pages before fixing (Helder reported these one by one; find the siblings of each).

## 1. Consent checkbox and the "versão" — DONE 2026-12-18
- Version text removed from every user-facing place (consent labels, Termo page, admin consent lines); the termo link is merged into the label text and still opens `#/termo` in a new tab. The stored `consentVersion` field is kept internally (LGPD record); no admin feature to publish termo versions exists or is planned.

## 2. Telefone field — DONE 2026-12-19
- **Built:** the catalog `field-helper` rule ("Texto de apoio e exemplo") plus an MD3 deviation row (the helper stays when the error shows, and the error goes below it). All four phone fields now have one `PHONE_HINT` helper and no placeholder; the admin Contato phone is masked. New check `catalog-checks.js?checks=phone` covers the four fields and the error state on Colaborar and Contato. `pair4:489` expectation changed to `PHONE_HINT`. The MudBlazor MCP retry still failed (empty index). Context7 did not settle whether `MudTextField` keeps `HelperText` next to `ErrorText`; the catalog code line says to check this in the final code.
- Every phone field needs the **same helper-label pattern** below it. Today the inscrição form shows only "Número de fora do Brasil? Comece com +", while Colaborar adds "Usamos só para combinar a ajuda." above it.
- Proposal to evaluate: custom explanation as **placeholder** (con: truncated on narrow mobile inputs). Decide one rule for helper vs placeholder for all fields and document it in the catalog.
- **Decided (Helder, 2026-12-19), not built yet:**
  - All explanations go in the helper text below the input, always visible. The placeholder never holds information someone needs.
  - Every phone field, public and admin, shows exactly one helper line below it: "Número de fora do Brasil? Comece com +". No purpose sentence (Colaborar's "Usamos só…" goes). No placeholder.
  - Masked fields (phone, CPF, NIS, CEP, CadÚnico) have no placeholder: the mask shows the format.
  - The Inscrição question's "Explicação" stays above the input, as the question's heading.
  - Build from the free-hand plan, which covers all four phone fields (copied below from `~/.claude/plans/plan-how-to-fix-declarative-yao-*`; this copy is the guide).
- **Build plan (2026-12-19 audit; line numbers may have drifted):**
  - Phone fields: Colaborar `v5/js/pages/colaborar.js:~231` (two lines below), Contato `contato.js:~16` (already right), Inscrição `inscricao.js:~164,183` (question help above, `PHONE_HINT` below: right), admin Contato "Dados de contato" `admin-contato.js:~265,303` (placeholder, no hint, no mask). `PHONE_HINT` is in `v5/js/masks.js:4`.
  - Catalog first: add a "Texto de apoio e exemplo" rule under "Campo de texto" (the rule in the decision above; a placeholder may only hold a marked "Ex.: …" example on free-text fields). Add the helper line to the "Telefone com DDD" sample, and make the Colaborar sample show `PHONE_HINT` instead of "Usamos só…". Leave the CadÚnico placeholder sample for §4. Add a row to the MD3 deviations table if the rule differs from MD3.
  - colaborar.js: drop "Usamos só…" and pass `help: PHONE_HINT` (id `c-phone-help`).
  - admin-contato.js: remove the phone placeholder, add `help: PHONE_HINT` for `phone`, and `bindMask(input, 'phone')`. Other placeholders (`nome@exemplo.org`, `@seuperfil`) are §4.
  - Leave the seed's question description alone (`seed-projects.js:~35`). In `design.md` §3, add a pointer to the catalog rule.
  - Checks: `pair4-checks.js:~489` expects "Usamos só…"; change it to `PHONE_HINT` (the spec changed). Add a check for all four phone fields: exactly one `.help` below with text `PHONE_HINT`, its id in `aria-describedby`, empty placeholder, `inputMode === 'tel'`. Run `pair4`, `round2` (`r2-contato`, `r2-colab`, `r2-masks`), `catalog` and the new check.
  - Retry the MudBlazor MCP lookup of `HelperText` / `Placeholder` (it failed last time).

## 3. Colaborar error state — DONE 2026-12-20
- On submit with nothing filled, the type picker, the "Outro / observações" field and the error "Escolha um tipo de ajuda ou escreva em Outro…" read as if the error belonged only to "Outro". Make the group clearly one family (fieldset with group outline/legend; the error belongs to the group, not to the Outro input; the Outro input must not turn red on its own unless it is the only invalid part).
- **Chosen (option A, by Claude without asking, 2026-12-20):** catalog `group-error`: the group gets a 2px error outline, the message is the group's last child, options and Outro stay neutral; Inscrição choice questions use the same. Not chosen, available on request: B (error under the legend, no outline), C (tinted group background).

## 4. Field title/label pattern — DONE 2026-12-20
- Labels are inconsistent across forms (compare public project signup vs Colaborar: required/optional markers, "(opcional)", capitalisation, group titles such as "Como você quer ajudar?"). Review every public form, define the pattern (label text, optional/required marker, helper, error position), write it in the catalog, apply it.
- Carried over from §2: the catalog CadÚnico placeholder sample (`catalog.html:~978`); the admin Contato placeholders `nome@exemplo.org` and `@seuperfil`. `patterns.js` maps every `.help` to `field-helper`, which also tags help text that is not tied to an input: `entrar.js:~81`, `admin-administradores.js:~120`, `admin-projeto-editor.js:~516`, `form-builder.js:~161,454`, `colaborar.js:~215`. Decide whether those are a separate pattern (e.g. a section note).
- **Decided by Helder 2026-12-19:**
  - (a) Only optional fields are marked, with the catalog's lighter `(opcional)` tag after the label, Inscrição included in place of its separate "Opcional" line. Required fields have no symbol, only `aria-required`.
  - (b) Split by role: a question's explanation stays above the control in Inscrição; format hints stay below the input as `field-helper`.
  - (c) Group legends keep the `t-h3` section-heading style, sentence case. A note under a group, or a note not tied to one input, is a new pattern `group-note`.
  - (d) Placeholders: "Ex.: …" on free text only, none on masked fields. CadÚnico loses its placeholder; the admin e-mail and social fields become "Ex.: nome@exemplo.org" and "Ex.: @seuperfil".
  - Labels use sentence case everywhere.

## 5. Home page cards and sections — DONE 2026-12-20
- "Inscrições abertas" cards and "Momentos" cards use different internal layouts (image arrangement inside the card). Unify (one card anatomy).
- On the Projetos page the cards are clickable; on Home they are not. Make behaviour consistent (all cards that represent an item are clickable, one affordance).
- The hero text is glued to "Inscrições abertas" while "Momentos" is separated by a divider. Pick one section rhythm.
- Each section's navigation action differs (link, transparent button, two primary buttons). Primary (filled) is for the main action only; section "see all" navigation must use one secondary/tertiary pattern. Fix all home sections and check other pages.
- **Helder 2026-12-20:** cards by context density, whole card clickable, edge-to-edge images; a moment card with no action is useless, moments belong to projects; Home is not a place for a button under every section, needs clear sections and live images; see-all is a text link with →. UX calls come from MD3, MudBlazor and UX sources, not from him.
- **Decided by Claude from those sources (2026-12-20):**
  - Catalog `item-card`: edge-to-edge 4/3 media, one link on the title that covers the card, no nested links; `compact` (Home) and `detailed` (Projetos, Momentos) densities; `item-card--container` with explicit buttons when a card needs two actions. It replaces the old feat, pcard and moment cards.
  - Moments belong to a project: Projeto is required, cards link to `#/projetos/<id>?momento=<mid>`, the project page shows the moment in full and focuses it. Moments of unpublished projects are hidden on the public site; deleting a project leaves its moments without one until they are edited.
  - Início: catalog `page-section` bands; one filled button per screen (the hero's "Ver projetos"); hero photo = newest past public moment, else any public moment, else an open project's cover; "Novidades" (3 moments) and "Inscrições abertas" (3 projects) as compact item-cards; "O que realizamos" as photo + text, clamped to 3 lines, no card border, with the section's see-all instead of a per-item "Leia mais"; closing "Quer ajudar?" band with one outlined button. "Conheça o PROAME" left the seed.
  - The Botão block is outlined; on Início a Botão that closes a middle section renders as the section's see-all (catalog `see-all`, text link with →). Only the Faixa button is filled.
  - Seed: project "Clube de leitura" (type Leitura, no signup) holds the "Feira de leitura" moment. The round-5 data upgrade re-seeds pages and adds the project, the type and the moment's project to saved data.
- **Open, follow-up:**
  - Project types and settings: give projects settings for other kinds of action (events, ongoing services, activities with no signup) — Helder's idea, not designed yet.
  - Broader review of page content and information architecture across the public pages, which Helder expects.

## Process note
Helder lost many hours on piecemeal visual fixes. Do a complete catalog-first review per item, search all siblings, verify with screenshots at 1280 and 390, light and dark, before reporting done.
