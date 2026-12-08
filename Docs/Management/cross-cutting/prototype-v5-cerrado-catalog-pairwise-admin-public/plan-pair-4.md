# Pair 4: Ofertas → Colaborar. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline build by the orchestrator, as in pairs 1–3). Steps use checkbox (`- [ ]`) syntax.

**Goal:** A collaborator offers help on the public Colaborar page: they pick a type of help (tiles), then give a name, a phone, an optional e-mail and an optional note, accept a contact-only privacy text, and see a confirmation. The team reviews offers in admin Ofertas (list with filters, detail with status, note and delete) and edits the Colaborar page itself (intro text, the help types with label, short description and shown/hidden, and the Pix/bank text shown for money offers). Admin change shows up on the public page: hiding a type removes its tile; editing the intro or the Pix text changes the public page.

**Architecture:** Builds on pairs 1–3 (`v5/index.html` inline CSS, hash router, `localStorage` store, `ui.js` dialogs/toast). A new pure module `offers.js` holds the rules (statuses, help types, validation, filtering), standing in for the API service layer. Page modules only render and bind. The admin list and detail reuse the Inscrições patterns (`.tbl` + `data-k`, chips with counts, `.detail-grid`, `.seg seg--stack`, Desfazer toast, `confirmDialog`).

**Spec:** `design.md` §6 item 4, §7. Requirements chat lines 35–46 (types Financeiramente / Cesta básica / Mão de obra-Serviço / Formação, Observação, Enviar). Visual source: `identity/catalog.html` Colaborar figure (tiles + three fields + sticky "Enviar oferta") and the admin nav Ofertas badge.

## Global Constraints

- Everything in `plan-pair-1/2/3.md § Global Constraints` still applies (tokens, AA, 48 px, MudBlazor mapping comments, no `alert`/`confirm`/`prompt`, no off-origin requests, inline CSS, `proame-v5-` keys, `?reset=1`, `?hoje=`, `.sln` registration, commit trailer, never-stage list).
- **No either-or contact rule** (Helder, pair 2 instruction). Telefone is required; E-mail is a separate optional field. The catalog demo still shows one "Telefone ou e-mail" field, so Task 1 changes the catalog first (design §3 "Catalog first").
- **Admin autonomy:** intro text, help types (label, description, shown) and the Pix/bank text are data in the store, edited in admin, never hard-coded in the public page. Types are never deleted while offers reference them; the admin hides them instead (an offer of a hidden type keeps its label in admin).
- **LGPD:** offer contact data appears only under `#/admin/…`. The public confirmation shows the type and the first name only. Privacy text speaks of contact only (no CadÚnico, no address). Consent records `TERM_VERSION`.
- **Escaping:** every typed value (names, notes, admin-typed labels and texts) goes through `textContent` / `el()`. Checks inject `<img src=x onerror=…>` and assert no `img` is created.
- **Typed text never in a URL:** the list hash keeps only `tipo` and `situacao`; search stays in memory. Offer ids are `OF-<year>-NNNN` with their own high-water key `proame-v5-offer-seq`.
- **Search and paging notes** as in pair 3 (JS fold for the prototype, PostgreSQL `ILIKE` + `immutable_unaccent` in final code; no paging for the seed rows). Code comments mark both.
- **Seed compatibility:** pairs 1–3 checks keep passing unchanged.
- **Checks:** `v5/checks/pair4-checks.js`, sections `data4`, `ofertas`, `oferta`, `colaborar-admin`, `colaborar`. Audit keeps using `pair1-checks.js`.

## Review Focus

1. **Contact validation.** Name required (trimmed). Phone required: strip non-digits; when 12–13 digits start with `55`, drop that country code; the rest must be 10–11 digits (so "+55 61 99999-0000" passes). E-mail optional; when filled it must match `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (passes `ana@x.org`; fails `ana@x`, `ana x@y.z`, `@y.z`). Messages in pt-BR next to the field, focus moves to the first error, no either-or message anywhere. *(Task 2, Task 6.)*
2. **Hidden type flow.** Admin hides "Formação" → the public page shows 3 tiles; existing Formação offers still show "Formação" in admin and stay filterable. Showing it again restores the tile. At least one type must stay shown (the save says so). *(Tasks 2, 5, 6.)*
3. **Money offers.** Choosing "Doação em dinheiro" shows the admin's Pix/bank text under the tiles. Empty Pix text → the block is not rendered. *(Tasks 5, 6.)*
4. **Badge.** The Ofertas nav badge counts `nova` offers and follows every status change, delete and new public offer (shared `onChange`). The Inscrições badge keeps working. *(Task 3.)*
5. **Deep links.** `#/admin/ofertas/OF-2026-9999` → "Oferta não encontrada" with a link back. *(Task 4.)*

