# Pair 3: Inscrições (admin only). Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline build by the orchestrator, as in pairs 1–2). Steps use checkbox (`- [ ]`) syntax.

**Goal:** The team reviews the signups that families sent in pair 2: a list (table at 1280, labelled cards at 390) with filters, a detail page with every answer, a status change, an internal note, deletion, and a spreadsheet export behind a personal-data notice. One admin change shows up on the public site: a cancelled or deleted signup frees its vacancy on the project page.

**Architecture:** Builds on pairs 1–2 (`v5/index.html` inline CSS, hash router, `localStorage` store, `ui.js` dialogs/toast). A new pure module `signups.js` holds the rules (statuses, display name, filtering, CSV), standing in for the API service layer. Page modules only render and bind.

**Spec:** `design.md` §6 item 3, §7, §8. Visual source: `identity/catalog.html` "Lista de inscrições" figure (`.tbl` + `data-k`, `note--warn` personal-data notice, chips Nova / Aprovada / Lista de espera) and the Painel row "3 inscrições para revisar".

## Global Constraints

- Everything in `plan-pair-1.md § Global Constraints` and `plan-pair-2.md § Global Constraints` still applies (tokens, AA, 48 px, MudBlazor mapping comments, no `alert`/`confirm`/`prompt`, no off-origin requests, inline CSS, `proame-v5-` keys, `?reset=1`, `?hoje=`, `.sln` registration, commit trailer, never-stage list).
- **LGPD:** signup data appears only under `#/admin/…`. Nothing from the answers reaches a public route, the console, or a URL other than the protocol number. The export always passes through the personal-data notice.
- **Search note:** the prototype filters names in JS by substring, accent- and case-insensitive (NFD, strip `\p{Diacritic}`, lowercase, `includes`). Final code does this in PostgreSQL (`ILIKE` + `immutable_unaccent`), per the constraints registry. Mark this with a code comment.
- **Escaping:** every family-typed value (names, answers, notes) is rendered through `textContent` / the `el()` helper, never through `innerHTML`. Checks inject `<img src=x onerror=…>` as a name and assert that no `img` element is created.
- **Typed text never in a URL:** the hash query keeps only `projeto` and `situacao`. The search text lives in memory only.
- **Refresh:** the admin shell subscribes to `onChange`, so the nav badge and the list counts follow any status change or delete.
- **Paging:** 12 seed rows, so no paging in the prototype. Final code uses the shared list base with paging. Mark this with a code comment.
- **Seed compatibility:** the pair 2 checks must keep passing. The seed still has 12 bale signups, and the next protocol is still PRO-2026-0013.
- **New storage key** `proame-v5-signup-seq`: the protocol high-water mark (seed 12). `addSignup` uses `max(seq, max stored) + 1`, so a deleted number is never reused. `?reset=1` resets it.
- **Lanes:** prototype pairs keep the lighter task entries (Files + bullets + steps) without Produces/Consumes fields, as in pairs 1–2. Each task is ≈ 1 h.
- **Checks:** `v5/checks/pair3-checks.js`, same harness shape (`?checks=<section>`), sections `data3`, `inscricoes`, `detalhe`, `export`. The audit keeps using `pair1-checks.js` (`?checks=audit&scope=…`).

## Review Focus

1. **Cancelled signups and vacancies.** Bale has 20 vacancies and 12 signups. Setting one to Cancelada → the public page shows "Restam 9 vagas". Setting it back → 8. Deleting one → 9. A project that is full (count = vacancies) reopens when one is cancelled, and 19 counted shows "Resta 1 vaga" (singular). The remaining-vacancies rule moves from `projetos.js` into `projects.js` (`remainingVacancies(p, count)`), so the page only renders it. *(Task 1, Task 3.)*
2. **Answers to removed questions.** A signup that answered a question the admin later removed still shows the answer under "Respostas a perguntas removidas" with the label "Pergunta removida". Nothing is silently dropped. *(Task 3.)*
3. **CSV safety.** A cell starting with `=`, `+`, `-`, `@`, TAB or CR is prefixed with `'`. Trade-off: a phone typed as `+55…` is exported as `'+55…`, which is accepted. Cells with `;`, `"` or line breaks are quoted, and an embedded `"` is doubled. Answers to removed questions go in a last column `Respostas a perguntas removidas` (values joined with ` | `), so nothing is dropped. The file has a UTF-8 BOM and `;` separators, so pt-BR Excel opens it. *(Task 1, Task 4.)*
4. **Deep links.** `#/admin/inscricoes/PRO-2026-9999` → "Inscrição não encontrada" with a link back, never a blank page. *(Task 3.)*
5. **Long unbroken text at 390** (a 120-character name, a long answer with no spaces) wraps in the cards and the detail page, with no horizontal overflow. *(Tasks 2–3 audits.)*

---

### Task 1: Foundation: rules module, store, seed, CSS

**Files:** create `v5/js/signups.js`, `v5/checks/pair3-checks.js` (`data3`). Modify `v5/js/store.js`, `v5/js/seed-projects.js`, `Proame.sln`. (CSS moves to Task 2.)

