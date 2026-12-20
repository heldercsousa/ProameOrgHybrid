# Design: Prototype v5 (Cerrado catalog, pairwise admin + public)

Status: design, 2026-12-05. Source decisions: Helder in session ede8a572 (catalog approved; approach A chosen; free forms; no either-or contact rule; admin-level builder).

## 1. Intent

v5 is the prototype Helder shows to PROAME for approval. It turns the approved Identity 2.0 "Cerrado" catalog (`Docs/Benchmark/prototype/identity/catalog.html`) into clickable pages. Every page follows the catalog's tokens, components and screen demos, unless this document says otherwise.

The people who will use it:
- **Admins.** NGO staff, not tech people. They need to run the site on their own: projects, signup forms, editais, pages. Every screen has to be pragmatic: plain words, few decisions, no developer concepts.
- **Families (beneficiários) and collaborators.** Mostly on phones. Each one needs to find a project, understand it, and sign up without help.

## 2. Goals, non-goals, anti-goals

**Goals**
- Build v5 one pair at a time (an admin page plus the public page it drives). Each pair gets a plan, a fresh plan review, the build and verification before the next pair starts.
- A project editor without a step wizard: one editor, two tabs, publish state always visible.
- A free form builder. Admins create every question on a signup form. No question is locked or forced.
- Signup follows the catalog's one-question-per-screen flow, with review, consent and confirmation.

**Non-goals**
- Real backend, auth or file storage. The prototype persists to `localStorage` (`proame-v5-*`) with seed data.
- Desktop-app specifics (MAUI). v5 is a web prototype at 1280 and 390 px.
- Reusing v4 code or patterns by default. v4 is reference material only.

**Anti-goals (failure even if it "works")**
- Any v4 developer-level concept shown to admins: limit modes ("Sem limite / Hoje / Data fixa"), interval conflict rules, type optgroups, "Avançado" panels.
- An "A or B" contact rule (telefone *or* e-mail, with a "prefiro e-mail" escape).
- Publishing that needs a trip to another step or tab.
- Hard-coded content the NGO changes routinely (Constitutional: admin autonomy).

## 3. Constraints

- Catalog tokens only (`--mud-palette-*` names mapped to MudTheme). No hex values outside the token block. WCAG AA. 48 px targets. Visible focus. Reduced motion respected.
- pt-BR UI text, English code and comments.
- Dialogs follow MudDialog / MudMessageBox look only. No native `alert`/`confirm`.
- LGPD: signup answers are personal data. Consent is captured at the review step with the term version. Answers never appear on public pages. Export keeps the personal-data notice.
- Every catalog component keeps its MudBlazor mapping label in the plan, so the real build can follow.
- No external requests. Self-hosted fonts and assets from `prototype/assets/`.
- Files live in `Docs/Benchmark/prototype/v5/` on `develop`. CSS stays **inline** in HTML (no `.css` files, so the worktree hook does not apply). JS files are allowed. Every new `Docs/` file is registered in `Proame.sln`.
- **Field explanations and placeholders:** catalog `field-helper` (helper text below the field, always visible; placeholder only as a marked "Ex.: …" on free text; never on masked fields).
- **Field labels:** catalog `field-label` (sentence case; only optional fields are marked, with the lighter `(opcional)` tag; required fields carry `aria-required`, no asterisk). A note that applies to a whole group or section is `group-note`, not `field-helper`.
- **Group errors:** catalog `group-error` — when the error belongs to a whole group (Colaborar types + Outro, an Inscrição choice question), the group gets an error outline and the message sits at the end of the group, referenced by the group's `aria-describedby`; the options and the Outro input do not turn red on their own.
- **Cards, sections and emphasis (§5, 2026-12-20):** projects and moments use one card, catalog `item-card` (edge-to-edge 4:3 media, the title holds the only link and covers the card; compact on Início, detailed on lists; a card that needs two actions becomes the container variant with explicit buttons). One filled button per screen; the page Botão block renders outlined except in the Faixa. "See all" is the `see-all` text link with →, never a button. On Início each Título opens a `page-section` band; only the closing invitation band ends in a button. Every moment belongs to a project and its card opens that project.
- **Catalog first:** when v5 needs a pattern the catalog does not have, or contradicts one, the catalog is updated first (same tokens, same style), then v5 uses it.
- **Material Design 3 (Helder, 2026-12-12):** MD3 is guidance to avoid bad visuals and UX. Follow it only where it makes sense for this project. Adopt Expressive features only when the MudBlazor version in use has them built in; no custom code imitates them. Approved customisations stay, listed in the catalog section "Diferenças deliberadas do MD3".

### 3.1 Colour palette (Helder, 2026-12-13)