---

### Task 1: Catalog first

**Files:** modify `Docs/Benchmark/prototype/identity/catalog.html` (Colaborar figure, ~lines 1004–1022, and "O que mudou e por quê").

- Replace the single "Telefone ou e-mail" field with **Telefone** (required, `inputmode="tel"`, help "Usamos só para combinar a ajuda.") and **E-mail (opcional)** (`type="email"`). Figcaption: "Primeiro o tipo de ajuda, depois o contato. O texto de privacidade fala só do contato, sem CadÚnico nem endereço."
- Add an "O que mudou" item: the either-or contact field is gone; telefone and e-mail are separate fields.
- [ ] Step 1: edit, then audit the catalog figure at 1280/390 × light/dark (overflow, contrast, targets).
- [ ] Step 2: commit `docs(design): catalog Colaborar with separate telefone and e-mail`.

### Task 2: Foundation: rules module, store, seed

**Files:** create `v5/js/offers.js`, `v5/js/seed-offers.js`, `v5/checks/pair4-checks.js` (`data4`). Modify `v5/js/store.js`, `Proame.sln`.

**Interfaces (`offers.js`):**
- `OFFER_STATUSES`: `nova` Nova (`chip--new`, warn) · `contato` Em contato (`chip--soon`, clock) · `combinada` Combinada (`chip--ok`, check-c) · `encerrada` Encerrada (`chip--closed`, close). `offerStatusInfo(id)` falls back to `nova`.
- `validateOffer({ typeId, name, phone, email, consent }, types) → { ok, errors: { field: message } }`. Messages: "Escolha um tipo de ajuda.", "Escreva seu nome.", "Escreva um telefone com DDD.", "Confira o e-mail.", "Para enviar, aceite o termo.". `typeId` must be a shown type.
- `typeLabel(offer, types)` (falls back to "Tipo removido"), `shownTypes(types)`, `filterOffers(list, { typeId, status, query })` newest first, accent-insensitive name search, `validateColaborarPage(page) → { ok, errors }` (at least one shown type; every type has a label).
- `newTypeId(types) → 'tipo-N'` (first free N), `showPix(page, typeId) → bool` (`typeId === 'dinheiro'` and trimmed Pix text not empty), `firstName(name) → string` (first whitespace-separated word of the trimmed name). Pages call these; they hold no rule.
- Consent: offers record `TERM_VERSION` imported from `pages/termo.js` (`'2026-11'`, already shipped in pair 2; `#/termo` route exists).

**Store:** keys `offers` (`proame-v5-offers`), `offerSeq` (`proame-v5-offer-seq`, high-water: next = `max(seq, max stored NNNN) + 1`, as `addSignup`), `colaborar` (`proame-v5-colaborar`). `getOffers`, `addOffer({ typeId, name, phone, email, note, consentVersion }) → id`, `updateOffer(id, patch) → bool`, `deleteOffer`, `newOfferCount`, `getColaborarPage`, `saveColaborarPage`. All writes `notify()`. `resetToSeed` covers the three keys.

**Seed:** page = intro "Toda ajuda conta. Diga como você pode ajudar e a equipe entra em contato.", types `dinheiro` Doação em dinheiro / `cesta` Cesta básica / `servico` Mão de obra ou serviço / `formacao` Formação (aulas, oficinas), each with a short description, all shown; Pix text "Chave Pix (CNPJ): 00.000.000/0001-00 — PROAME. Depois de doar, avise pelo formulário para a equipe agradecer." (sample, marked as sample). 6 offers, all `consentVersion: '2026-11'`, seq 6:
  - `OF-2026-0001` cesta · Maria José Ferreira · 2026-11-20 · combinada
  - `OF-2026-0002` servico · João Batista Lima · 2026-11-24 · contato (note "Posso fazer pequenos reparos elétricos aos sábados.")
  - `OF-2026-0003` formacao · Ana Paula Souza · 2026-11-28 · encerrada
  - `OF-2026-0004` dinheiro · Carlos Eduardo Rocha · 2026-12-01 · contato
  - `OF-2026-0005` cesta · Mercado Bom Preço · 2026-12-03 · nova (note "Doamos 10 cestas por mês.")
  - `OF-2026-0006` formacao · Lúcia Helena Prado · 2026-12-04 · nova (no e-mail)