**Interfaces (`signups.js`):**
- `STATUSES`: ordered `[{ id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' }, { id: 'aprovada', label: 'Aprovada', cls: 'chip--ok', icon: 'check-c' }, { id: 'espera', label: 'Lista de espera', cls: 'chip--soon', icon: 'clock' }, { id: 'cancelada', label: 'Cancelada', cls: 'chip--closed', icon: 'close' }]`. `statusInfo(id)` falls back to `nova`.
- `signupName(s, project)`: the answer to the first `name` question, else the first `short` question, else the protocol. `signupPhone(s, project)`: the first `phone` answer, or `''`.
- `filterSignups(list, { projectId, status, query }, projects)`: newest first (`createdOn` desc, then protocol desc). `query` matches the display name accent- and case-insensitively.
- `answerText(q, value)`: the shared display text (dates `dd/mm/aaaa`, multi `, `, address `CEP, rua`, yes/no `Sim`/`Não`), or `null` when empty.
- `toCsv(list, projects) → string`: BOM + header `Protocolo;Projeto;Enviada em;Situação;Consentimento` + one column per question label of the projects present in the exported rows (ordered by project, then question; a label repeated across projects is one column). Cells are formatted as answers: dates `dd/mm/aaaa`, multi joined with `, `, address as `CEP, rua`, yes/no as `Sim`/`Não`. Lines end with CRLF. Formula guard, quoting and the removed-answers column per Review Focus 3. The internal note is never exported.

**Store:** `getSignups()` returns `status` (default `'nova'`) and `note` (default `''`). `updateSignup(protocol, patch) → boolean`, `deleteSignup(protocol)`, `newSignupCount()`. `signupCount(projectId)` excludes `cancelada`. Protocol numbering is unchanged: it uses the max over all signups ever stored, so a deleted number is not reused. `addSignup` stores `status: 'nova'`.

**Seed:** the 12 bale signups gain `consentVersion: '2026-11'`, and statuses: PRO-2026-0010, 0011 and 0012 are `nova`, 0007 is `espera`, and the rest are `aprovada`. There is no `cancelada` in the seed, so the bale count stays 12. PRO-2026-0005 gets a note. The consent date is the signup's `createdOn` (consent is accepted on submit).

**CSS (Task 2):** `.answers` (dl, label over value, `overflow-wrap:anywhere`), `.filters-bar` (MudSelect + MudTextField + status chips, wraps at 390), `.status-pick` (reuse `.seg`), `.detail-grid` (answers | side panel; one column ≤ 720 px).

- [x] Step 1: write `data3` (`?reset=1&checks=data3&hoje=2026-12-05`), covering `statusInfo`, `signupName` fallbacks, filter order, accent-insensitive search ("julia" finds "Júlia"), `signupCount` excluding cancelada, `toCsv` (BOM, header, `=1+1` → `'=1+1`, `a;b` → `"a;b"`, CRLF), protocol not reused after delete (including after deleting the newest). Run it: it fails, because `signups.js` is missing.
- [x] Step 2: implement until `data3` passes, plus the pair 1 and pair 2 regression sections.
- [x] Step 3: commit `feat(prototype): v5 signups rules and store`.

### Task 2: Inscrições list + nav badge

**Files:** create `v5/js/pages/admin-inscricoes.js`. Modify `v5/js/shell-admin.js` (badge + `onChange`), `v5/js/main.js`, `v5/js/pages/stub.js` (remove the Inscrições stub), `v5/index.html` (CSS), `pair3-checks.js` (`inscricoes`), `Proame.sln`.

- The nav item Inscrições shows a `.badge` with `newSignupCount()` when > 0, labelled "3 novas" for screen readers (`<span class="vh">`). <!-- MudNavLink + MudBadge-like chip -->
- `#/admin/inscricoes`: h1 "Inscrições", the button "Exportar planilha" (outlined, opens Task 4), and filters: Projeto (`select`: Todos os projetos + projects with signups), Situação (chip toggles Todas / Nova / Aprovada / Lista de espera / Cancelada, each with a count), Buscar por nome (search input). The filter state is kept in the hash query (`?projeto=bale&situacao=nova`) so a reload keeps it.
- Table: Nome (strong) · Projeto · Enviada em (`formatFullDate`) · Situação (chip) · "Abrir" (tonal link to the detail). Labelled cards at ≤ 720 px through the existing `.tbl` rules. <!-- MudTable Breakpoint.Sm + MudTd DataLabel -->
- Empty states: no signups at all → "Nenhuma inscrição ainda", plus "Quando alguém se inscrever, ela aparece aqui.", plus "Ver projetos". Nothing matches the filters → "Nenhuma inscrição com estes filtros", plus "Limpar filtros". A live result count is announced in `role="status"` ("12 inscrições").
- [x] Step 1: write `inscricoes` (badge 3; 12 rows newest first; filters by project, status and search, including accents; hash keeps projeto/situacao after a reload and never contains the search text; an `<img onerror>` name renders as text; empty states; Abrir href). It fails.
- [x] Step 2: implement. Audit at 1280/390 × light/dark on the list, with one 120-character name injected.
- [x] Step 3: commit `feat(prototype): v5 admin Inscrições list`.

