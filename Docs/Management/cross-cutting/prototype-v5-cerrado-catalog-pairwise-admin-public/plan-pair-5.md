# Pair 5: Páginas (blocks) → Início, Quem somos, O que realizamos. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline build by the orchestrator, as in pairs 1–4). Steps use checkbox (`- [ ]`) syntax.

**Goal:** The team edits the three institutional pages from admin Páginas, using blocks and no code: Faixa de destaque, Título, Texto, Imagem, Botão, Lista de itens and Projetos com inscrições abertas. Blocks can be added, edited, moved up or down (buttons, no drag) and removed. The public pages Início (`#/inicio`), Quem somos (`#/quem-somos`) and O que realizamos (`#/o-que-realizamos`) render only those blocks. Nothing on the three pages is hard-coded except the shell.

**Architecture:** Builds on pairs 1–4 (`v5/index.html` inline CSS, hash router, `localStorage` store, `ui.js`). A new pure module `pages.js` holds the rules: block types, new block, validation, move, paragraph split, link targets and open projects. It stands in for the API page service. Blocks are stored as JSON per page, matching the catalog caption "blocos salvos como JSON na API". One public renderer `pages/pagina.js` serves all three routes, and one admin editor `admin-pagina.js` serves all three pages.

**Spec:** `design.md` §6 item 5, §7, §2 anti-goal (no hard-coded routine content). Requirements chat: Home, Quem somos, O que realizamos (serviços). The admin must be autonomous and edit pages. Visual source: `identity/catalog.html` Início phone (hero band, featured project, other projects, mission card) and the admin "Páginas em blocos" figure (block cards, kind label, up/down/delete icon buttons, "Adicionar bloco" row).

## Global Constraints

- Everything in `plan-pair-1..4.md § Global Constraints` still applies:
  - tokens, AA, 48 px targets, MudBlazor mapping comments;
  - no `alert`, `confirm` or `prompt`; no off-origin requests; inline CSS;
  - `proame-v5-` keys, `?reset=1`, `?hoje=`;
  - `.sln` registration, commit trailer, never-stage list (now also `v5/bash.exe.stackdump`).
- **Catalog first** (design §3). The catalog figure shows only four block types and uses the `i-more` icon for "Descer". Task 1 adds the three new types and uses `i-down` before any v5 page uses them.
- **Fixed page set.** The three pages and their routes are site structure: no create or delete page in the prototype, and the same holds in final code for this scope. Everything inside a page is data. The public footer gains "Quem somos" and "O que realizamos" links. Navigation labels stay in the shell.
- **One h1 per page.** Quem somos and O que realizamos render the editable "Título da página" as a visible `h1`. Início renders it as a visually hidden `h1` (`.vh`), and its Faixa title is the visual headline (`p.hero-h`, as in the catalog). Block "Título" renders as `h2`, and Lista item titles render as `h3`.
- **Admin is free.** No block or field is locked, and any block can be removed or moved. Save checks only stop an empty public page:
  - the page title must not be empty;
  - a Título, Texto or Faixa needs its text;
  - an Imagem needs a file and a description (alt);
  - a Botão needs a label;
  - a Lista needs at least one item, and each item needs a title.

  Each error appears next to its field, focus moves to the first error, and an error summary uses `role="alert"`.
- **Images:**
  - the file is read as a data URL with no compress, resize or crop (Helder);
  - sample files come from `v5/assets/samples/`;
  - seed blocks point to those files by relative path.
- **Botão targets** are a select of the site's internal routes: Início, Projetos, Colaborar, Transparência, Quem somos, O que realizamos. Free URLs are not allowed in the prototype (final code: same list plus an optional external link, decided later).
- **Escaping:**
  - every typed value goes through `textContent` / `el()`;
  - Texto splits on blank lines into `<p>` elements, never `innerHTML`;
  - checks inject `<img src=x onerror=…>` and assert no `img` is created.
