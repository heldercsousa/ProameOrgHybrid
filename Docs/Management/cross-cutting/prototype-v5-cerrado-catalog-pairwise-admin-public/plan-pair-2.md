# Pair 2: Projetos (list, editor, form builder) → Projetos público, página do projeto, inscrição. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The admin creates a project, writes its texts, adds photos, builds a free signup form and publishes it. The public site lists it, shows its page, and a family signs up one question per screen and gets a protocol number.

**Architecture:** Builds on pair 1 (`v5/index.html` inline CSS, hash router, `localStorage` store, `ui.js` dialogs/snackbar). Two pure modules hold the rules (`projects.js`: project state + publish validation; `questions.js`: question kinds + answer validation), standing in for the API service layer. Page modules only render and bind. One signup-flow module serves both the public route and the editor's preview dialog.

**Tech Stack:** HTML, CSS custom properties (catalog tokens), vanilla JS ES modules, `FileReader` data URLs, `localStorage`. Sample photos generated once with .NET `System.Drawing` (PowerShell). Playwright MCP runs the checks.

**Spec:** `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/design.md` (§5.1–5.4, §6 item 2, §7, §8). Visual source: `Docs/Benchmark/prototype/identity/catalog.html` (editor figure, signup phones, `.qcard`/`.sheet`/`.tabs`).

## Global Constraints

- Everything in `plan-pair-1.md § Global Constraints` still applies (tokens, AA, 48 px, MudBlazor mapping comments, no `alert`/`confirm`/`prompt`, no off-origin requests, inline CSS, `proame-v5-` keys, `?reset=1`, `?hoje=`, `.sln` registration, commit trailer, never-stage list).
- **Free forms:** no locked questions, no "telefone ou e-mail" either-or rule anywhere. Only gentle hints (design §5.2).
- **Images (design §5.1, §8.4 superseded):** photos stored as data URLs exactly as picked. No compress, resize or crop. Display with `object-fit: cover` (cover 16:9, gallery 4:3). Seed projects reference `assets/samples/*.jpg` paths, not data URLs.
- **Term version:** `2026-11`. Termo page is a placeholder until pair 6.
- **Preview saves nothing:** no store write, no signup, no protocol consumed.
- **Storage keys:** `proame-v5-projects`, `proame-v5-signups`.
- **Checks:** feature sections in `v5/checks/pair2-checks.js` (same harness shape as pair 1: one function expression, `?checks=<section>` selects). The audit sweep keeps using `pair1-checks.js` (`?checks=audit&scope=…`).

## Review Focus

1. **A large photo fills `localStorage`.** Picking a 5 MB photo throws `QuotaExceededError` on save. Expect the snackbar "Não foi possível salvar: o navegador ficou sem espaço. Use uma foto menor." and the stored project unchanged (no half write). *(Task 1 step 1, Task 2 step 1.)*
2. **Deep links to things that aren't public.** `#/projetos/<draft-id>`, `#/projetos/nao-existe`, and their `/inscricao` routes. Expect "Projeto não encontrado" with a link back to Projetos, never a blank page or the draft's content. A closed or full project's `/inscricao` shows the same notice as its page. *(Task 4 step 1, Task 5 step 1.)*
3. **Deadline and vagas boundaries.** Deadline equal to today → still open; one day after → "Inscrições encerradas". Signups equal to vagas → "Vagas preenchidas". *(Task 1 step 1.)*
4. **The admin changes the form after families answered.** Removing a question with answers shows the count hint; existing signups keep their answers; publishing with signups on and zero questions is blocked. *(Task 3 step 1.)*
5. **Long unbroken text at 390 px** (120-char title, option and question label with no spaces). Expect wrapping in the admin list, editor cards, public card, project page and signup screen, no horizontal overflow. *(Tasks 2–5 audit steps.)*

---

### Task 0: Catalog changes (design §5.4) — done before this plan