- [ ] Step 1: write `data4` (statuses, validation each branch incl. optional e-mail empty = ok, e-mail regex cases, phone 10/11 digits and "+55 61 99999-0000" ok, 9 digits rejected, hidden type rejected, filter order and search "joao" finds "João", id not reused after deleting the newest, page validation). Run: fails (module missing).
- [ ] Step 2: implement until `data4` passes, plus pairs 1–3 sections.
- [ ] Step 3: commit `feat(prototype): v5 offers rules and store`.

### Task 3: Admin Ofertas list + badge

**Files:** create `v5/js/pages/admin-ofertas.js`. Modify `v5/js/shell-admin.js` (badge generalised per nav item: Inscrições → `newSignupCount`, Ofertas → `newOfferCount`), `v5/js/pages/stub.js` (drop the Ofertas stub), `v5/js/main.js`, `checks` (`ofertas`), `Proame.sln`.

- Header "Ofertas de ajuda" + link button "Editar página Colaborar" (`#/admin/ofertas/pagina`). Filters: Tipo select (all types, hidden ones marked "(oculto)"), name search, status chips with counts. Table Nome · Tipo · Enviada em · Situação · Abrir; cards at ≤ 720 px. Empty states (none yet / none with filters + Limpar filtros).
- [ ] Step 1: write `ofertas` (badge 2; 6 rows newest first; filters by type, status, search with accents; hash keeps tipo/situacao after reload and never the search; `<img onerror>` name as text; empty states; Abrir href; Inscrições badge still 3; type filter lists a hidden type as "(oculto)" and still filters its offers). Fails.
- [ ] Step 2: implement. Audit list at 1280/390 × light/dark with a 120-character name.
- [ ] Step 3: commit `feat(prototype): v5 admin Ofertas list`.

### Task 4: Oferta detail

**Files:** create `v5/js/pages/admin-oferta.js`, checks (`oferta`). Modify `v5/js/main.js`, `Proame.sln`. Route `#/admin/ofertas/:id`.

- Back link "Todas as ofertas" (keeps filters), h1 = name, meta `id · tipo · Enviada em`. Panels: Contato (telefone as `tel:+55…`, e-mail as `mailto:` or "Não informado"), Observação de quem ofereceu ("Sem observação"), Situação (radiogroup, saves at once, Desfazer), Observação da equipe (Salvar), Consentimento, "Apagar oferta" via `confirmDialog` danger.
- [ ] Step 1: write `oferta` (fields; tel/mailto hrefs; status change + undo + badge; undo after navigating to the list still restores; team note saved and kept across an external store change; delete → list 5, next id not reused; not found). Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark with a long unbroken note.
- [ ] Step 3: commit `feat(prototype): v5 admin Oferta detail`.

### Task 5: Admin Colaborar page editor

**Files:** create `v5/js/pages/admin-colaborar.js` (route `#/admin/ofertas/pagina`), checks (`colaborar-admin`). Modify `v5/js/main.js` (import `admin-colaborar.js` **before** `admin-oferta.js`: the router takes the first registered match, so `pagina` never reaches `:id`), `v5/index.html` (CSS: `.type-card` grid for the per-type cards only; `.switch` and `.field` already exist), `Proame.sln`.

- Fields: Texto de abertura (textarea), Tipos de ajuda (one card per type: Nome, Descrição curta, switch "Mostrar no site"; "Adicionar tipo" appends a new shown type with a generated id), Dados para doação em dinheiro (textarea, help "Aparece quando a pessoa escolhe Doação em dinheiro. Deixe vazio para não mostrar."). Salvar validates with `validateColaborarPage`, shows errors next to fields, toasts "Página Colaborar salva" with a link "Ver no site" (`#/colaborar`). Leaving with unsaved edits: not guarded in the prototype (final code: `NavigationLock`), noted in a code comment.
- [ ] Step 1: write `colaborar-admin` (loads seed; hide all → error, nothing saved; hide Formação + edit intro + save → stored; add type with empty name → error; `<img onerror>` label saved as text). Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark.
- [ ] Step 3: commit `feat(prototype): v5 admin Colaborar page editor`.