- **Projetos com inscrições abertas** uses `projectState(...) === 'open'` with `signupCount`, newest deadline first, and at most 3 projects:
  - the first is featured (cover, chip, h3, when, meter);
  - the rest appear as `.rows` links;
  - with none open it shows "Nenhuma inscrição aberta agora." and a link to `#/projetos`.
- **Unsaved edits:** leaving is not guarded (final code: `NavigationLock`), noted in a code comment as in pair 4. Removing a block gives a Desfazer toast (draft only).
- **Seed compatibility:** pairs 1–4 checks keep passing unchanged.
- **Checks:** `v5/checks/pair5-checks.js`, sections `data5`, `paginas`, `pagina-editor`, `publico`. The audit keeps using `pair1-checks.js`.

## Review Focus

1. **Move and focus.** "Subir bloco N: Tipo" / "Descer bloco N: Tipo" swap neighbours. Focus follows the moved block's same button, or its other button at the edges. The first block has no Subir, and the last has no Descer. *(Tasks 2, 4.)*
2. **Validation coverage.** Each rule in Global Constraints has a `data5` case, and an `<img onerror>` text saves as text. *(Tasks 2, 4.)*
3. **Admin edit shows up publicly.** Editing a Texto, reordering, removing a block or changing a Botão target changes the public page after Salvar, and never before it. *(Tasks 4, 5.)*
4. **Projects block** follows project data: closing signups in admin removes the project from Início. *(Task 5.)*
5. **Headings:** one h1 per public page and no skipped levels (h1 → h2 → h3). *(Task 5.)*

## Tasks

### Task 1: Catalog first

**Files:** modify `identity/catalog.html` (Páginas figure: add-block row gains Faixa de destaque, Lista de itens and Projetos abertos; the "Descer" icon becomes `i-down`; the caption lists the seven types; the "O que mudou" Páginas row says "Blocos: faixa, título, texto, imagem, botão, lista, projetos abertos").

- [ ] Step 1: edit, then run the audit (`pair1-checks.js`, `scope=main`) on the catalog at 1280/390 × light/dark: 0 failures and no overflow.
- [ ] Step 2: commit `docs(catalog): Páginas block types for v5 pair 5`.

### Task 2: Pages rules, seed and store

**Files:** create `v5/js/pages.js`, `v5/js/seed-pages.js`, `v5/checks/pair5-checks.js` (section `data5`). Modify `v5/js/store.js` (`KEYS.pages = 'proame-v5-pages'`, `getPages()`, `getPage(id)`, `savePage(page)`, `resetToSeed` adds pages; a load check validates the shape), `Proame.sln`.

- `pages.js` exports:
  - `PAGE_IDS` (`inicio`, `quem-somos`, `o-que-realizamos`);
  - `BLOCK_TYPES`: `{ id, label, icon }` for `faixa` (Faixa de destaque, image), `titulo` (text), `texto` (text), `imagem` (image), `botao` (add), `lista` (apps), `projetos` (apps);
  - `newBlock(type, blocks)`, which gives an id `b-N` unique within the page;
  - `validatePage(page)`, which returns `{ ok, errors }` with keys `title` and `<blockId>.<field>` (item fields `<blockId>.items.<i>.title`);
  - `moveBlock(blocks, i, delta)`, which returns a new array, with no-op at the edges;
  - `paragraphs(text)`;
  - `LINK_TARGETS` (`[hash, label]`);
  - `openProjects(projects, todayIso, countFn, max = 3)`.
- Block fields:
  - `faixa {title, text, buttonLabel, buttonLink}`;
  - `titulo {text}`;
  - `texto {text}`;
  - `imagem {src, alt, caption}`;
  - `botao {label, link}`;
  - `lista {items: [{title, text}]}`;
  - `projetos {}`.
