# Pair 6: login, Painel "Hoje", Configurações, Administradores → Acessibilidade, Termo. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline build by the orchestrator, as in pairs 1–5). Steps use checkbox (`- [ ]`) syntax.

**Goal:** This is the last pair, and it closes the v5 prototype:
- the admin area sits behind a sign-in screen and has "Sair";
- "Hoje" lists the team's real to-dos, derived from the data;
- Configurações makes the edital size cap editable;
- Administradores lets the team add and remove admins;
- the public Acessibilidade page and the full placeholder Termo replace the last stubs.

After this pair, no route renders a stub.

**Architecture:** Builds on pairs 1–5 (`v5/index.html` inline CSS, hash router, `localStorage` store, `ui.js`).
- **Session:** kept in `sessionStorage` (`proame-v5-session` = admin id). It stands in for the ASP.NET Core Identity cookie.
- **Router:** gains `setGate(fn)`. Before an `admin`-shell route renders, `fn(path)` may return a redirect hash, so admin routes without a session go to `#/admin/entrar?volta=<path>`.
- **Login:** renders in a new bare `auth` shell: logo, theme toggle, and a "Voltar ao site" link. It has no nav.
- **Rules:** a new pure module `admin-rules.js` holds the admin and settings validation and the "Hoje" to-do derivation. It stands in for the API services.

**Spec:**
- `design.md` §6 item 6, §8.1 (Configurações makes the edital cap editable), §8.3 (Termo is clearly marked placeholder text, version `2026-11`) and §8.5 (admin is open until login lands, which is this pair).
- Requirements chat: the admin must be autonomous, and only admins see private data (LGPD).
- Visual source: the `identity/catalog.html` Painel "Hoje" figure (to-do list with dot/dot--warn, strong + span, one action per row; "Vagas nos projetos abertos" meters).
- The catalog has no sign-in, Configurações, Administradores or Acessibilidade figure (the words appear only as footer and nav link labels), so Task 1 adds a sign-in figure first. The other three reuse existing catalog parts:
  - fields, buttons, rows and dialog;
  - pair 5's content-page column `.pg`.

## Global Constraints

- **Serving and size:** v5 is served by `python -m http.server 8765 --bind 127.0.0.1` from `Docs/Benchmark/prototype`, as in pairs 1–5. Tasks touch up to 8 files when `Proame.sln` and the shared checks file are counted. They are built inline in one session, as pairs 1–5 were, so no split is needed. The pair ends with the develop → main merge (the agreed cadence).
- **Carried over:** everything in `plan-pair-1..5.md § Global Constraints` still applies:
  - tokens, AA, 48 px targets, MudBlazor mapping comments;
  - no `alert`, `confirm` or `prompt`; no off-origin requests; inline CSS;
  - `proame-v5-` keys, `?reset=1`, `?hoje=`;
  - `.sln` registration, commit trailer, never-stage list;
  - `textContent` for all typed values; checks inject `<img src=x onerror=…>`.
- **Sign-in (prototype):**
  - Fields: e-mail and senha.
  - A listed admin e-mail plus any non-empty password signs in. The real credential check is ASP.NET Core Identity in final code, and a code comment says so.
  - Errors:
    - "Informe seu e-mail.";
    - "Informe sua senha.";
    - "E-mail ou senha incorretos." for an unknown e-mail. This generic message never says which part was wrong.
  - Success goes to `volta` when it is an `#/admin/` path, otherwise to `#/admin/hoje`.
  - A note on the screen says "Protótipo: use maria@proame.org e qualquer senha."
- **Check bypass:**
  - When the URL has `checks=<section>` and the section is not `login`, `main.js` seeds a session for the first admin before the router starts. Pairs 1–5 checks run with that session. Their only edits are in `pair1-checks.js` (Task 3: router default `#/inicio`, stub loop) and the `pair5-checks.js` footer list stays as is.
  - The `login` section starts with no session.