### Task 3: Inscrição detail

**Files:** create `v5/js/pages/admin-inscricao.js`. Modify `main.js`, `projects.js` + `pages/projetos.js` (`remainingVacancies`), `pair3-checks.js` (`detalhe`), `Proame.sln`.

- `#/admin/inscricoes/:protocol`: back link "Todas as inscrições" (keeps the list filters). h1 = display name. Then a meta line: protocol · project (link to its editor) · "Enviada em …".
- Situação: a radio group (`.seg`, 4 options). A change saves at once, shows the toast "Situação: Aprovada" with "Desfazer", and updates the nav badge. Desfazer restores the previous status of that protocol even after navigating away (the toast action closes over the protocol and old value), and it is reachable by keyboard. <!-- MudToggleGroup / MudRadioGroup + ISnackbar with action -->
- Respostas: a `dl` in the project's current question order. An empty answer shows "Sem resposta" (muted). A phone answer is a `tel:` link and an email answer a `mailto:` link. Answers to removed questions go in their own group (Review Focus 2).
- Consentimento: "Termo de privacidade, versão <consentVersion>, aceito em <formatFullDate(createdOn)>" (seed: "versão 2026-11, aceito em 21 de novembro de 2026" for 0012). No consentVersion → "Sem registro de consentimento".
- Observação da equipe: a textarea and "Salvar observação". The toast reads "Observação salva". The note is internal and never exported. *(Decision: the export carries only what the family sent plus status.)*
- "Apagar inscrição" (text, error colour) → `confirmDialog` danger: "Apagar a inscrição de <nome>?" / "Os dados desta pessoa são apagados de vez. Use quando a família pedir ou quando a inscrição for um engano." Then back to the list, with the toast "Inscrição apagada". <!-- IDialogService.ShowMessageBox -->
- Not found → the empty state "Inscrição não encontrada" + "Ver inscrições".
- [x] Step 1: write `detalhe` (answers in order; Sem resposta; tel link; removed-question group, after removing `q-bale-turno` from the project in the store; status change + undo + badge count; Cancelada → the public `#/projetos/bale` shows "Restam 9 vagas", and back → 8; with vacancies set to 12 the page shows the full state, and cancelling one reopens it with "Resta 1 vaga"; note saved; delete → list 11, protocol 0013 still next; not found). It fails.
- [x] Step 2: implement. Audit at 1280/390 × light/dark, with a long unbroken answer.
- [x] Step 3: commit `feat(prototype): v5 admin Inscrição detail`.

### Task 4: Export with the personal-data notice

**Files:** modify `admin-inscricoes.js`, `pair3-checks.js` (`export`), `Proame.sln` (only if a file is added).

- "Exportar planilha" opens a dialog titled "Exportar planilha". It holds the `note--warn` lock notice "Dados pessoais: A planilha tem nomes, telefones e outras respostas. Guarde em local protegido e apague quando não precisar mais.", then "Vai exportar N inscrições (filtros atuais).", then the buttons Cancelar and "Baixar planilha". <!-- MudDialog + MudAlert Severity.Warning -->
- Download: a `Blob` (`text/csv;charset=utf-8`) through a temporary `a[download]`, named `inscricoes-<projeto-id|todas>-<hoje>.csv`. The toast reads "Planilha baixada". With 0 rows the button is disabled and the dialog says "Nenhuma inscrição para exportar com estes filtros."
- [x] Step 1: write `export` (the notice text; the count follows the filters; the download is captured through Playwright's `page.waitForEvent('download')` with the expected filename; the content has the BOM, the header and 12 data lines; the note is absent; disabled at 0). It fails.
- [x] Step 2: implement. Audit the dialog at 1280/390 × light/dark.
- [x] Step 3: commit `feat(prototype): v5 Inscrições export`.

### Task 5: Close the pair

- [x] Full re-run of all pair 1, 2 and 3 sections. 0 failures, 0 console errors, no off-origin requests.
- [x] Keyboard pass: Tab through the list filters → the rows → the detail status → the note → Apagar, with a visible focus ring.
- [x] Task-log: Changed files and Verification evidence per task, plus the "Carried to next pairs" list (items deferred to final code or later pairs). `.sln` check. Commit `docs(design): v5 pair 3 task-log and verification evidence`, then push and merge develop→main.

## Review findings applied (plan-reviewer, 2026-12-08)

Blockers: protocol high-water key (store used the current max only), search text kept out of the URL. Should: full-project reopen + singular check, substring accent-insensitive search, `remainingVacancies` moved out of the page, consent date source, CSV TAB/CR guard + quote doubling + removed-answers column, escaping rule + check, CSS moved to Task 2 (5-file cap), `.sln` in Tasks 2–4, `onChange` refresh. Nits: seed protocols named, check URL given, Carried list defined, lighter task entries stated. Kept in store.js (nit declined): `signupCount`/`newSignupCount` stay in the store because they read storage, and the rule they apply (cancelada is not counted) is `countsTowardVacancy` in signups.js.