- Seed (pt-BR, plain language, nothing from v4):
  - **Início:**
    - Faixa "Tem vaga para você." / "Projetos gratuitos de esporte, arte e formação em Gama. A inscrição é feita pelo celular." / "Ver projetos" → `#/projetos`;
    - Projetos abertos;
    - Título "Quem somos";
    - Texto "Uma organização social de Gama (DF). Oferecemos cursos, esporte e apoio às famílias da comunidade.";
    - Botão "Conheça o PROAME" → `#/quem-somos`.
  - **Quem somos:**
    - title "Quem somos";
    - Texto (two paragraphs on history and mission);
    - Imagem `assets/samples/futsal-1.jpg` "Crianças jogando futsal na quadra da sede";
    - Título "Como trabalhamos";
    - Texto;
    - Botão "Como posso colaborar" → `#/colaborar`.
  - **O que realizamos:**
    - title "O que realizamos";
    - Texto intro;
    - Lista with 4 items (Esporte, Arte e cultura, Cursos e formação, Apoio às famílias);
    - Imagem `assets/samples/costura-1.jpg`;
    - Botão "Ver projetos" → `#/projetos`.
- [ ] Step 1: write `data5`:
  - seed shape: 3 pages, ids unique per page;
  - each validation rule fails and passes;
  - an empty optional caption is ok;
  - move up, down and at the edges, without mutating the input;
  - `paragraphs` on `"a\n\n\nb\n"` gives `['a','b']` and keeps a single `\n` inside a paragraph;
  - `newBlock` id after deleting the highest is not reused while the page exists (max+1);
  - `openProjects` order and max, closed and full projects excluded;
  - a corrupted `proame-v5-pages` falls back to the seed.

  Run: fails (module missing).
- [ ] Step 2: implement until `data5` passes, plus the pairs 1–4 sections.
- [ ] Step 3: commit `feat(prototype): v5 pages rules and store`.

### Task 3: Admin Páginas list

**Files:** create `v5/js/pages/admin-paginas.js` (route `#/admin/paginas`). Modify `v5/js/pages/stub.js` (drop the Páginas stub), `v5/js/main.js`, checks (`paginas`), `Proame.sln`.

- h1 "Páginas" and lead "As páginas fixas do site. Cada uma é montada com blocos."
- Three rows (`.rows` / `.row-link` style, MudList), each with the page title, "N blocos" and its route label. Each row has "Editar" (`#/admin/paginas/<id>`) and "Ver no site".
- [ ] Step 1: write `paginas`:
  - 3 rows in `PAGE_IDS` order;
  - Editar and Ver hrefs;
  - block counts follow the store;
  - nav "Páginas" is `aria-current`;
  - an `<img onerror>` title renders as text.

  Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark.
- [ ] Step 3: commit `feat(prototype): v5 admin Páginas list`.

### Task 4: Admin page editor (blocks)

**Files:** create `v5/js/pages/admin-pagina.js` (route `#/admin/paginas/:id`; unknown id → "Página não encontrada" with a back link). Modify `v5/js/main.js` (import after `admin-paginas.js`), `v5/index.html` (CSS ported from the catalog: `.blocks`, `.block`, `.block-kind`, `.block-acts`, `.add-block`, plus `.block-img` preview and `.list-item` sub-card; ≤ 720 px rules from the catalog), checks (`pagina-editor`), `Proame.sln`.

- Back link "Páginas", h1 = page title, lead "Monte a página com blocos. As mudanças aparecem no site depois de salvar."
- Field "Título da página", with help on Início: "No Início, o título não aparece na tela; leitores de tela o anunciam."
- `ol.blocks`: one `li.block` per block, with the kind label (icon + type label) and the block's fields:
  - Faixa: Título, Texto, Texto do botão (optional), Destino do botão (select);
  - Título: Texto do título;
  - Texto: textarea with help "Deixe uma linha em branco para começar outro parágrafo.";
  - Imagem: file input (`accept="image/*"`, activator button "Escolher imagem", preview `img`), "Descrição da imagem para quem não enxerga", Legenda (opcional);
  - Botão: Texto do botão, Destino (select);
  - Lista: item sub-cards with Título and Texto, plus "Adicionar item" and "Remover item N";
  - Projetos: info note "Mostra sozinho até 3 projetos com inscrições abertas. Muda quando os projetos mudam."