### Task 6: Public Colaborar form + confirmation

**Files:** create `v5/js/pages/colaborar.js`. Modify `v5/js/pages/stub.js` (drop the Colaborar stub), `v5/js/main.js`, `v5/index.html` (CSS: `.tiles`/`.tile` ported from the catalog if absent, `.pix-note` block, `.thanks` confirmation), checks (`colaborar`), `Proame.sln`.

- h1 "Como posso colaborar", the admin intro, tiles (`aria-pressed`, one choice) from shown types, Pix block when `dinheiro` is chosen and the text is not empty, then Seu nome, Telefone, E-mail (opcional), Observação (opcional, placeholder "Quantas cestas, melhor dia para entregar"), consent checkbox "Concordo que o PROAME use meu nome e contato só para combinar esta ajuda (termo de privacidade, versão …)." + link to `#/termo`, sticky "Enviar oferta". Errors via `validateOffer`, focus to the first error, an error summary `role="alert"`. Success → confirmation in place: "Obrigado, <primeiro nome>!", type, "A equipe vai ligar ou mandar mensagem para combinar.", button "Fazer outra oferta" (resets the form).
- [ ] Step 1: write `colaborar` (4 tiles; admin-hidden type absent; Pix block only for dinheiro and only when not empty; each validation message; e-mail empty is accepted; submit → confirmation without phone/e-mail on screen, offer stored with consentVersion, admin badge 3; admin intro edit shows up; end-to-end: new offer appears first in admin list; name `<img src=x onerror=…> Ana` → confirmation renders it as text, no `img`). Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark, form with errors and the confirmation.
- [ ] Step 3: commit `feat(prototype): v5 public Colaborar`.

### Task 7: Close the pair

- [ ] Full re-run of pairs 1–4 sections (0 failures, no console errors, no off-origin requests); keyboard pass on Ofertas list, Oferta detail, Colaborar editor and public Colaborar (visible focus, logical order).
- [ ] Task-log entry with Changed files and evidence; `.sln` check for every new `Docs/` file.
- [ ] Commit `docs(design): v5 pair 4 task-log and verification evidence`; push; merge develop → main.

- [ ] Carried (not in pair 4): chat "Tipos Colaboradores: empresas (lanche etc), professores/monitores/segurança" is covered by free admin types (the admin can add "Lanche para os alunos" or "Monitoria/segurança"); no person-category field on the form. Final code: same model.

## Review findings applied (plan-reviewer, 2026-12-08)

1. Blocker `.sln`: `Proame.sln` added to every task that creates a `Docs/` file (Tasks 3–6).
2. `main.js` listed in Tasks 4–5; route order rule stated (`admin-colaborar` imported before `admin-oferta`; first match wins in `router.js`).
3. File cap: the cap governs subagent briefings; this pair is built inline by the orchestrator, file by file. Not split.
4. CSS owners named per task (Task 5 `.type-card`; Task 6 `.tiles`, `.pix-note`, `.thanks`).
5–6. Phone (+55 handling) and e-mail regex defined with test cases (Review Focus 1, `data4`).
7. `newTypeId`, `showPix`, `firstName` moved into `offers.js`.
8. Collaborator categories from the chat: recorded in Task 7 as covered by free admin types.
9. `TERM_VERSION` is `'2026-11'` from `pages/termo.js`; seed offers carry it.
10. Rejected: `#/termo` already exists (pair 2, `pages/termo.js`).
11. Escaping check added to `colaborar`.
12. Seq key aligned (`proame-v5-offer-seq`) with the high-water rule.
13. Seed offers listed.
14. Checks added: undo after navigating away, hidden-type filter, Carried list. Task 1 is checked by the audit section.
15. Labels: kept plain ("Doação em dinheiro", "Mão de obra ou serviço"); the admin can rename every type. The two save checks (one shown type, non-empty label) only protect the public page from an empty form and lock no field.
