# Pair 1: Shell + Editais → Transparência. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The first clickable slice of prototype v5. It has the admin shell and the public shell, plus the Editais admin page. Whatever an admin uploads and publishes there shows up on the public Transparência page.

**Architecture:** One `v5/index.html` holds the inline CSS (the catalog's token block and component CSS, copied as-is) and a hash router mount. Plain ES modules sit next to it: a store over `localStorage`, a router, shared UI helpers (dialog, confirm, snackbar), the two shells, and one module per page. No build step and no dependencies.

**Tech Stack:** HTML, CSS custom properties (the catalog's `--mud-palette-*` tokens), vanilla JS ES modules, Web Crypto (`crypto.subtle.digest('SHA-256')`), `localStorage`. Playwright MCP runs the checks.

**Spec:** `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/design.md` (§3, §6 item 1, §7, §8, §9). Visual source: `Docs/Benchmark/prototype/identity/catalog.html`.

## Global Constraints

- **Tokens and copy**
  - Catalog tokens only. No hex outside the token block (copied from catalog lines 29–122). Brand green is a fill with dark ink, never text on light surfaces.
  - pt-BR UI text; English code, comments and identifiers.
  - Copy uses plain verbs and sentence case. An action keeps its name through the flow ("Publicar" → snackbar "Edital publicado").
- **Accessibility**
  - WCAG AA: text ≥ 4.5:1, non-text ≥ 3:1. Targets ≥ 48 px.
  - Visible focus on every control.
  - `prefers-reduced-motion` is respected (catalog lines 428–431).
- **Dialogs and components**
  - Dialogs use the MudDialog/MudMessageBox look (catalog `.scrim`/`.dialog`). Never `alert`/`confirm`/`prompt`.
  - Every component carries an HTML comment naming its MudBlazor mapping, e.g. `<!-- MudButton Variant.Filled -->`.
- **Files and requests**
  - No requests off the origin. Fonts and logos come from `../assets/`.
  - CSS stays inline in `v5/index.html`; no `.css` files. JS files are fine.
  - Every new file under `Docs/` is registered in `Proame.sln` in the same commit.
- **Storage**
  - Storage keys start with `proame-v5-`.
  - `?reset=1` and the admin menu item "Restaurar dados de exemplo" restore the seed.
  - `?hoje=AAAA-MM-DD` overrides today's date.
- **Editais and access**
  - Edital size cap: `settings.editalMaxMb`, seed value `10`.
  - Edital records keep name, size and SHA-256, not the bytes. Downloads serve `v5/assets/edital-exemplo.pdf`.
  - The admin area is open (no login) until pair 6.
- **Serve path:** `python -m http.server 8765 --bind 127.0.0.1`, run from `Docs/Benchmark/prototype`. URL: `http://127.0.0.1:8765/v5/`.
- **Commits**
  - Trailer: `Item: prototype-v5-cerrado-catalog-pairwise-admin-public`.
  - Never stage `.claude/settings.json`, `Docs/Benchmark/prototype/comparisonShots/` or `.playwright-mcp/`.

## Review Focus

1. **Bad file chosen.** A non-PDF, a 0-byte file, or a file over the cap. Expect an inline error under the field naming the problem and the limit ("O arquivo tem 12,3 MB. O limite é 10 MB."). Nothing is saved. A file exactly at the cap is accepted. *(Task 4, step 2.)*
2. **Same PDF uploaded twice** (same SHA-256). Expect a warning note naming the existing edital, which does not block saving. *(Task 4, step 2.)*
3. **No published editais.** Expect an empty state on Transparência ("Nenhum edital publicado ainda"), not a blank page or an empty year header. *(Task 5, step 2.)*
4. **Corrupted or missing `localStorage`** (invalid JSON, or a key deleted by hand). Expect the app to fall back to the seed with no console error. **Invalid `?hoje=`** (e.g. `2026-13-40`). Expect the real clock. *(Task 2, step 2.)*
5. **A long title** (120 characters, no spaces) at 390 px. Expect it to wrap in the admin card and the public list, with no horizontal overflow. *(Tasks 4 and 5, check step.)*

---

### Task 1: Catalog additions the pair needs (catalog first, design §3)

The catalog has no snackbar, no file picker, no public desktop top bar or footer, and no admin list row for editais. These are added to the catalog first, then copied into v5.

**Files:**
- Modify: `Docs/Benchmark/prototype/identity/catalog.html`
  - CSS: add rules after line 387, plus mobile rules inside `@media (max-width: 720px)`.
  - Component demos: add to `#componentes` (starts line 653).
  - Screen demo: add to `#admin` (starts line 960).

**Interfaces:**
- **Produces CSS classes** (copied verbatim into v5 by Task 2):
  - Snackbar: `.snack`, `.snack .btn--text`.
  - File picker: `.file-pick`, `.file-pick input[type=file]` (visually hidden but focusable through its label), `.file-chosen`.
  - Public top bar: `.pub-top`, `.pub-nav a[aria-current="page"]`.
  - Footer: `.pub-foot`.
  - Admin rows: reuse `.tbl` with chips `.chip--ok` "Publicado" and `.chip--soon` "Rascunho".

**What each addition looks like:**
- **Snackbar (`MudSnackbar`).**
  - Inverse surface, using the catalog's `--pro-surface-inverse` token if it has one. If not, add one to both token blocks and check its contrast.
  - Bottom centre, at most 560 px wide, with an optional text action.
  - `role="status"`.
- **File picker (`MudFileUpload` with an activator button).**
  - An outlined button labelled "Escolher PDF".
  - Under it, the chosen file shows as name, size and a remove icon button (`aria-label="Remover arquivo"`).
  - Help line: "Só PDF, até 10 MB."
  - An error state that reuses `.err`.
- **Public top bar at ≥ 721 px (`MudAppBar`).**
  - Logo on the left; the 4 destinations (Início, Projetos, Colaborar, Transparência) as text links with the current one marked.
  - The bottom nav shows only at ≤ 720 px.
- **Public footer.**
  - Logo, the line "PROAME · Gama, Distrito Federal", and links "Acessibilidade" and "Termo de privacidade". These lead to stub routes until pair 6.
- **Admin Editais screen demo.**
  - Inside the existing `.desk`/`.shell`, with Editais `aria-current`.
  - A `.tbl` with columns Título · Situação · Publicado em · Arquivo · actions.
  - One draft row with a tonal "Publicar" button and one published row with a text "Despublicar" button. Both rows also get a `.btn--icon` delete button (`aria-label="Excluir edital …"`).

- [ ] **Step 1: Add the CSS and the demos above.** Every value comes from existing tokens. Each demo gets a figcaption explaining the rule, in the catalog's voice.
- [ ] **Step 2: Check the catalog.** Open `http://127.0.0.1:8765/identity/catalog.html` in Playwright at 1280 and 390, light and dark. Run the §7 contrast/overflow/target script (Task 6, step 1) on the new demos only.
  - Expected: `scrollWidth === clientWidth`, every new text pair ≥ 4.5:1, every new control ≥ 48 px tall.
- [ ] **Step 3: Commit.** `docs(design): catalog adds snackbar, PDF picker, public top bar + footer, admin editais rows`, with the Item trailer.

### Task 2: v5 foundation (page, tokens, store, router, UI helpers, sample PDF)

**Files:**
- Create:
  - `Docs/Benchmark/prototype/v5/index.html`
  - `v5/js/main.js` (imports every page module, handles `?reset=1`, calls `startRouter()`)
  - `v5/js/store.js`, `v5/js/router.js`, `v5/js/ui.js`, `v5/js/format.js`
  - `v5/assets/edital-exemplo.pdf`
- Modify: `Proame.sln` (register the new files in the v5 solution folder near lines 508–511; check the hook did it).

**Interfaces:**
- **`format.js`**
  - `formatBytes(n: number): string`. pt-BR, base 1024: `327680 → "320 KB"`, `1468006 → "1,4 MB"`, `10485760 → "10 MB"`; below 1 KB `"1 KB"`.
  - `formatDayMonth(iso: string): string`. `"2026-03-14" → "14 de março"`.
  - `formatFullDate(iso: string): string`. `"2026-03-14" → "14 de março de 2026"`.
  - All three use `Intl` with `pt-BR` and `timeZone: 'UTC'`, so the date never shifts by a day.
- **`store.js`**
  - `today(): string`. ISO `AAAA-MM-DD`: the valid `?hoje=` value, otherwise the local date.
  - `getEditais(): Edital[]`, `saveEditais(list: Edital[]): void`.
  - `getSettings(): { editalMaxMb: number }`.
  - `resetToSeed(): void`.
  - `onChange(fn: () => void): void`. Fires after any save or reset.
  - `Edital = { id: string, title: string, fileName: string, size: number, sha256: string, status: 'draft' | 'published', publishedOn: string | null, createdOn: string }`.
  - Keys: `proame-v5-editais`, `proame-v5-settings`.
  - Invalid JSON or a missing key is replaced by the seed.
- **`router.js`**
  - `addRoute(hash: string, render: (outlet: HTMLElement) => void, shell: 'admin' | 'public'): void`. `hash` looks like `'#/admin/editais'`.
  - `startRouter(): void`. An unknown hash, or none, goes to `#/transparencia`. (Início replaces this default in pair 5.)
  - After each render: `document.title = "<Página> · PROAME"`, then focus moves to the page `h1` (`tabindex="-1"`).
- **`ui.js`**
  - `openDialog({ title: string, body: HTMLElement | string, actions: { label: string, variant: 'filled' | 'text' | 'danger', onClick: () => boolean | void }[] }): { close(): void }`.
    - `role="dialog"`, `aria-modal="true"`, `aria-labelledby` set.
    - Focus is trapped inside, Esc closes, and focus returns to the opener.
    - Returning `false` from an action's `onClick` keeps the dialog open (used for validation).
  - `confirmDialog({ title, body, confirmLabel, danger?: boolean }): Promise<boolean>`. Built on `openDialog`; Cancelar is always the first action.
  - `toast(message: string): void`. Snackbar in a single `aria-live="polite"` region, 4 s; a new toast replaces the current one.
  - `icon(name: string): string`. Returns `<svg class="ico" aria-hidden="true"><use href="#i-<name>"/></svg>`.
- **`index.html`**
  - Theme bootstrap script, copied from catalog lines ~12–20: `data-theme` from storage key `proame-v5-theme`, otherwise `prefers-color-scheme`.
  - `@font-face` rules pointing at `../assets/fonts/`.
  - The token blocks and component CSS from the catalog, plus Task 1's additions.
  - The catalog's SVG sprite (lines 436–473).
  - `<div id="app">`, a polite live region, and `<script type="module" src="js/main.js">`.
  - `main.js` handles `?reset=1`: it calls `resetToSeed()` and strips the parameter with `history.replaceState`.

**Seed:**
- `settings.editalMaxMb = 10`.
- 7 editais, all with the real SHA-256 and size of `edital-exemplo.pdf`.
  - **2026:** "Edital de chamamento 03/2026" (published 2026-03-14) · "Prestação de contas 2025" (published 2026-02-28) · "Edital de chamamento 04/2026" (draft).
  - **2025:** 4 published titles across the year, e.g. "Seleção de oficineiros 2025", "Edital de chamamento 02/2025", "Relatório de atividades 2024", "Compra de material esportivo".

- [ ] **Step 1: Create `edital-exemplo.pdf`.** A one-page valid PDF reading "Edital de exemplo: protótipo PROAME", generated by a short Python script kept in the scratchpad (not committed). Get its size and SHA-256 with `python -c` / `certutil -hashfile … SHA256` and put both into the seed.
  - Expected: the file opens in the browser's PDF viewer.
- [ ] **Step 2: Write the store/format checks as a Playwright evaluate script** (scratchpad `pair1-checks.js`, section `foundation`). It imports the modules on the served page and asserts:
  - `formatBytes(327680) === "320 KB"`, `formatBytes(1468006) === "1,4 MB"`, `formatDayMonth("2026-03-14") === "14 de março"`.
  - With `?hoje=2026-12-05`, `today() === "2026-12-05"`. With `?hoje=2026-13-40`, `today()` is the real local date.
  - After `localStorage.setItem('proame-v5-editais','{bad')` and a reload, `getEditais().length === 7` and the console has no errors.
  - After `?reset=1`, the edital list equals the seed and the URL no longer has `reset`.
- [ ] **Step 3: Run it.** Expected: it fails, because the modules don't exist yet.
- [ ] **Step 4: Implement `index.html`, `main.js`, `format.js`, `store.js`, `router.js` and `ui.js`** to the interfaces above.
- [ ] **Step 5: Run the checks again.** Expected: every assertion passes and the console is clean.
- [ ] **Step 6: Commit.** `docs(design): v5 foundation: tokens, store, router, dialogs, snackbar, sample PDF`.

### Task 3: Admin shell and public shell

**Files:**
- Create: `v5/js/shell-admin.js`, `v5/js/shell-public.js`, `v5/js/pages/stub.js`.

**Interfaces:**
- **Consumes:** `addRoute`, `icon`, `confirmDialog`, `toast`, `resetToSeed`.
- **Produces:**
  - `renderAdminShell(outlet: HTMLElement, current: string): HTMLElement`. Returns the `.main` element that the page renders into.
  - `renderPublicShell(outlet: HTMLElement, current: string): HTMLElement`. Returns the `<main>` element.
  - `renderStub(main: HTMLElement, title: string): void`. Draws the catalog empty state "Esta parte chega nas próximas etapas do protótipo."

**Admin shell:**
- **Side nav** (`MudNavMenu` / `MudNavGroup`), copied from catalog lines 972–984 with the same groups, labels and icons. Hrefs:
  - `#/admin/hoje`, `#/admin/inscricoes`, `#/admin/ofertas`
  - `#/admin/projetos`, `#/admin/paginas`, `#/admin/editais`
  - `#/admin/administradores`, `#/admin/configuracoes`
  - Badges are left out until the pairs that own their counts.
- **Below the groups:**
  - A text button "Ver site" → `#/transparencia`.
  - A text button "Restaurar dados de exemplo". It asks for confirmation first: title "Restaurar dados de exemplo?", body "Tudo o que foi criado ou alterado no protótipo volta ao início.", action "Restaurar". Then it shows the toast "Dados de exemplo restaurados".
  - A theme toggle icon button (`aria-label` "Usar tema escuro" / "Usar tema claro").
- **At ≤ 720 px:** the `.m-top` bar shows the menu button (`aria-expanded`), which opens the same nav as a drawer (`MudDrawer` Temporary) with a scrim. Esc and the scrim close it; focus returns to the button.

**Public shell:**
- `.pub-top` with the 4 destinations: `#/inicio`, `#/projetos`, `#/colaborar`, `#/transparencia`.
- `.bnav` at ≤ 720 px with the same 4 destinations; current item `aria-current="page"`.
- `.pub-foot` with links `#/acessibilidade` and `#/termo`.
- A theme toggle in `.pub-top` and `.p-bar`.
- A skip link "Pular para o conteúdo" as the first focusable element in both shells.

**Stubs:** every route the nav names, except Editais and Transparência, renders `renderStub` inside its own shell.

- [ ] **Step 1: Add the `shells` section to `pair1-checks.js`.** It asserts:
  - At 1280, `#/admin/editais` shows `.side` with 8 `.nav-i` links, and Editais has `aria-current="page"`.
  - At 390, `.side` is hidden; the menu button opens a drawer with the same 8 links; Esc closes it and focus is back on the button.
  - `#/transparencia` at 390 shows `.bnav` with 4 buttons, Transparência current; at 1280 `.bnav` is hidden and `.pub-top` is shown.
  - The first Tab press focuses the skip link.
  - "Restaurar dados de exemplo" → Restaurar puts the seed back and shows the toast.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement the two shells and the stub page.**
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Commit.** `docs(design): v5 admin and public shells`.

### Task 4: Admin Editais page

**Files:**
- Create: `v5/js/pages/admin-editais.js` (registers `#/admin/editais`).

**Interfaces:**
- **Consumes:** `renderAdminShell`, `getEditais`, `saveEditais`, `getSettings`, `today`, `formatBytes`, `formatFullDate`, `openDialog`, `confirmDialog`, `toast`, `icon`.
- **Produces:**
  - `sha256Hex(file: File): Promise<string>`. Exported for reuse in pair 2.
  - `validatePdf(file: File | null, maxMb: number): string | null`. Returns the pt-BR error, or `null` when the file is fine.

**Page:**
- `.main-top`: h1 "Editais", the muted line "Documentos públicos que aparecem em Transparência.", and a filled "Novo edital" button (`MudButton Variant.Filled`, icon `add`).
- **List:** a `.tbl` (`MudTable` → labelled cards at ≤ 720 px through `data-k`).
  - Sort order: drafts first, then published by `publishedOn` descending.
  - **Columns:**
    - Título
    - Situação: chip "Publicado" `.chip--ok` or "Rascunho" `.chip--soon`.
    - Publicado em: `formatFullDate` or "—".
    - Arquivo: `fileName` and `formatBytes`.
    - Actions: Publicar (tonal) or Despublicar (text), Editar (text), and a delete icon button.
- **Empty list:** the empty state "Nenhum edital ainda", with the filled "Novo edital" button.

**Novo / Editar dialog:**
- **Fields**
  - "Título do edital" (required).
  - The file picker (required for a new edital; optional when editing, and it then shows the current file).
  - Help line built from the cap: "Só PDF, até {editalMaxMb} MB."
- **Actions:** Cancelar · Salvar como rascunho (filled).
- **Validation runs on save.** The first invalid field gets focus and `aria-invalid="true"`, with its error in `.err` linked by `aria-describedby`:
  - Empty title → "Escreva o título do edital."
  - No file → "Escolha um arquivo PDF."
  - Not a PDF (type not `application/pdf` and no `.pdf` ending) → "Este arquivo não é PDF. Escolha um arquivo .pdf."
  - 0 bytes → "Este arquivo está vazio. Escolha outro PDF."
  - `size > maxMb*1048576` → "O arquivo tem {formatBytes(size)}. O limite é {maxMb} MB."
- **Duplicate SHA-256:** when the SHA-256 matches another edital, a `.note--warn` appears: "Este PDF já foi enviado como "{título}"." Saving is still allowed.
- **On save:**
  - New: create with `status: 'draft'`, `createdOn: today()`. Toast "Edital salvo como rascunho".
  - Edit: keep the status. Toast "Edital atualizado".

**Row actions:**
- **Publicar:** no confirmation, because the action can be undone. Set `status: 'published'`, `publishedOn: today()`. Toast "Edital publicado", with the text action "Ver em Transparência" → `#/transparencia`.
- **Despublicar:** confirm.
  - Title "Despublicar "{título}"?"
  - Body "Ele sai da página Transparência e volta a ser rascunho."
  - Action "Despublicar".
  - Then `status: 'draft'`, `publishedOn: null`, toast "Edital despublicado".
- **Excluir:** confirm with `danger`, using the catalog copy (lines 755–761).
  - Title "Excluir "{título}"?"
  - Body: "O PDF sai da página Transparência. Quem já baixou continua com a cópia. Não dá para desfazer." (The first sentence is shown only when the edital is published.)
  - Action "Excluir edital".
  - Toast "Edital excluído".

- [ ] **Step 1: Add the `editais` section to `pair1-checks.js`.** Files are fed through `browser_file_upload` or a `DataTransfer` built in `evaluate`. It asserts:
  - `validatePdf(null,10) === "Escolha um arquivo PDF."`
  - A 0-byte PDF → the empty-file message.
  - A `.txt` → the not-PDF message.
  - A PDF of exactly `10*1048576` bytes → `null`. A PDF of `10*1048576+1` bytes → a message containing "O limite é 10 MB".
  - `sha256Hex` on the sample PDF equals the seed hash.
  - The seed shows 7 rows, the draft first.
  - New edital "Edital teste" plus the sample PDF → the duplicate warning shows → save → 8 rows, "Rascunho" chip, toast text.
  - Saving with an empty title focuses the title field, which has `aria-invalid="true"`.
  - Publicar on "Edital teste" → "Publicado" chip, date = `formatFullDate(today())` under `?hoje=2026-12-05`.
  - Despublicar → confirm → "Rascunho". Excluir → confirm → 7 rows.
  - Esc in a dialog closes it and focus is back on the button that opened it.
  - A 120-character title without spaces at 390 → `scrollWidth === clientWidth`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement `admin-editais.js`.**
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Commit.** `docs(design): v5 admin Editais page`.

### Task 5: Public Transparência page

**Files:**
- Create: `v5/js/pages/transparencia.js` (registers `#/transparencia`).

**Interfaces:**
- **Consumes:** `renderPublicShell`, `getEditais`, `formatBytes`, `formatDayMonth`, `icon`.
- **Produces:** `groupByYear(list: Edital[]): { year: number, items: Edital[] }[]`. Only published editais; years descending; items by `publishedOn` descending.

**Page** (catalog lines 932–953):
- h1 "Transparência" and the catalog intro line.
- **Most recent year:** open, as a `.year` header ("2026" plus "N editais", or "1 edital").
- **Older years:** `.acc` disclosure buttons ("2025 (4 editais)") with `aria-expanded` and `aria-controls`, closed by default.
- **Each item:** a `.doc`:
  - Icon `doc`, the title in `strong`, and "Publicado em {formatDayMonth}".
  - An outlined link-button `<a class="btn btn--outlined" href="assets/edital-exemplo.pdf" download="{fileName}">` reading "Baixar PDF ({formatBytes(size)})", with `aria-label="Baixar PDF de {título}, {tamanho}"`.
- **No published editais:** the empty state "Nenhum edital publicado ainda" with the line "Quando o PROAME publicar um edital, ele aparece aqui."
- **Re-render:** the page re-renders when `onChange` fires or when a `storage` event arrives (another tab).

- [ ] **Step 1: Add the `transparencia` section to `pair1-checks.js`.** It asserts:
  - The seed gives 2 groups: 2026 open with 2 items, and 2025 as a closed `.acc` showing "(4 editais)".
  - The draft "Edital de chamamento 04/2026" is absent.
  - The first button reads "Baixar PDF (" + `formatBytes(seedSize)` + ")" and its `href` returns 200.
  - Opening the 2025 accordion shows 4 items and sets `aria-expanded="true"`.
  - **End to end:** publish "Edital de chamamento 04/2026" in admin, go to `#/transparencia`, and it is the first item, under `?hoje=2026-12-05`, reading "Publicado em 5 de dezembro". Unpublish it in admin and it is gone.
  - With every edital unpublished, the empty state shows and no `.year` exists.
  - A 120-character title at 390 → no overflow.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement `transparencia.js`.**
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Commit.** `docs(design): v5 public Transparência page`.

### Task 6: §7 verification, task-log, push

**Files:**
- Create: `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/task-log.md` (register it in `.sln`).

- [ ] **Step 1: Add the `audit` section to `pair1-checks.js`.**
  - **Routes:** `#/admin/editais` (dialog closed and open), `#/transparencia` (2025 open), and the drawer open at 390.
  - **Measurements on each route:**
    - `document.documentElement.scrollWidth === clientWidth`.
    - Contrast for every visible text node against its effective background: ≥ 4.5:1, or ≥ 3:1 for text ≥ 24 px / bold ≥ 18.66 px. Non-text borders and icons in controls: ≥ 3:1.
    - Every visible `button, a, input, [role=button]` measures ≥ 48 × 48. Inline text links in paragraphs are exempt (WCAG 2.5.8 exception).
    - Tab through the page: each focused element has a non-`none` outline or box-shadow.
  - **Run** at 1280/390 × light/dark.
  - **Afterwards:** `browser_console_messages` has 0 errors, and `browser_network_requests` lists only `127.0.0.1:8765` URLs.
- [ ] **Step 2: Run the whole `pair1-checks.js`** (every section, all 4 viewport/theme combinations). Expected: 0 failures. Fix any failure in the production module, never in the check, then re-run.
- [ ] **Step 3: Take screenshots** (1280/390 × light/dark for both pages) into the scratchpad and look at them against the catalog demos (lines 932–953, 968–1001).
  - Expected: same tokens, spacing and components, with nothing out of place.
- [ ] **Step 4: Write `task-log.md`.**
  - Pair 1 entry: Changed files, Verification evidence (check counts per combination, console/network results), and the decisions made while building.
  - Prototype tasks are test Level C under `testing.md`. The Playwright checks are the evidence; no AC matrix applies, because this feature has no `requirements.md`.
- [ ] **Step 5: Commit and push.**
  - Commit `docs(design): v5 pair 1 verified (Editais → Transparência)`, then `git push`.
  - Merge develop → main as usual, so GitHub Pages serves `v5/` for Helder.