- Actions per block: Subir / Descer / Remover (icon buttons with `aria-label` "Subir bloco N: Tipo" etc.). Remover drops the block from the draft with a Desfazer toast.
- `.add-block` row: "Adicionar bloco:" and one tonal button per type. A new block is appended and its first field is focused (Projetos has no fields: focus its Remover).
- Sticky bar: "Ver no site" (link) and "Salvar". Salvar runs `validatePage`, writes errors and the summary, and toasts "Página salva" with "Ver no site".
- Same external-change redraw rule as pair 4: redraw only when not dirty.
- [ ] Step 1: write `pagina-editor`:
  - loads the seed (Início has 5 blocks, kinds in order);
  - Subir/Descer change order and keep focus; no Subir on the first block, no Descer on the last;
  - Remover + Desfazer;
  - adding each of the 7 types appends it and focuses as stated;
  - an empty Texto → error, nothing saved;
  - Imagem without a file → error; with a `setInputFiles`-style DataTransfer file → preview, and saved with an alt;
  - a Lista with an empty item title → error;
  - a Botão target select lists the 6 targets;
  - the `<img onerror>` label is saved as text and no `img` is injected;
  - save → toast;
  - external change redraws when not dirty;
  - unknown id → not found.

  Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark with errors shown and a 120-character unbroken Texto.
- [ ] Step 3: commit `feat(prototype): v5 admin page editor (blocks)`.

### Task 5: Public Início, Quem somos, O que realizamos

**Files:** create `v5/js/pages/pagina.js` (routes `#/inicio`, `#/quem-somos`, `#/o-que-realizamos`). Modify:
- `v5/js/pages/stub.js` (drop the Início stub);
- `v5/js/shell-public.js` (footer links "Quem somos" and "O que realizamos"; footer `aria-current`);
- `v5/js/main.js`;
- `v5/index.html` (CSS: `.p-hero` desktop sizing, `.pg` page column, `.pg-img` figure + caption, `.svc` list grid of 1 → 2 columns ≥ 721 px, `.feat` reused, `.btn` block row);
- checks (`publico`);
- `Proame.sln`.