All four §5.4 edits are already in `identity/catalog.html` (working tree) and are committed together with this plan: "Não tenho telefone" removed; confirmation figcaption says the steps are written by the team in the project editor; new "Editor de projeto" case at 1280 + "Editor no celular" / "Adicionar pergunta no celular" at 390 with MudBlazor mapping; "Editor de projeto" row in "O que mudou e por quê". Check: `rtk proxy grep -c "Não tenho telefone" identity/catalog.html` → 0; the other three strings → ≥ 1.

### Task 1: Foundation: rules modules, store, router patterns, samples, CSS

**Files:**
- Create: `v5/js/projects.js`, `v5/js/questions.js`, `v5/js/seed-projects.js`, `v5/assets/samples/{bale-1,bale-2,futsal-1,informatica-1,reforco-1,costura-1}.jpg`, `v5/checks/pair2-checks.js` (section `data2`)
- Modify: `v5/js/store.js`, `v5/js/router.js`, `v5/index.html` (CSS), `Proame.sln` (JPGs by hand)

**Interfaces:**
- Produces (`questions.js`):
  - `KINDS`: ordered list of `{ kind, label, group: 'ready'|'custom', icon }`. Ready: `name` Nome completo, `phone` Telefone, `email` E-mail, `cpf` CPF, `nis` NIS / CadÚnico, `address` CEP e endereço, `birthdate` Data de nascimento. Custom: `short` Resposta curta, `long` Resposta longa, `single` Escolha uma opção, `multi` Várias opções, `yesno` Sim ou não, `number` Número, `date` Data.
  - `newQuestion(kind) → Question` with a fresh `id`, the ready kind's default `label` (Nome completo, Telefone…) or `''` for custom; `required: false`; `single`/`multi` get `options: ['Opção 1', 'Opção 2'], allowOther: false`.
  - `Question = { id, kind, label, help, required, options?, allowOther?, minAge?, maxAge?, min?, max? }`.
  - `validateAnswer(q, value, todayIso) → string|null` (pt-BR message or null).
  - `summary(q) → string` (closed-card line, e.g. "Escolha uma opção · Manhã, Tarde").
- Produces (`projects.js`):
  - `projectState(p, todayIso, count) → 'draft'|'open'|'closed'|'full'|'past'`.
  - `adminChip(state) → { label, cls }` (Rascunho `chip--soon` / No site, inscrições abertas `chip--ok` / No site, inscrições encerradas `chip--closed` for `closed`, `full` and `past`); `publicChip(state)` (open → Inscrições abertas / closed, past → Inscrições encerradas / full → Vagas preenchidas).
  - `validateForPublish(p) → [{ tab: 'projeto'|'inscricao', field, message }]`.
  - `Project = { id, title, type, description, when, where, audience, startDate, endDate, photos: [{ src, alt }], signup: { open, vacancies, deadline, before, after: string[], questions: Question[] }, status: 'draft'|'published', updatedOn }`.
- Produces (`store.js`): `getProjects()`, `saveProject(p) → boolean` (false + snackbar on quota, store unchanged), `deleteProject(id)`, `getTypes()`, `addType(name)`, `getSignups(projectId?)`, `addSignup({ projectId, answers }) → { protocol }`, `signupCount(projectId)`, `answeredCount(projectId, questionId)`. `resetToSeed()` also restores projects, types and signups.
- Produces (`router.js`): `addRoute('#/projetos/:id', render, shell)` pattern segments; `render(outlet, params)`; query after `?` in the hash is ignored for matching. `setLeaveGuard(fn: () => Promise<boolean>) | null` — on a hash change the guard runs; `false` restores the previous hash without re-render.