- No colour outside the defined palette.
- The defined palette of a colour set is what its token blocks declare (`identity/catalog.html` and `v5/index.html`; in the app, the named `MudTheme` tokens). Components and pages use tokens, never a raw colour value.
- A new colour, tone or token enters the palette only with Helder's approval, and is added to the catalog first.
- Every text and fill pair passes the contrast rules of §7.
- Photos, illustrations and the logo are images, not palette colours.

## 4. Approaches considered (project editor)

| | Approach | Trade-off | Decision |
|---|---|---|---|
| **A** | Fixed header + two tabs (Projeto · Inscrição); form edited in place as the family sees it | One document, publish always visible, one-word tabs. A first-timer needs a light hint to find the second tab. | **Chosen** (Helder, 2026-12-05) |
| B | One long page with a section index | Simplest. On a phone the form builder sits under several screens of text and photos. | Rejected |
| C | Shorter wizard (Projeto · Fotos · Inscrição) | Keeps step guidance, but still splits one document and hides the publish state. | Rejected |

v4's page 2 is removed. Its verdicts: Início/Fim lose the clock time and become optional dates. The "Vagas" title had no field, so a real Vagas field is added. "Receber inscrições" and "Publicar" are states, so they move to the header and the Inscrição tab.

## 5. Decided design

### 5.1 Project editor (admin)

```
← Projetos   Balé infantil            [Rascunho]      [Salvar]  [Publicar]
┌─────────┬───────────┐
│ Projeto │ Inscrição │
└─────────┴───────────┘
```
- **Header (always visible):** back to Projetos, the project title, a status chip, Salvar (outlined), Publicar (filled). Once published, the filled button becomes "Salvar e atualizar o site" and a menu offers "Tirar do site" (MudMessageBox confirm). On 390 px the title stays in the top bar, and Salvar + Publicar move to a sticky bottom bar (catalog `p-sticky`).
- **Status chip:** Rascunho · No site, inscrições abertas · No site, inscrições encerradas. Icon + text, as in the catalog.
- **Unsaved changes:** leaving with unsaved edits asks with a MudMessageBox ("Sair sem salvar?").
- **Tab "Projeto":**
  - Título*, Tipo de projeto* (select + "Novo tipo"), Descrição.
  - The facts a family asks, all optional: Quando (free text, e.g. "Terças e quintas, das 14h às 15h30"), Onde, Para quem, Período (start and end dates, date only).
  - Fotos: up to 6, the first is the cover, "Descreva a foto" required per photo, reorder with arrows, remove with confirm.
  - **No file-size limit on photos** (Helder, 2026-12-05). The system resizes and compresses every photo automatically, then shows a preview cropped to the aspect ratio where it appears (cover 16:9, gallery 4:3). The automatic crop centres on the image. If the result looks wrong, "Ajustar recorte" opens a crop tool: a fixed-ratio frame the admin drags and zooms (pointer, touch, and arrow keys plus +/− for keyboard), with a one-line tip ("Deixe o mais importante dentro da moldura"). The original stays stored, so the crop can be redone at any time. **Prototype scope (Helder, 2026-12-05):** automatic compress/resize/crop and the crop tool are built only in the final code, not in v5. The prototype shows photos as picked (CSS `object-fit: cover` at 16:9 / 4:3) and ships sample photos in `v5/assets/samples/` ready for upload from the file picker. Editais PDFs are different: they keep their size cap and are never converted (Constitutional).
- **Tab "Inscrição":**
  - "Receber inscrições" switch. Off shows a short line: "O projeto aparece no site sem o botão de inscrição."
  - Vagas (optional number, drives the public meter), Inscrições até (optional date; after it, signups close by themselves).
  - "Antes de começar" (optional short text shown on the project page, e.g. "Tenha em mãos o CPF do responsável").
  - "Depois do envio" (optional list of next steps, shown on the confirmation screen).
  - **The form**, edited in place (5.2).
- **New project:** opens on "Projeto". Under the fields a hint card says "Próximo: monte o formulário de inscrição" with a button that switches tabs. No forced order: both tabs are always reachable.
- **Validation:** Salvar works with only the Título filled in (draft). Publicar checks Título, Tipo, a cover photo with description, and, if signups are on, at least one question. Errors list what is missing, each with a link to the field and its tab. The tab label shows a count badge of errors.

### 5.2 Form builder (admin level)

The form appears the way the family will see it, as a list of question cards in order.

- **Start:** an empty form shows an empty state ("Este formulário ainda não tem perguntas") with "Adicionar pergunta" and "Copiar de outro projeto".
- **Question card, closed:** the question text, its kind in plain words ("Telefone", "Escolha uma opção"), and "Obrigatória" when it is required. Tapping it opens the card in place.
- **Question card, open:** these fields only.
  - Pergunta: the label the family reads.
  - Explicação: optional help text.
  - Obrigatória: a switch.
  - Options editor for choice kinds: one row per option, "+ Adicionar opção", and an "Incluir 'Outro' com espaço para escrever" switch.
  - Data only: optional "Data mínima" and "Data máxima" (two date fields; generic, no mention of age). An answer outside them is refused; without limits any date is accepted.
  > **Spec updated [2026-12-16]:** asked by Helder. The age range ("Idade aceita") is gone: the Data kind is generic. `minAge`/`maxAge` became `minDate`/`maxDate`.
  - Número only: optional "Mínimo / Máximo".
  - Actions: Subir, Descer, Duplicar, Remover (confirm).
