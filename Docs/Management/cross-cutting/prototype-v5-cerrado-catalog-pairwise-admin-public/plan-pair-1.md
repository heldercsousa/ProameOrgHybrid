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
- **Checks are durable:** every Playwright check lives in `Docs/Benchmark/prototype/v5/checks/pair1-checks.js` (one exported async function per section, run through `browser_run_code_unsafe`), committed and `.sln`-registered, so the task-log evidence can be re-run.
- **`.sln` registration step (every task that creates files):** after creating files, run `grep -c "<relative path>" Proame.sln` for each one. The PostToolUse hook only covers files made with `Write`; add any missing line (e.g. the generated PDF) by hand to the solution folder that already holds the other `Docs\Benchmark\prototype` items.
- **Serve path:** `python -m http.server 8765 --bind 127.0.0.1`, run from `Docs/Benchmark/prototype`. URL: `http://127.0.0.1:8765/v5/`.
- **Commits**
  - Trailer: `Item: prototype-v5-cerrado-catalog-pairwise-admin-public`.
  - Never stage `.claude/settings.json`, `Docs/Benchmark/prototype/comparisonShots/` or `.playwright-mcp/`.

## Review Focus

1. **Bad file chosen.** A non-PDF, a 0-byte file, or a file over the cap. Expect an inline error under the field naming the problem and the limit ("O arquivo tem 12,3 MB. O limite é 10 MB."). Nothing is saved. A file exactly at the cap is accepted. *(Task 5, step 1.)*
2. **Same PDF uploaded twice** (same SHA-256). Expect a warning note naming the existing edital, which does not block saving. Editing an edital never warns about its own file. *(Task 5, step 1.)*
3. **No published editais.** Expect an empty state on Transparência ("Nenhum edital publicado ainda"), not a blank page or an empty year header. *(Task 6, step 1.)*
4. **Corrupted or missing `localStorage`** (invalid JSON, or a key deleted by hand). Expect the app to fall back to the seed with no console error. **Invalid `?hoje=`** (e.g. `2026-13-40`). Expect the real clock. *(Task 2, step 2.)*
5. **A long title** (120 characters, no spaces) at 390 px. Expect it to wrap in the admin card and the public list, with no horizontal overflow. *(Tasks 5 and 6, step 1.)*

---

### Task 1: Catalog additions the pair needs (catalog first, design §3)

The catalog has no snackbar, no file picker, no public desktop top bar or footer, and no admin list row for editais. These are added to the catalog first, then copied into v5.

**Files:**
- Modify: `Docs/Benchmark/prototype/identity/catalog.html`
  - CSS: add rules after line 387, plus mobile rules inside `@media (max-width: 720px)`.
  - Component demos: add to `#componentes` (starts line 653).
  - Screen demo: add to `#admin` (starts line 960).

**Interfaces:**
- **Produces CSS classes** (copied verbatim into v5 by Task 3):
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