- [ ] **Step 1: Write the `data2` check section** with these assertions (`?checks=data2`, run on `/v5/?reset=1`; each section of `pair2-checks.js` starts from the seed):
  - `validateAnswer`: phone `'(61) 9 9999-0000'` → null, `'1234'` → "Digite o telefone com DDD, só números."; email `'a@b.co'` → null, `'a@b'` → "Digite um e-mail como nome@exemplo.com."; CPF `'529.982.247-25'` → null, `'111.111.111-11'` → "Este CPF não é válido. Confira os números."; CEP address `{ cep: '72400-000', street: 'Q. 1' }` → null, cep `'724'` → "Digite os 8 números do CEP."; birthdate with `minAge 6, maxAge 12`, today `2026-12-05`: `'2018-01-10'` → null, `'2010-01-10'` → "A idade aceita é de 6 a 12 anos."; number `min 1 max 5`: `7` → "Digite um número de 1 a 5."; required empty → "Responda esta pergunta para continuar."; optional empty → null.
  - `projectState` with today `2026-12-05`: deadline `2026-12-05` → `open`; deadline `2026-12-04` → `closed`; `signup.open false` → `closed`; vacancies 20, count 20 → `full`; endDate `2026-12-04` → `past`; status draft → `draft`. `adminChip('full')` and `adminChip('past')` → "No site, inscrições encerradas"; `publicChip('past')` → "Inscrições encerradas".
  - `validateForPublish`: empty project → messages for Título, Tipo, Foto de capa; a cover photo with empty `alt` → "Descreva a foto de capa."; a second photo with empty `alt` → "Descreva a foto 2." (every photo needs `alt`, §5.1); signup open with 0 questions → `{ tab: 'inscricao' }` "Adicione pelo menos uma pergunta ou desligue as inscrições."; complete seed project `bale` → `[]`.
  - Store: `addSignup` twice returns protocols `PRO-2026-0013` then `PRO-2026-0014` after reset (seed has 12); corrupted `proame-v5-projects` JSON falls back to the seed; `saveProject` with a stubbed `localStorage.setItem` throwing `QuotaExceededError` returns `false` and `getProjects()` is unchanged.
  - Router: after `addRoute('#/t/:id', …)`, navigating to `#/t/abc?x=1` renders with `params.id === 'abc'`; a guard resolving `false` keeps `location.hash` at the previous value.
- [ ] **Step 2: Run** `browser_run_code_unsafe` with `filename=v5/checks/pair2-checks.js` on `http://127.0.0.1:8765/v5/?reset=1&checks=data2&hoje=2026-12-05`. Expected: failures (modules missing).
- [ ] **Step 3: Implement** `questions.js`, `projects.js`, `seed-projects.js`, store additions, router patterns + guard. Seed (today-relative to `2026-12-05`): Balé infantil (published, open, vacancies 20, deadline 2026-12-20, 12 signups, photos bale-1/bale-2, 5 questions incl. Telefone and a `single` Turno preferido Manhã/Tarde); Futsal sub-13 (published, open, no vacancies, no deadline); Informática para adultos (published, deadline 2026-11-30 → closed); Reforço escolar 2025 (published, endDate 2025-12-15 → past); Oficina de costura (draft, no photos). Types: Dança, Esporte, Curso, Reforço escolar, Oficina. Protocol `PRO-<year of today>-<4-digit sequence>`.
- [ ] **Step 4: Generate samples** with a PowerShell `System.Drawing` script in the scratchpad: 1600×1200 JPEG quality 70, flat token-palette scene (shapes + caption "Foto de exemplo"), each ≤ 150 KB. Add each JPG to the v5 solution folder in `Proame.sln` by hand.
- [ ] **Step 5: Copy CSS** from catalog into `v5/index.html` verbatim: `.ed-head`, `.ed-grid`, `.qcard`/`.qcard--open`/`.q-acts`, `.switch` (incl. `aria-checked="false"`), `.sheet`, `.grid2`, `.savebar`, `.tabs`, `.tasks`, `.p-hero`, `.p-sticky`, `.feat`, `.opt-tag`, plus their 720 px media rules. Add `.tab-badge` (error count, `--mud-palette-error` fill) and `.photo-row` only if the catalog lacks an equivalent, adding them to the catalog first.
- [ ] **Step 6: Run** `data2` again. Expected: `failures: []`. `rtk proxy git diff Proame.sln` lists every new file.
- [ ] **Step 7: Commit** `feat(prototype): v5 pair 2 foundation: project rules, store, router patterns, samples`.