- **Sair:** a text button in the admin top bar and in the drawer. It is not a `.nav-i`, so pair 1's 8-link count still holds. It clears the session, toasts "Você saiu.", and goes to `#/admin/entrar`.
- **Administradores:**
  - Fields: name and e-mail. Both are required.
  - The e-mail needs a valid format and must be unique. The duplicate test compares trimmed, lower-cased e-mails, a prototype-only stand-in for a `citext` column. A code comment says so.
  - Removing an admin asks for confirmation in the `ui.js` dialog, then toasts. There is no undo.
  - The signed-in admin's own row has no Remover button and shows "Você" instead. This also guarantees that at least one admin is always left.
  - Seed: Maria Aparecida (`maria@proame.org`), João Pedro (`joao@proame.org`).
- **Configurações:**
  - "Tamanho máximo do PDF do edital (MB)" takes a whole number from 1 to 50. Error: "Use um número inteiro de 1 a 50."
  - Salvar → `saveSettings` → toast "Configurações salvas."
  - The editais upload already reads `getSettings()` at upload time, so the new cap applies at once (a check proves it).
- **"Hoje" to-dos:** at most one row per kind, in this order. Each row's action links to the place to act. The `inscricoes` and `ofertas` links carry the "novas" filter both lists already read from the hash: `#/admin/inscricoes?situacao=nova` and `#/admin/ofertas?situacao=nova`.
  - **Seed (no changes needed):** the draft edital `ed-2026-04`, and the open balé project with 20 vagas and deadline 2026-12-20. Checks use `hoje=2026-12-05` (no deadline row, 15 days away) and `hoje=2026-12-15` (deadline row "terminam em 20/12").
  1. "N inscrições novas para revisar" → Inscrições.
  2. "N ofertas de ajuda sem resposta" → Ofertas.
  3. "N editais em rascunho" (plain `dot`, as in the catalog) → Editais.
  4. One row per open project whose deadline is within 7 days of `today()`: "Inscrições de <Projeto> terminam em <d/m>" (plain `dot`) → its editor.

  Rules:
  - Counts use the singular for 1.
  - With no rows, the panel shows "Tudo em dia. Nada para fazer agora."
  - "Vagas nos projetos abertos" shows one meter per open project with vacancies: "<inscritos> de <vagas>", in a `role="meter"` labelled by the project title.
  - Header: h1 "Hoje", the date line from `today()` in pt-BR long form, and a "Novo projeto" button, as in the catalog.
- **Acessibilidade:**
  - Public content page, plain language, sections h2:
    - "Nosso compromisso" (WCAG 2.1 AA);
    - "O que o site oferece" (list: contraste, teclado, tema escuro, áreas de toque grandes, leitores de tela, textos simples);
    - "Encontrou uma barreira?" (contact `contato@proame.org`, marked as an example address).
  - Site structure, not routine content, so it is not a Páginas page. Final code may move it to Páginas if PROAME asks; this goes in the task-log.
- **Termo:**
  - Keeps `TERM_VERSION = '2026-11'` and its route `#/termo`.
  - Adds a visible notice: "Texto provisório. A versão final será escrita pela PROAME com apoio jurídico."
  - Sections h2:
    - "Quais dados pedimos";
    - "Para que usamos";
    - "Quem vê seus dados" (only the PROAME team, signed in);
    - "Por quanto tempo guardamos";
    - "Seus direitos" (LGPD: acesso, correção, exclusão, revogar consentimento);
    - "Como pedir".
- **Default route:**
  - `DEFAULT_HASH` becomes `#/inicio` now that Início exists. Pair 1's router check (`ui` section) is updated with it.
  - The admin "Ver site" link also points to `#/inicio`.
  - Pair 1's `shells` stub loop drops `#/acessibilidade`.
  - These are the only edits to earlier checks. They follow the spec change, with no weakened assertions.
- **Checks:** `v5/checks/pair6-checks.js`, sections `data6`, `login`, `hoje`, `config`, `admins`, `publico6`.

## Review Focus

1. **Gate.** No admin route renders without a session: deep links, back button, and a session cleared in another tab followed by navigation. `volta` only accepts `#/admin/` paths (no open redirect to arbitrary hashes). *(Task 3.)*
2. **Self-removal.** The signed-in admin's row has no Remover, so the admin list can never become empty. *(Task 5.)*
3. **"Hoje" follows the data.** Reviewing every new inscrição removes row 1. Publishing the draft edital removes row 3. Closing signups removes the deadline row and the meter. *(Task 4.)*
4. **Cap takes effect.** Setting the cap to 1 MB makes a 2 MB edital upload fail with the existing size error. *(Task 5.)*
5. **No stub left:** a sweep of every registered route finds no `main .empty` stub card. *(Task 6.)*