- **"Adicionar pergunta"** opens a sheet (MudDialog, full-screen on phone) with two groups of big tiles:
  - *Prontas* (preset label, mask and check, all renameable): Nome completo · Telefone · E-mail · CPF · NIS / CadÚnico · CEP e endereço.
  - *Do seu jeito*: Resposta curta · Resposta longa · Escolha uma opção · Várias opções · Sim ou não · Número · Data.
  > **Spec updated [2026-12-10]:** asked by Helder. "Data de nascimento" became the general "Data", merged with the "Data" tile that already existed. The admin writes the question (for example "Data de nascimento da criança").
  - The new card is added at the end, already open, with focus on Pergunta.
- **Removed from v4:** interval types (date, time and date-time ranges), limit modes, the separate time and date-time types, money, every "Avançado" panel, and the locked fields.
- **No locked or forced questions.** Every question can be renamed, made optional or removed. This includes Nome and Telefone.
- **No either-or rules.** Each question stands alone. A family who has no phone leaves an optional Telefone empty. If the admin made it required, it is required.
- **Gentle hints, never blocks** (shown above the form, dismissible):
  - The form has neither Telefone nor E-mail: "Este formulário não pede telefone nem e-mail. Como a equipe vai avisar a família?"
  - A question is removed after people have answered it: the confirm says "12 inscrições já responderam esta pergunta. As respostas continuam na lista de inscrições."
- **Consent is not a question.** The LGPD consent is always shown at the review step by the system (Constitutional). The builder shows it as a fixed, non-editable footer line ("No fim, a família confirma os dados e aceita o termo de privacidade"), so admins know it is there and don't add their own.
- **Copiar de outro projeto:** pick a project, see its questions, then confirm. The copied questions are appended (never replace).
- **Preview:** not needed, because the builder already looks like the form. A "Ver como a família vê" button opens the real signup flow in preview mode (no data saved).

### 5.3 Public project pages

Follow the catalog's phone demos.
- **O que temos:** project cards with cover, title, status chip and vagas line. Filter by tipo (MudChipSet). Projects with signups closed stay visible; projects past their Período move to "Já realizados".
- **Project page:** cover, chip, title, description, a facts list (Quando · Onde · Para quem · Inscrições até, each row only when filled), the vagas meter (only when Vagas is set), the "Antes de começar" note, a photo gallery, and a sticky "Quero me inscrever" (only when signups are open).
- **Signup:** one question per screen, as in the catalog: progress "Pergunta 3 de 7", the question as the title, the explanation, the error shown when leaving the field. Voltar / Continuar.
  - Optional questions show "Pular" (text button).
  - Choice questions with four or fewer short options use the catalog's short single choice. Longer lists use radio rows.
- **Review and consent:** every answer has an "Alterar" link that returns to it and then back to the review. The consent checkbox carries the term version, with "Ler o termo de privacidade". "Enviar inscrição" is disabled until consent is given.
- **Confirmation:** the protocol number, then the admin's "Depois do envio" steps. When there are none, a generic line: "A equipe vai analisar sua inscrição e entrar em contato." No step names a specific contact channel unless the admin wrote it. Then "Salvar comprovante" and "Voltar ao início".
- **Closed or full:** the project page swaps the sticky button for a notice ("Inscrições encerradas" / "Vagas preenchidas"). The signup URL shows the same notice.

### 5.4 Catalog changes (applied before v5 uses them)

1. **Signup question demo:** remove "Não tenho telefone, prefiro e-mail". Show the optional-question "Pular" instead.
2. **Confirmation demo:** step 2 becomes admin-authored text that doesn't assume a phone.
3. **Add an admin "Editor de projeto" case:** the header with the chip and Salvar/Publicar, the two tabs, a few question cards (one open), and the "Adicionar pergunta" sheet with *Prontas* / *Do seu jeito* tiles, at 1280 and 390 px. Include the MudBlazor mapping (`MudTabs`, `MudSwitch`, `MudDialog FullScreen` on phone, `MudPaper` cards, `MudIconButton`).
4. Note the change in the catalog's "O que mudou e por quê" section.

## 6. Pair order

The pairs are planned, reviewed, built and verified one at a time.