### Task 2: Admin Projetos list + editor shell + Projeto tab

**Files:**
- Create: `v5/js/pages/admin-projetos.js` (list), `v5/js/pages/admin-projeto-editor.js` (editor, header, tabs, Projeto tab, photos, validation, leave guard), `v5/js/pages/form-builder.js` (stub)
- Modify: `v5/js/pages/stub.js` (drop `#/admin/projetos`), `v5/js/main.js`, `v5/checks/pair2-checks.js` (sections `admin-list`, `editor`)

**Interfaces:**
- Consumes: Task 1 store, `projects.js`, router params and `setLeaveGuard`, `ui.js` `openDialog`/`confirmDialog`/`toast`.
- Produces: routes `#/admin/projetos`, `#/admin/projetos/novo`, `#/admin/projetos/:id`. Ships a stub `v5/js/pages/form-builder.js` exporting `renderInscricaoTab(container, draft, onDirty)` (renders only the "Receber inscrições" switch) so the static import resolves; Task 3 replaces it.

- [ ] **Step 1: Write checks.** `admin-list`: 5 rows after reset; each row shows title, tipo, admin chip and "12 inscrições" on Balé; "Novo projeto" goes to `#/admin/projetos/novo`; draft Oficina shows chip "Rascunho". `editor`:
  - New project: opens on Projeto tab; hint card "Próximo: monte o formulário de inscrição" visible; Salvar with empty Título → inline error "Dê um título ao projeto." and nothing saved; with Título → snackbar "Projeto salvo", URL becomes `#/admin/projetos/<id>`, chip Rascunho.
  - Publicar on that draft → error summary lists Tipo, Foto de capa (links focus the field and switch tab); tab badges show counts.
  - "Novo tipo" adds a type via dialog and selects it.
  - Photos: upload `assets/samples/futsal-1.jpg` via the file input → card with img + "Descreva a foto" field; first photo labelled "Capa"; arrows reorder; Remover asks confirm; a 7th photo is refused with "Até 6 fotos por projeto."; with `localStorage.setItem` stubbed to throw `QuotaExceededError`, Salvar shows the quota snackbar (Review Focus 1), the editor stays dirty and `getProjects()` is unchanged.
  - Dirty guard: edit Título, click "Projetos" → dialog "Sair sem salvar?" with "Continuar editando" / "Sair sem salvar"; browser back does the same.
  - Published project (Balé): primary button reads "Salvar e atualizar o site"; menu item "Tirar do site" confirms, then chip Rascunho and snackbar "Projeto tirado do site".
  - At 390 px Salvar/Publicar sit in `.p-sticky` and the project title stays in the top bar (`.p-bar`).
- [ ] **Step 2: Run** `?checks=admin-list` and `?checks=editor` → failures.
- [ ] **Step 3: Implement** list (MudTable at 1280 → labelled rows at 390, like Editais) and editor per design §5.1. Draft is a deep copy; dirty = JSON differs from last saved. Fields: Título\*, Tipo\* (select + "Novo tipo"), Descrição (textarea), Quando, Onde, Para quem (optional, `.opt-tag`), Período (two dates; end before start → "A data de término vem depois do início."). Publish success → snackbar "Projeto publicado" with action "Ver no site" → `#/projetos/<id>`.
- [ ] **Step 4: Run** both sections → `failures: []`. Audit (`pair1-checks.js ?checks=audit`) on list and editor, 1280/390 × light/dark, including a 120-char unbroken title → 0 failures.
- [ ] **Step 5: Commit** `feat(prototype): v5 admin Projetos list and project editor`.