## Tasks

### Task 1: Catalog first

**Files:** modify `identity/catalog.html`:
- add an "Entrar" figure: a centred card with the logo, h1 "Entrar", the E-mail and Senha fields (one error shown), the primary "Entrar" button, and a "Voltar ao site" text link. Captions are MudTextField / MudButton / MudCard;
- add an "O que mudou" row: Configurações, Administradores and Acessibilidade reuse fields, rows, dialog and the content column.

Steps:
- [ ] Step 1: edit the catalog, then run the audit at 1280/390 × light/dark: 0 failures and no overflow.
- [ ] Step 2: commit `docs(catalog): sign-in figure for v5 pair 6`.

### Task 2: Rules, store, session

**Files:**
- create `v5/js/admin-rules.js` and `v5/checks/pair6-checks.js` (section `data6`), both registered in `Proame.sln`;
- modify `v5/js/store.js`:
  - `KEYS.admins`;
  - `getAdmins`, `saveAdmins`, `saveSettings`;
  - `getSession`, `signIn(id)`, `signOut()` (sessionStorage);
  - `resetToSeed` covers admins and clears the session only on `?reset=1` without `checks`.

**Module contents:**
- `admin-rules.js` exports:
  - `validateAdmin(draft, admins)` → `{ ok, errors }`;
  - `validateSettings(draft)`;
  - `findAdminByEmail(admins, email)`;
  - `todayTasks({ signups, offers, editais, projects, todayIso, countFn })` → `[{ kind, text, warn, href, label }]`;
  - `vacancyMeters(projects, todayIso, countFn)`;
  - `safeReturn(volta)`.

Steps:
- [ ] Step 1: write `data6`:
  - seed admins;
  - each validation rule fails and passes (empty, bad e-mail, duplicate with case and spaces);
  - settings range 0 / 1 / 50 / 51 / 2.5 / "abc";
  - `todayTasks` on the seed with `hoje=2026-12-05` gives the expected rows and order;
  - singular and plural wording;
  - the empty case;
  - the 7-day window edges (7 days in, 8 days out, past excluded);
  - meters only for open projects with vacancies;
  - `safeReturn` accepts `#/admin/x` and rejects `#/inicio`, `javascript:` and `//x`;
  - corrupt admins fall back to the seed;
  - sign in / out round trip.

  Run: fails (module missing).
- [ ] Step 2: implement until `data6` passes, plus all pairs 1–5 sections.
- [ ] Step 3: commit `feat(prototype): v5 admin rules, admins store and session`.

### Task 3: Sign-in, gate, Sair

**Files:**
- create `v5/js/pages/entrar.js` (route `#/admin/entrar`, shell `auth`);
- modify:
  - `v5/js/router.js` (`setGate`, `DEFAULT_HASH`);
  - `v5/js/main.js` (gate wiring, check bypass, import);
  - `v5/js/shell-admin.js` (Sair, "Ver site" → `#/inicio`);
  - a new `auth` shell (in `shell-admin.js`, beside the admin shell);
  - `v5/index.html` (`.auth` CSS);
  - `pair1-checks.js` (router default and stub loop, as stated);
- checks section `login`;
- `Proame.sln`.

Steps:
- [ ] Step 1: write `login`:
  - `#/admin/hoje` without a session → `#/admin/entrar?volta=%23%2Fadmin%2Fhoje`;
  - h1 "Entrar" focused;
  - empty submit → both errors, focus on the e-mail field, summary `role="alert"`;
  - unknown e-mail → the generic error;
  - valid → lands on `volta`, shell visible;
  - a bad `volta` → `#/admin/hoje`;
  - Sair → toast, `#/admin/entrar`, and Back does not show admin content;
  - `<img onerror>` in the e-mail field shows as text;
  - an unknown hash → `#/inicio`.

  Fails.
- [ ] Step 2: implement. Run all pairs 1–5 sections. Audit `#/admin/entrar` at 1280/390 × light/dark, with the errors shown.
- [ ] Step 3: commit `feat(prototype): v5 admin sign-in and session gate`.