1. **Shell + Editais → Transparência.** Admin shell (grouped nav, top bar, mobile menu), public shell (top bar, bottom nav, footer), shared JS (store, router, dialogs, toasts). Editais: upload a PDF (with a size cap from Configurações; the prototype records name and size), publish, then a year-grouped public list.
2. **Projetos (list + editor + form builder) → O que temos + project page + signup + confirmation.** Starts with the catalog changes in 5.4.
3. **Inscrições (admin only):** review list (table at 1280, labelled cards at 390), detail, status, export with the personal-data notice. Uses pair 2's data.
4. **Ofertas → Colaborar.**
5. **Páginas (blocks) → Início, Quem somos, O que realizamos.**
6. **Admin-only:** login, Painel "Hoje", Configurações, Administradores. **Public-only:** Acessibilidade, Termo de privacidade.

After pair 6: additive colour sets with a review selector, in `design-theme-sets.md` (Helder, 2026-12-10).

## 7. Verification (every pair)

Each page is designed and reviewed at 390 px before wider layouts. A phone screen shows at most one fixed bottom bar: destinations on browsing pages, page actions on task pages.

**One bottom bar** (Helder approved, 2026-12-10). It shows below 840 px, the MD3 compact (under 600 px) and medium (600–839 px) windows (Helder, 2026-12-12; was 720 px).

| Screen on a phone | Bottom bar |
|---|---|
| Browsing: Início, project list, Transparência, Quem somos and the other content pages | The four destinations |
| Signup, and a project open for signup | Only the page's actions; the back link is at the top |
| Admin editors (project, page, Página Colaborar) | Only the save and publish actions; the menu stays at the top |
| Colaborar | The destinations; the send button sits at the end of the form |
| 840 px and wider | No bottom bar |

- A closed or full project is a browsing page: it keeps the destinations.
- Delete buttons and per-row buttons stay in the page content. A page without a main action has no action bar.
- Admin lists show labelled cards below 840 px, so row actions never sit off screen on a tablet.

Playwright also checks 360 and 768 for these rules.


Playwright at 1280 and 390, light and dark:
- no horizontal overflow;
- text ≥ 4.5:1 and non-text ≥ 3:1 (computed);
- targets ≥ 48 px;
- keyboard Tab order with visible focus;
- no console errors;
- no off-origin requests;
- the pair's flow done end to end (admin change shows up on the public page);
- `checks/catalog-checks.js` (`?checks=catalog`): every `data-pattern` on a screen exists in the catalog. Inputs, buttons and dialogs without one are reported, and fail once the UI patterns round has named them.

A fresh review checks the plan against project rules before building.

## 8. Calls made after the builder check (Claude, 2026-12-05; Helder may override)

1. **Edital size cap:** the seed settings store holds a default cap of 10 MB from pair 1. Configurações (pair 6) makes it editable. The pair order does not change.
2. **"Today":** the real clock by default. `?hoje=AAAA-MM-DD` overrides it, so Playwright checks repeat the same way.
3. **Privacy term:** the term version is `2026-11` (as in the catalog), with clearly marked placeholder text until PROAME supplies the real term. The Termo page is a stub from pair 2 and is completed in pair 6.
4. **Files:** project photos really display, with no size limit. *Superseded for the prototype (Helder, 2026-12-05): no downscale or crop data in v5. Photos are stored as data URLs as picked, and sample photos live in `v5/assets/samples/` (see 5.1).* Edital PDFs store name, size and a SHA-256 computed in the browser (Web Crypto), not the bytes. The download link in the prototype serves a sample PDF from `assets/`.
5. **Admin access before pair 6:** the admin area is open (no gate) until login is built in pair 6.
6. **Reset:** "Restaurar dados de exemplo" in the admin menu, plus `?reset=1`, puts the seed data back.

7. **Pair 6 screen rules (Claude, 2026-12-08; Helder may override):** the spec named only the screens, so the rules live in `plan-pair-6.md § Global Constraints`, which is authoritative for this pair. In short: a prototype sign-in (a listed admin e-mail plus any password, one generic error) and a session gate on every admin route, with `volta` limited to `#/admin/` paths. Administradores: name plus a unique, valid e-mail; no self-removal; removal is confirmed in a dialog. Configurações: the edital cap is a whole number of MB from 1 to 50. The "Hoje" panel lists new inscrições, unanswered ofertas, draft editais and deadlines within 7 days, plus vacancy meters. Acessibilidade has three sections. The Termo gets six sections of marked placeholder text, version `2026-11`.

## 9. Left to the builder

- File split inside `v5/` (one `index.html` with inline CSS and hash routes, plus JS modules, is the expected shape).
- Seed content (pt-BR, realistic Gama projects).
- How to serve v5 locally for Playwright (a local server was denied before; GitHub Pages works but the CDN can lag). The plan must pick a working path before the first build.
- Exact copy, within the catalog's voice (plain verbs, sentence case, action names kept through the flow).