**Values pinned (all from existing tokens; spacing, radius and type use the catalog's existing scale variables):**
- `.snack`: `position: fixed; inset-inline: 16px; bottom: 16px` (at ≤ 720 px `bottom` clears `.bnav` height + 8 px); `margin-inline: auto; max-width: 560px; min-height: 48px`; display flex, gap 8 px, padding 6 px 8px 6px 16px; radius = the catalog's small radius; elevation = the dialog shadow token; text body size. Its `.btn--text` uses the inverse-primary token for ink.
- `.file-pick`: column flex, gap 8 px; `input[type=file]` uses the catalog's visually-hidden pattern, and focus on it draws the focus ring on its `label.btn`. `.file-chosen`: row, `min-height: 48px`, 1 px outline-variant border, `overflow-wrap: anywhere` on the name.
- `.pub-top`: `min-height: 64px`, surface background, bottom 1 px outline-variant border, content max width = the catalog page width; `.pub-nav a` 48 px tall, padding-inline 12 px; current link gets the secondary-container fill (as `.nav-i[aria-current]`). Hidden at ≤ 720 px.
- `.pub-foot`: surface-container background, padding 32 px 16px; links 48 px tall. At ≤ 720 px bottom padding clears `.bnav`.

- [ ] **Step 1: Create the check harness** `Docs/Benchmark/prototype/v5/checks/pair1-checks.js` with its `audit(page, routes)` section. It runs, per route: `scrollWidth === clientWidth`; contrast of every visible text node against its effective background ≥ 4.5:1 (no large-text relaxation, per design §7); non-text control borders and icons ≥ 3:1; every visible `button, a, input, label.btn, [role=button]` ≥ 48 × 48 (no exemptions, per design §7, so pair 1 keeps no inline text links); Tab through the page and assert each focused element has a non-`none` outline or box-shadow. Returns `{ route, failures: string[] }`.
- [ ] **Step 2: Add the CSS and the demos above.** Each demo gets a figcaption explaining the rule, in the catalog's voice, plus its MudBlazor mapping comment.
- [ ] **Step 3: Check the catalog.** Open `http://127.0.0.1:8765/identity/catalog.html` in Playwright at 1280 and 390, light and dark, and run `audit` scoped to the new demos.
  - Expected: 0 failures, console clean.
- [ ] **Step 4: Register** `pair1-checks.js` in `.sln` (Global Constraints step).
- [ ] **Step 5: Commit.** `docs(design): catalog adds snackbar, PDF picker, public top bar + footer, admin editais rows`, with the Item trailer.

### Task 2: v5 foundation data (format, store, seed, sample PDF)

**Files:**
- Create: `Docs/Benchmark/prototype/v5/js/format.js`, `v5/js/store.js`, `v5/assets/edital-exemplo.pdf`.
- Modify: `v5/checks/pair1-checks.js` (section `data`), `Proame.sln` (Global Constraints step; the PDF is added by hand).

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

**Seed:**
- `settings.editalMaxMb = 10`.
- 7 editais, all with the real SHA-256 and size of `edital-exemplo.pdf`.
  - **2026:** "Edital de chamamento 03/2026" (published 2026-03-14) · "Prestação de contas 2025" (published 2026-02-28) · "Edital de chamamento 04/2026" (draft).
  - **2025:** 4 published titles across the year, e.g. "Seleção de oficineiros 2025", "Edital de chamamento 02/2025", "Relatório de atividades 2024", "Compra de material esportivo".

- [ ] **Step 1: Create `edital-exemplo.pdf`.** A one-page valid PDF reading "Edital de exemplo: protótipo PROAME", generated by a short Python script kept in the scratchpad (not committed). Get its size and SHA-256 with `python -c` / `certutil -hashfile … SHA256` and put both into the seed.
  - Expected: the file opens in the browser's PDF viewer.
- [ ] **Step 2: Write section `data` of `pair1-checks.js`.** Inside `page.evaluate` on `http://127.0.0.1:8765/v5/` (the server's directory listing is enough before `index.html` exists), it loads the modules with dynamic `import()` and asserts:
  - `formatBytes(327680) === "320 KB"`, `formatBytes(1468006) === "1,4 MB"`, `formatBytes(10485760) === "10 MB"`, `formatDayMonth("2026-03-14") === "14 de março"`, `formatFullDate("2026-03-14") === "14 de março de 2026"`.
  - With `?hoje=2026-12-05`, `today() === "2026-12-05"`. With `?hoje=2026-13-40`, `today()` is the real local date.
  - After `localStorage.setItem('proame-v5-editais','{bad')`, `getEditais().length === 7`, with no console error.
  - After `localStorage.removeItem('proame-v5-settings')`, `getSettings().editalMaxMb === 10`.
  - `resetToSeed()` restores the 7 seed editais and fires `onChange` once.
- [ ] **Step 3: Run it.** Expected: FAIL, because the modules don't exist yet.
- [ ] **Step 4: Implement `format.js` and `store.js`** to the interfaces above.
- [ ] **Step 5: Run it again.** Expected: PASS, console clean.
- [ ] **Step 6: Register** `format.js`, `store.js` and the PDF in `.sln`.
- [ ] **Step 7: Commit.** `docs(design): v5 foundation data: format, store, seed, sample PDF`.

### Task 3: v5 foundation UI (page, router, dialogs, snackbar)

**Files:**
- Create: `v5/index.html`, `v5/js/main.js` (handles `?reset=1`, calls `startRouter()`; each later task adds its own page import here), `v5/js/router.js`, `v5/js/ui.js`.
- Modify: `v5/checks/pair1-checks.js` (section `ui`), `Proame.sln`.

**Interfaces:**
- **Consumes:** `resetToSeed` (Task 2).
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
  - `toast(message: string, action?: { label: string, href: string }): void`. Snackbar (`.snack`) in a single `aria-live="polite"` region; 4 s without an action, 8 s with one (pauses while hovered or focused); a new toast replaces the current one. The action renders as a `.btn--text` link.
  - `icon(name: string): string`. Returns `<svg class="ico" aria-hidden="true"><use href="#i-<name>"/></svg>`.
- **`index.html`**
  - Theme bootstrap script, copied from catalog lines 11–19 (key renamed): `data-theme` from storage key `proame-v5-theme`, otherwise `prefers-color-scheme`.
  - `@font-face` rules pointing at `../assets/fonts/`.
  - The token blocks and component CSS from the catalog, plus Task 1's additions.
  - The catalog's SVG sprite (lines 436–473).
  - `<div id="app">`, a polite live region, and `<script type="module" src="js/main.js">`.
  - `main.js` handles `?reset=1`: it calls `resetToSeed()` and strips the parameter with `history.replaceState`.

- [ ] **Step 1: Write section `ui` of `pair1-checks.js`.** On `http://127.0.0.1:8765/v5/` with a test route registered through `page.evaluate`, assert:
  - After `?reset=1`, the edital list equals the seed and the URL no longer has `reset`.
  - `openDialog` sets `role="dialog"`, `aria-modal`, `aria-labelledby`; Tab cycles inside it; Esc closes it and focus returns to the opener; an action returning `false` keeps it open.
  - `toast("A")` then `toast("B", {label:"Ver", href:"#/x"})` leaves one snackbar reading "B" with a "Ver" link, inside the polite region.
  - An unknown hash lands on `#/transparencia`; after navigation `document.activeElement` is the page `h1`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement `index.html`, `main.js`, `router.js` and `ui.js`** to the interfaces above. `index.html` copies Task 1's CSS verbatim.
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Register** the four files in `.sln`.
- [ ] **Step 6: Commit.** `docs(design): v5 foundation UI: tokens, router, dialogs, snackbar`.

### Task 4: Admin shell and public shell

**Files:**
- Create: `v5/js/shell-admin.js`, `v5/js/shell-public.js`, `v5/js/pages/stub.js`.
- Modify: `v5/js/main.js` (import `stub.js`, which registers the stub routes), `v5/checks/pair1-checks.js` (section `shells`), `Proame.sln`.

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
  - A text button "Restaurar dados de exemplo". It asks for confirmation first: title "Restaurar dados de exemplo?", body "Tudo o que foi criado ou alterado no protótipo volta ao início.", action "Restaurar". Then it shows the toast "Dados de exemplo restaurados".
- **"Ver site"** → `#/transparencia` (top bar on desktop, drawer on mobile).
- **Theme toggle** icon button (`aria-label` "Usar tema escuro" / "Usar tema claro"), saved under `proame-v5-theme`.
- **At ≥ 721 px, top bar** (`MudAppBar` Dense, surface fill, bottom 1 px outline-variant border, 64 px tall) above `.main`: the current section name on the left (e.g. "Conteúdo · Editais", muted group then page), and on the right the "Ver site" text button and the theme toggle. Then the side nav keeps only the groups plus "Restaurar dados de exemplo".
- **At ≤ 720 px:** the `.m-top` bar shows the menu button (`aria-expanded`), the logo, and the theme toggle. The menu button opens the same nav as a drawer (`MudDrawer` Temporary) with a scrim, and the drawer also holds "Ver site". Esc and the scrim close it; focus returns to the button.

**Public shell:**
- `.pub-top` with the 4 destinations: `#/inicio`, `#/projetos`, `#/colaborar`, `#/transparencia`.
- `.bnav` at ≤ 720 px with the same 4 destinations; current item `aria-current="page"`.
- `.pub-foot` with links `#/acessibilidade` and `#/termo`.
- A theme toggle in `.pub-top` and `.p-bar`.
- A skip link "Pular para o conteúdo" as the first focusable element in both shells.

**Stubs:** every route the navs and the footer name, except Editais and Transparência, renders `renderStub` inside its own shell. That includes `#/acessibilidade` and `#/termo` (public).

- [ ] **Step 1: Add the `shells` section to `pair1-checks.js`.** Until Task 5 and Task 6 land, it uses the stub routes `#/admin/hoje` and `#/inicio`. It asserts:
  - At 1280, the admin route shows `.side` with 8 `.nav-i` links, the current one with `aria-current="page"`, and the top bar with "Ver site" and the theme toggle.
  - At 390, `.side` and the top bar are hidden; the menu button opens a drawer with the same 8 links plus "Ver site"; Esc closes it and focus is back on the button.
  - The public route at 390 shows `.bnav` with 4 links, the current one marked; at 1280 `.bnav` is hidden and `.pub-top` is shown.
  - `#/acessibilidade` and `#/termo` render the stub inside the public shell.
  - The theme toggle flips `data-theme`, and the choice survives a reload.
  - The first Tab press focuses the skip link.
  - "Restaurar dados de exemplo" → Restaurar puts the seed back and shows the toast.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement the two shells and the stub page.**
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Register** the three files in `.sln`.
- [ ] **Step 6: Commit.** `docs(design): v5 admin and public shells`.

### Task 5: Admin Editais page

**Files:**
- Create: `v5/js/pages/admin-editais.js` (registers `#/admin/editais`).
- Modify: `v5/js/main.js` (import it), `v5/checks/pair1-checks.js` (section `editais`), `Proame.sln`.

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
- **Actions:** Cancelar · "Salvar como rascunho" (filled) for a new edital; Cancelar · "Salvar" (filled) when editing.
- **Validation runs on save.** The first invalid field gets focus and `aria-invalid="true"`, with its error in `.err` linked by `aria-describedby`:
  - Empty title → "Escreva o título do edital."
  - No file → "Escolha um arquivo PDF."
  - Not a PDF (type not `application/pdf` and no `.pdf` ending) → "Este arquivo não é PDF. Escolha um arquivo .pdf."
  - 0 bytes → "Este arquivo está vazio. Escolha outro PDF."
  - `size > maxMb*1048576` → "O arquivo tem {formatBytes(size)}. O limite é {maxMb} MB."
- **Duplicate SHA-256:** when the chosen file's SHA-256 matches a *different* edital (the one being edited is excluded), a `.note--warn` appears: "Este PDF já foi enviado como "{título}"." Saving is still allowed.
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
  - Editar on a seed edital → the action reads "Salvar"; re-choosing the sample PDF (its own file) shows no duplicate warning; save keeps its status; toast "Edital atualizado".
  - Esc in a dialog closes it and focus is back on the button that opened it.
  - A 120-character title without spaces at 390 → `scrollWidth === clientWidth`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement `admin-editais.js`.**
- [ ] **Step 4: Run it.** Expected: PASS, console clean.
- [ ] **Step 5: Register** the file in `.sln`.
- [ ] **Step 6: Commit.** `docs(design): v5 admin Editais page`.

### Task 6: Public Transparência page

**Files:**
- Create: `v5/js/pages/transparencia.js` (registers `#/transparencia`).
- Modify: `v5/js/main.js` (import it), `v5/checks/pair1-checks.js` (section `transparencia`), `Proame.sln`.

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
- [ ] **Step 5: Register** the file in `.sln`.
- [ ] **Step 6: Commit.** `docs(design): v5 public Transparência page`.

### Task 7: §7 verification, task-log, push

**Files:**
- Create: `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/task-log.md` (register it in `.sln`).
- Modify: `v5/checks/pair1-checks.js` (extend `audit`'s route list).

- [ ] **Step 1: Extend the Task 1 `audit` section** (same strict thresholds: 4.5:1 for all text, 48 × 48 for all targets, no exemptions).
  - **Routes:** `#/admin/editais` (dialog closed and open, and the error state), `#/transparencia` (2025 open, and the empty state), a toast with its action showing, and the drawer open at 390.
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