### Task 3: Inscrição tab + form builder

**Files:**
- Replace: `v5/js/pages/form-builder.js` (Task 2 stub)
- Modify: `v5/js/pages/admin-projeto-editor.js` (mount tab), `v5/checks/pair2-checks.js` (section `builder`)

**Interfaces:**
- Consumes: `questions.js` (`KINDS`, `newQuestion`, `summary`), `store.answeredCount`, `ui.js`.
- Produces: `renderInscricaoTab(container, draft, onDirty)`. Preview uses Task 5's `renderSignupFlow(container, project, { preview: true, onExit })` inside a full-screen dialog; Task 5 owns and adds the button.

- [ ] **Step 1: Write checks** (`builder`, on Oficina de costura and on Balé):
  - Switch off → note "O projeto aparece no site sem o botão de inscrição." and the form is hidden; on → Vagas, Inscrições até, Antes de começar, Depois do envio, questions.
  - Empty form → "Este formulário ainda não tem perguntas" with "Adicionar pergunta" and "Copiar de outro projeto".
  - "Adicionar pergunta" dialog shows groups Prontas (7 tiles) and Do seu jeito (7 tiles); picking "Escolha uma opção" appends an open card at the end with focus in Pergunta; options editor with "+ Adicionar opção" and the switch "Incluir 'Outro' com espaço para escrever".
  - Data de nascimento card shows "Idade aceita: de __ a __ anos"; Número card shows Mínimo / Máximo.
  - Subir / Descer / Duplicar change order and count; Remover asks confirm; on Balé removing Telefone shows "12 inscrições já responderam esta pergunta. As respostas continuam na lista de inscrições."
  - With no Telefone and no E-mail question → hint "Este formulário não pede telefone nem e-mail. Como a equipe vai avisar a família?"; adding E-mail removes it.
  - Footer line "No fim, a família confirma os dados e aceita o termo de privacidade" always visible.
  - "Copiar de outro projeto" → pick Balé → its 5 questions are appended (count grows by 5, ids new).
  - "Depois do envio" list: add/remove steps.
  - Publishing with signups on and 0 questions is blocked with the Inscrição badge.
  - Signups for removed questions remain in `getSignups('bale')` after save.
- [ ] **Step 2: Run** → failures.
- [ ] **Step 3: Implement** per design §5.2: one open card at a time; closed card = label, `summary(q)`, "Obrigatória" when required; the dialog is MudDialog full-screen at ≤ 720 px.
- [ ] **Step 4: Run** → `failures: []`; audit editor Inscrição tab + open dialog, 1280/390 × light/dark, with a 120-char option → 0 failures.
- [ ] **Step 5: Commit** `feat(prototype): v5 signup form builder`.

### Task 4: Public Projetos list + project page + Termo stub

**Files:**
- Create: `v5/js/pages/projetos.js` (list + project page), `v5/js/pages/termo.js`
- Modify: `v5/js/pages/stub.js` (drop `#/projetos`, `#/termo`), `v5/js/main.js`, `v5/checks/pair2-checks.js` (section `public`)

**Interfaces:**
- Consumes: store, `projectState`, `publicChip`, `format.formatFullDate`.
- Produces: routes `#/projetos`, `#/projetos/:id`, `#/termo`.

- [ ] **Step 1: Write checks** (`public`, run after `?reset=1`, `hoje=2026-12-05`):
  - List: 3 cards (Balé, Futsal, Informática), Oficina absent, Reforço under "Já realizados"; each card: cover img with alt, title, chip, vagas "8 de 20 vagas livres" on Balé; tipo filter chips (Todos + used types) filter cards; Informática chip "Inscrições encerradas".
  - Project page Balé: h1 title, chip, description, facts only for filled rows, vagas meter, "Antes de começar" note, gallery of the other photos, sticky "Quero me inscrever" → `#/projetos/bale/inscricao`.
  - Informática page: notice "Inscrições encerradas" replaces the button; Balé with vacancies set to 12 via `saveProject` → "Vagas preenchidas", no "Quero me inscrever"; a project with signups off shows no button and no notice.
  - Unknown id and draft id → "Projeto não encontrado" + link "Ver todos os projetos".
  - `#/termo` → h1 "Termo de privacidade", version "Versão 2026-11", placeholder notice.