### Task 4: Painel "Hoje"

**Files:** create `v5/js/pages/admin-hoje.js`; modify `stub.js` (drop the Hoje stub), `main.js`, `index.html` (`.today` / `.tasks` / `.mini` CSS from the catalog), checks section `hoje`, `Proame.sln`.

Steps:
- [ ] Step 1: write `hoje`:
  - the seed rows, texts, hrefs and order;
  - the date line;
  - "Novo projeto" goes to the new-project editor;
  - meters with `aria-valuenow` / `aria-valuemax` / name;
  - marking all new inscrições as reviewed (store) → row 1 gone;
  - publishing the draft edital → row 3 gone;
  - all rows cleared → the empty message;
  - an `<img onerror>` project title shows as text;
  - nav "Hoje" is `aria-current`.

  Fails.
- [ ] Step 2: implement. Audit at 1280/390 × light/dark.
- [ ] Step 3: commit `feat(prototype): v5 admin Painel Hoje`.

### Task 5: Configurações and Administradores

**Files:** create `v5/js/pages/admin-configuracoes.js` and `v5/js/pages/admin-administradores.js`; modify `stub.js` (drop both stubs), `main.js`, checks sections `config` and `admins`, `Proame.sln`. `index.html` is not touched: both pages reuse the existing field, row and dialog classes.

**Screens:**
- Configurações:
  - h1, lead "Ajustes do site que mudam pouco.";
  - one field with help "PDFs maiores que isso não são aceitos.";
  - Salvar.
- Administradores:
  - h1, lead "Quem pode entrar na área da equipe.";
  - rows: name, e-mail, "Você" or a Remover icon button labelled "Remover <nome>";
  - a "Adicionar administrador" form below the rows (name and e-mail). It notes "No sistema final, a pessoa recebe um convite por e-mail para criar a senha."

Steps:
- [ ] Step 1: write `config`:
  - shows 10;
  - each invalid value → error and nothing saved;
  - 1 → saved and toast;
  - an edital upload of 2 MB is rejected with the existing error;
  - restoring 10 lets it through.

  Write `admins`:
  - 2 seed rows;
  - "Você" on Maria and no Remover on her row;
  - add with errors, then valid → a new row and a toast;
  - a duplicate `MARIA@proame.org ` is rejected;
  - Remover João → dialog → Cancelar keeps him, Confirmar removes him and toasts;
  - `<img onerror>` in the name shows as text.

  Fails.
- [ ] Step 2: implement. Audit both at 1280/390 × light/dark, with errors shown.
- [ ] Step 3: commit `feat(prototype): v5 admin Configurações and Administradores`.

### Task 6: Acessibilidade, Termo, and closing the pair

**Files:** create `v5/js/pages/acessibilidade.js`; modify `v5/js/pages/termo.js`, delete `stub.js` (empty after the last stub goes; drop its import and its `Proame.sln` line), `main.js`, checks section `publico6`, `Proame.sln`, `task-log.md`.

Steps:
- [ ] Step 1: write `publico6`:
  - Acessibilidade has one h1 and the 3 h2s, with footer `aria-current`;
  - the Termo has the version, the notice and the 6 h2s;
  - the signup form's Termo link still opens `#/termo`;
  - a route sweep (every admin and public route, signed in) finds no stub card.

  Fails.
- [ ] Step 2: implement. Audit both pages at 1280/390 × light/dark.
- [ ] Step 3: commit `feat(prototype): v5 Acessibilidade and full Termo placeholder`.
- [ ] Step 4: full harness (pairs 1–6, every section): 0 failures and 0 console errors. Keyboard pass on Entrar, Hoje, Configurações and Administradores (visible ring, ≥ 48 px).
- [ ] Step 5: task-log "## Pair 6 … (Done)" entry with:
  - Changed files per task and the verification evidence;
  - "Carried to final code": Identity sign-in and password reset, the invite e-mail, `citext` e-mail uniqueness, roles (none in the prototype), and Acessibilidade possibly moving to Páginas.

  Then `.sln` check, commit `docs(design): v5 pair 6 task-log and verification evidence`, and merge develop → main.