- Renderer per block type, each with its MudBlazor mapping comment:
  - `faixa` → MudPaper band with `Color.Tertiary` (the catalog's `.p-hero`) and MudButton Filled;
  - `titulo` → MudText h2;
  - `texto` → MudText body paragraphs;
  - `imagem` → MudImage with a figure/figcaption when a caption exists;
  - `botao` → MudButton Filled Href;
  - `lista` → MudGrid of MudCard Outlined (h3 + text);
  - `projetos` → featured MudCard plus a MudList of links, with the empty text.
- An empty page (all blocks removed) shows the h1 and the empty state "Esta página ainda não tem conteúdo."
- [ ] Step 1: write `publico`:
  - Início: hero text from the store, vh h1, projects block shows only open projects (seed: count and titles), closing one in admin (`saveProject`) removes it;
  - Quem somos / O que realizamos: h1 visible, block order equals store order, image alt set, list items as h3, no skipped heading levels on all three;
  - an admin edit + save in the store shows up; Texto with blank lines gives 2 `<p>`;
  - an `<img onerror>` text renders as text, with no injected `img`;
  - an empty page → empty state;
  - footer links exist with the right `aria-current`.

  Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark on the three pages.
- [ ] Step 3: commit `feat(prototype): v5 public Início, Quem somos, O que realizamos`.

### Task 6: Close the pair

- [ ] Full re-run of the pairs 1–5 sections (0 failures, no console errors, no off-origin requests). Keyboard pass on the Páginas list, the editor (including move focus) and the three public pages (visible focus, logical order).
- [ ] Task-log entry with Changed files and evidence. `.sln` check for every new `Docs/` file.
- [ ] Commit `docs(design): v5 pair 5 task-log and verification evidence`, push, then merge develop → main.
- [ ] Carried to final code:
  - draft/published state per page (prototype: Salvar publishes);
  - external links in Botão;
  - drag reorder as an extra to the buttons (MudDropZone);
  - (no image size limit: design §8.4, Helder 2026-12-05).

## Review findings applied (plan-reviewer, 2026-12-08)

These override any earlier line in this plan that says otherwise.

1. **Heading levels:** the page h1 comes first (visually hidden on Início). Lista item titles and Projetos card titles are **h2 when no Título block comes before them on the page, h3 when one does**. A Título is always h2. `publico` asserts no skipped levels on each of the three seed pages.
2. **Descer icon:** new chevron-down symbol `i-dn` in both sprites (`v5/index.html`, `identity/catalog.html`). `i-down` stays the download glyph. The catalog's Descer buttons now use `i-dn`.
3. **Block ids:** each page stores `nextSeq` (seed: 6 / 6 / 5). `newBlock(type, page)` issues `b-<max(nextSeq, highest id + 1)>` and advances `nextSeq`, so a removed block brought back by Desfazer never collides. Tested in `data5`.
4. **Nothing public before Salvar:** `pagina-editor` edits a Texto block without saving and checks that the store and the public page are unchanged. After Salvar, both match.
5. **Catalog first:** before Task 5, the public patterns go into `identity/catalog.html` (Task 5 step 0): `.pg-img` figure and caption, `.svc` list grid, and the Início hero with the Projetos block.
6. **Focus targets:**
   - Remover block → the next block's Remover button (or the previous one; with no block left, the first "Adicionar bloco" button).
   - Adicionar item → the new item's title field.
   - Remover item N → the next item's title (or the previous one; with no item left, "Adicionar item").
   - Salvar with errors → error summary (`role="alert"`, "Falta corrigir N itens."), then focus on the first invalid field.
   - These are asserted in `pagina-editor`.
7. **Validation keys:** `title`; `<id>.title` (Faixa requires only its title, its text is optional); `<id>.text` (Título, Texto); `<id>.src` and `<id>.alt` (Imagem); `<id>.label` (Botão); `<id>.items` (empty Lista) and `<id>.items.<i>.title`.
8. **`openProjects` order:** soonest deadline first (ascending). No deadline comes last; ties sort by title. At most 3 are shown.
9. **More editor cases:** Lista Adicionar/Remover item, Botão without a label, and Faixa without a title are added to `pagina-editor`.
10. **Labels and icons** (one each, all distinct):
    - Faixa de destaque `home`
    - Título `text`
    - Texto `doc`
    - Imagem `image`
    - Botão `chev`
    - Lista de itens `check-c`
    - Projetos abertos `apps`
11. **Botão defaults:** a new Botão points to `#/projetos`. A Faixa shows its button only when `buttonLabel` is filled in; `buttonLink` defaults to `#/projetos`.
12. **Image size:** no limit (design §8.4). The carried item has been changed to say so.
13. **Module name:** the rules module is `v5/js/page-rules.js` (not `pages.js`, which sat beside the `pages/` folder). It imports `projectState` from `projects.js`.
14. **Ver no site:** `PAGE_ROUTES` maps the pages to `#/inicio`, `#/quem-somos` and `#/o-que-realizamos`. It is used by the list and by the editor's sticky bar.
15. **Catalog audit:** the `pair1-checks.js` audit (`scope=main`) also ran on `catalog.html` in Task 1 (overflow, 48 px targets, contrast). It found no issues, so it is kept as the catalog check.