- [ ] **Step 2: Run** → failures.
- [ ] **Step 3: Implement** per design §5.3 with `.tile`/`.p-hero`/`.facts`/`.meter`/`.p-sticky`.
- [ ] **Step 4: Run** → `failures: []`; audit list and Balé page, 1280/390 × light/dark, with a 120-char title → 0 failures.
- [ ] **Step 5: Commit** `feat(prototype): v5 public Projetos and project page`.

### Task 5: Signup flow, review, consent, confirmation, preview

**Files:**
- Create: `v5/js/pages/inscricao.js` (`renderSignupFlow` + route)
- Modify: `v5/js/pages/admin-projeto-editor.js` (show "Ver como a família vê"), `v5/js/main.js`, `v5/checks/pair2-checks.js` (section `signup`)

**Interfaces:**
- Consumes: `questions.validateAnswer`, store `addSignup`, `projectState`.
- Produces: `renderSignupFlow(container, project, { preview = false, onExit })`; route `#/projetos/:id/inscricao`.

- [ ] **Step 1: Write checks** (`signup`, Balé, run after `?reset=1`, `hoje=2026-12-05`):
  - Screen shows "Pergunta 1 de 5", label as h1-level title, help below; Continuar with an invalid phone shows the message on blur and blocks; optional question shows "Pular".
  - `single` with ≤ 4 short options renders `.seg`; with 5 options renders radio rows; "Outro" reveals a text field.
  - Voltar keeps answers.
  - Review lists every answer with "Alterar"; Alterar → that question → Continuar returns to review.
  - "Enviar inscrição" disabled until the consent checkbox (term `2026-11`, link "Ler o termo de privacidade" → `#/termo` in a new tab) is checked.
  - Send → confirmation with protocol `PRO-2026-0013`, the project's "Depois do envio" steps; a project with no steps shows "A equipe vai analisar sua inscrição e entrar em contato."; "Salvar comprovante" calls `window.print`; "Voltar ao início".
  - `signupCount('bale')` is 13 afterwards; the signup stores `consentVersion: '2026-11'`.
  - Closed (Informática) and full (Balé after the send above, vacancies set to 13 via `saveProject`) `/inscricao` → notice, no form.
  - Preview from the editor (unsaved draft with a new question) shows that question, a "Prévia: nada é salvo" banner, and after Enviar `getSignups()` length and `proame-v5-projects` are unchanged.
- [ ] **Step 2: Run** → failures.
- [ ] **Step 3: Implement** per design §5.3. State lives in the flow closure; focus moves to the question title on each step; protocol only from `addSignup`.
- [ ] **Step 4: Run** → `failures: []`; audit question screen, review with error, confirmation and preview dialog, 1280/390 × light/dark, with a 120-char question label → 0 failures.
- [ ] **Step 5: Commit** `feat(prototype): v5 signup flow and confirmation`.

### Task 6: Full verification, task-log, merge

- [ ] **Step 1:** Re-run all pair 1 sections and all pair 2 sections after `?reset=1` → 0 failures; console errors 0; network only `127.0.0.1:8765`.
- [ ] **Step 2:** Task-log entry "Pair 2" with Changed files, evidence per section, and the corrected Carried list (images: samples only, processing is final-code scope; telefone/e-mail: removed; `.tasks li` wrap: verified at 390).
- [ ] **Step 3:** `rtk proxy git diff --stat Proame.sln` covers every new file; commit `docs(design): v5 pair 2 task-log and verification evidence`; push; merge develop → main.
