# PROAME prototype v3 - design spec (v3.1, rebuild for full parity)

Source of truth: `Docs/Management/cross-cutting/visual-identity-manual-brand-guidelines/manual.md` **v1.1** (accent Option B and heading font Source Serif 4 decided by Helder 2026-12-02, §13; A, C and Fraunces stay as preview switches only). Plan: `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/plan.md`. Build tasks: `BUILD-TASKS.md` (same folder as this file).

Tools used for this spec, in order: `ux/information-architecture` + `ux/interaction-design` (sections IA, Flows, Parity), `design:design-system` (Tokens), `frontend-design` (Layout direction), `design:ux-copy` (Copy). The identity is fixed by the manual; `frontend-design` only shapes layout and hierarchy.

Status of this file: v3.1 built (tasks 5a1-5e landed); QA 2026-12-01, see `Docs/Management/cross-cutting/prototype-v3-redesign-parity-tool-guided/task-log.md`. "Present / partial / missing" in section 4 refers to v3.0, the state before the rebuild.

## Contents

1. Direction and decisions kept
2. IA (sitemap, navigation per breakpoint, footer)
3. Flows
4. Parity matrix
5. Tokens
6. Layout direction
7. Copy (pt-BR)
8. Not in v3 and open items
9. Review log

## 1. Direction and decisions kept

Warm, plain and direct. Source Sans 3 does everything functional. Headings use a serif; **the heading font is Source Serif 4** (decided 2026-12-02, D2; Fraunces stays as a preview switch, section 5.6). The one memorable moment stays the Home hero: a large serif headline against a calm mission card, two CTAs side by side. Everything else is quiet so the green primary and the lime fills read as deliberate.

Kept from v3.0 (still valid under manual v1.1):

- Reversed (white) logo on the green header. The full-colour logo never sits on a brand fill (manual 2.3).
- One accent group per screen; the accent is never the primary action. Project chips are neutral; only the selected filter chip uses the accent.
- Lime only as a fill with dark ink (`Novo` badge, `Nova` status). Never text, never outlined.
- Nav current item is a surface pill with ink text, not a darkened green.
- Links use `primary` (text-safe), never the accent.
- Table reflow under 600 px (no horizontal scroll). Phone, CadÚnico and date move into the detail dialog.
- CadÚnico masked in the list (`***.***.789`); the CSV carries the full value (CLAUDE.md LGPD; the prototype stands in for the private API).
- Validation on submit only; errors use icon + words + `aria-invalid`, plus a summary that takes focus.
- Photo slots are neutral placeholder blocks with the caption as alt text (no real photos in the repo).
- Cards are flat: 1 px `lines` border, no shadow. Shadows only on menus and dialogs. One radius per role.
- No tracked all-caps eyebrows, no middle-dot meta lines, no arrows on links, no monospace, no gradient washes.

Changed by manual v1.1 (details in section 5): the header becomes `primary` `#166E00` with white ink (was brand `#3E9528` with black ink); lime is re-measured to `#9ABC26`; semantic colours have their own hues (success teal, info azure, error `#CC2925` with a separate fill).

## 2. IA

### 2.1 Architecture decision for the prototype (assumption A1, not blocking)

v3.0 is three HTML files. Parity needs 21 routes, and the v2 logic being reused (`v2/pages-public.js`, `v2/pages-admin.js`, `v2/app.js`) is a hash-routed SPA. v3.1 therefore uses **one shell (`index.html`) with a hash router**, as v1 and v2 do. `projeto.html?id=X` and `admin.html` stay as two-line redirect stubs to `index.html#/projeto/X` and `index.html#/admin`, so links already shared with the stakeholder keep working. Route paths mirror the future production URLs (public static SSR, admin interactive). <!-- impl decision: hash SPA chosen for reuse of v2 logic and to stay within file limits; assumption A1, revisit only if Helder wants multi-page output -->

### 2.2 Sitemap

Public (8 routes):

| # | Screen | Route | Source |
|---|--------|-------|--------|
| S01 | Início | `#/` | hero, missão, 4 serviços, próximos projetos, faixa "Como posso colaborar" |
| S02 | Quem somos | `#/quem-somos` | `pages.quemSomos.body` |
| S03 | O que realizamos | `#/servicos` | `services[]` (admin-editable) |
| S04 | O que temos | `#/projetos` | published projects; filter chips Tipo / Data / Foto; live count |
| S05 | Projeto + inscrição | `#/projeto/:id` | facts, gallery, signup form built from the project's fields |
| S06 | Como posso colaborar | `#/colaborar` | offer form with choice cards incl. Outro (round 2: `helpOffers[]` cards removed, R2-H1) |
| S07 | Transparência | `#/transparencia` | published editais, download |
| S08 | Página não encontrada | any unknown route | 404 |

Prototype-only (1 route, not part of the final app, not counted in the 21):

| # | Screen | Route | Source |
|---|--------|-------|--------|
| S22 | Testar acessibilidade | `#/acessibilidade` | guided test script and simulators for the stakeholder (section 2.5); linked from the Protótipo panel (section 10.2) |

Admin (13 routes, session gate; unauthenticated visits go to S09 with a message):

| # | Screen | Route | Notes |
|---|--------|-------|-------|
| S09 | Entrar | `#/admin/login` | 2 steps |
| S10 | Painel | `#/admin` | stat tiles, recent lists, restore sample data |
| S11 | Páginas e contato | `#/admin/paginas` | texts + contact, "Testar" per link |
| S12 | Projetos | `#/admin/projetos` | list, publish state, "Novo projeto" |
| S13 | Projeto (criar/editar) | `#/admin/projetos/novo`, `#/admin/projetos/:id` | fields, photos, field builder, live preview, "Novo tipo" |
| S14 | Inscrições | `#/admin/inscricoes` | filters, masked CadÚnico, detail dialog, CSV |
| S15 | Ofertas | `#/admin/ofertas` | collaborator offers |
| S16 | Editais | `#/admin/editais` | upload, over-cap dialog, publish, delete |
| S17 | Administradores | `#/admin/administradores` | roles, 2FA state, temporary Root |
| S18 | Configurações | `#/admin/configuracoes` | Root only: SMTP, LGPD term versions, notifications, edital size cap |
| S19 | Auditoria | `#/admin/auditoria` | read-only log |
| S20 | Ajuda | `#/admin/ajuda` | FAQ (`helpTopics`) |
| S21 | Novidades | `#/admin/novidades` | release notes (`releases`) |

Route aliases (links from v1, v2 and v3.0 keep working; the redirect replaces the history entry): `#/home` -> `#/`, `#/admin/projeto/:id` -> `#/admin/projetos/:id`, `#/admin/projeto/novo` -> `#/admin/projetos/novo`.

Counting rule: the plan cites "18 screens" from the Explore inventory; this spec lists **21 routes** because it counts the project list and the project editor separately, plus the 404 and the login. Parity is measured on the 21.

### 2.3 Navigation model

Public header (MudAppBar): logo (reversed) at left, 6 items, theme toggle at right.
Items, in order: Início, Quem somos, O que realizamos, O que temos, Como posso colaborar, Transparência. There is no Admin item in the header; the admin entry is in the footer and in the drawer's last row (manual admin autonomy does not require a prominent link on a public page).

| Viewport | Class | Public nav | Admin nav |
|----------|-------|------------|-----------|
| 390 | compact (< 600) | burger -> temporary drawer from the left; header shows burger, logo, theme toggle | burger -> same drawer pattern, admin tree |
| 768 | medium (600-959) | inline when all 6 items fit, otherwise the same burger; measured, not assumed (v2 `fitNav` logic, `app.js` 380-418). Expected result at 768: burger | burger -> drawer |
| 1280 | expanded (>= 960) | inline, current item as surface pill | permanent left rail 256 px (MudDrawer persistent) + top bar |

Breakpoints: 600 and 960, aligned with MudBlazor `Sm` and `Md`. The v3.0 value 900 is replaced by 960.

Drawer behaviour: `role="dialog"` `aria-modal="true"` `aria-label="Menu"`; focus moves to the first item on open and returns to the burger on close; Tab is trapped (MudFocusTrap equivalent); Escape and scrim click close; rows are >= 48 px; the current item has `aria-current="page"` and a surface-pill state plus a leading bar (not colour alone). Last rows in the public drawer: "Contato" (jumps to and focuses `footer#contato`) and "Área do administrador".

Admin nav groups (plain sentence-case headings, no all-caps):

- Painel
- Conteúdo: Páginas e contato, Projetos, Editais
- Participação: Inscrições, Ofertas
- Sistema: Administradores, Configurações (editing is Root only; others see it read-only, W2-04), Auditoria
- Suporte: Ajuda, Novidades

Admin top bar: logo, current section title (an `h1` in the content, not in the bar), "?" help button (opens the page-help dialog from `pageHelp`), **"Ver site"** link (to `#/`, same tab; v2 parity, `v2/app.js` lines 250 and 273), "Sair". Breadcrumb only on S13 (Projetos > Editar projeto).

Skip link: first focusable element, text "Ir para o conteúdo", visible on focus, targets `main#conteudo` (`tabindex="-1"`). Not found in `app.js` v3.0; 5a1 adds it or confirms it in the HTML.

### 2.4 Footer content model

`<footer id="contato" tabindex="-1">`, one contact zone plus the meta strip. The public menu is NOT repeated in the footer (header and drawer own it; Helder, 2026-12-03). Mobile order: brand, then contact. The prototype options (accent, heading font, empty lists, phone frame, links v1/v2 and S22) live in the Protótipo panel (section 10.2), not in the footer. <!-- spec updated 2026-12-02, deep review W2-02: spec follows the round-2 move to the panel -->

| Zone | Content | Notes |
|------|---------|-------|
| Contato (heading `h2`) | Logo and org full name; address with "Ver no mapa" link; **Telefone** row (shows `contact.phone`; `tel:` from its digits; copy gives `contact.phone`); **WhatsApp** row (shows `contact.whatsapp` formatted as `+55 (61) 99161-6494`; link to `wa.me`; copy gives the formatted number); e-mail link with copy button; **Instagram** and **YouTube** rows in the same pattern as the others (grey icon, label, `@handle` link opening a new tab, copy button; the contact list copies v2: one column, ruled rows, order Telefone, WhatsApp, E-mail, Instagram, YouTube, Endereço, the whole row is the link, the 48 px copy button is bordered at the right edge, no visible new-tab icon (sr-only note kept; Helder 2026-12-03, supersedes address-first); every copy button and every link hit area is at least 48 px (`--target`), never beside another row, and the leading contact icons are 28 px (`--icon-lg`) to match the weight of the 24 px copy glyph, Helder 2026-12-03; Helder 2026-12-03: coloured-less ring icons were not recognisable) | `tel:+5561991616494`; `https://wa.me/5561991616494`; `mailto:contato@proame.org`; each copy button names what it copies; social links `target="_blank" rel="noopener"` with the sr-only "(abre em nova aba)" |
| Meta strip | "© 2026 PROAME", "Área do administrador" (`#/admin`), "Versão {n} · Ver novidades" (`#/admin/novidades`) | lowest emphasis in the footer: caption size, `--ink-2`, separated from the contact zone, wraps cleanly on mobile; the release number comes from `releases[0]` |

The prototype notice ("Protótipo com dados fictícios") is not in the footer; the Protótipo panel (section 10.2) carries it. <!-- spec updated 2026-12-03: footer rework; supersedes W4-03 and D12, which kept the notice in the base bar -->

Data source: `org` and `contact` in `data.js` (address, phone, whatsapp, email, instagram, youtube); editable from S11 (admin autonomy). The `wa.me` and `tel:` targets are derived from the digits, never typed twice. Instagram `@proame.rede` -> `https://instagram.com/proame.rede`; YouTube `ProameCast` -> `https://youtube.com/@ProameCast`. <!-- spec updated 2026-12-03: social URL shapes follow the footer rework plan (no `www.`); S11 "Testar" verifies them -->

### 2.5 S22 Testar acessibilidade (prototype-only)

Purpose: let the stakeholder test the accessibility features on any device **with nothing installed**: only the screen readers built into the operating system and simulators inside the prototype. The page states its limit in plain words: "Estas simulações ajudam a revisar, mas não substituem testes com pessoas com deficiência." and recommends one session with 1-2 beneficiaries with disabilities before launch.

Layout: `h1` "Testar acessibilidade", a short intro, then one `h2` section per profile, each with (a) what the feature is, (b) how to turn it on, (c) 2-4 numbered tasks to try with the expected result. Sections:

| # | Section (h2) | How it is tested | Expected result stated on the page |
|---|--------------|------------------|-------------------------------------|
| A1 | Cegueira (leitor de tela) | built-in readers, instructions per OS: Windows Narrador `Ctrl + Win + Enter`; macOS VoiceOver `Cmd + F5`; iPhone/iPad Ajustes > Acessibilidade > VoiceOver; Android Configurações > Acessibilidade > TalkBack; Chromebook ChromeVox `Ctrl + Alt + Z`. Tasks: skip to content, find a project and sign up, send an offer, download an edital | every control is announced with a name and role; errors are read when they appear; status is announced by words, not colour |
| A2 | Baixa visão | browser zoom to 200% (`Ctrl +` / `Cmd +`) and the toggle **"Texto maior"** (root font size 125%) | no content is cut, no sideways scroll, nothing overlaps |
| A3 | Daltonismo | select **"Simular visão de cores"**: Nenhuma, Protanopia, Deuteranopia, Tritanopia, Acromatopsia (inline SVG `feColorMatrix` filters, applied at the root element so fixed elements keep their place) | every status, chip and error stays readable because it has an icon and a word, never colour alone |
| A4 | Uso só com teclado (deficiência motora) | key list (Tab, Shift + Tab, Enter, Espaço, Esc, setas) and the toggle **"Destacar foco"** (4 px focus ring, focus token) | every action reachable; focus always visible; drawer and dialogs keep focus inside and return it on close; targets at least 48 px |
| A5 | Movimento e leitura (deficiência cognitiva, sensibilidade a movimento) | toggles **"Reduzir movimento"** (same effect as `prefers-reduced-motion: reduce`) and **"Espaçamento de texto"** (WCAG 1.4.12: line height 1.5, paragraph spacing 2x font size, letter spacing 0.12em, word spacing 0.16em) | no animation; no text cut or overlapped with the extra spacing |
| A6 | Estrutura da página | toggle **"Mostrar estrutura"**: outlines landmarks (header, nav, main, footer) and headings with a small label (`h1`, `h2`...), and shows each image's alt text in a badge (or "decorativa") | one `h1` per page, headings in order, every image described |

Behaviour rules:

- Toggles are `role="switch"` buttons (MudSwitch equivalent) with visible labels; the colour select is a native `<select>` with a `<label>` (MudSelect equivalent).
- The simulators apply to **every route**, so the stakeholder can browse the whole site with them on. State lives in `sessionStorage` key `proame-v4-a11ysim` (session only, so nobody stays stuck after closing the tab) and is applied before paint by the existing pre-paint script.
- While any simulator is on, a **banner** shows on every route: "Simulação de acessibilidade ativa: (nomes)." with the button **"Desligar tudo"** and a link back to S22. It uses icon + words and reserves its own space (never covers content).
- "Desligar tudo" (on S22 and in the banner) clears the key and restores the page.
- The page passes the same checks as every other screen (axe 0 serious/critical, keyboard, 390/768/1280, light/dark). No external script, no network call, no personal data.
- Copy is pt-BR, plain language, short sentences (the manual's voice).

## 3. Flows

Notation: Trigger -> steps -> end states. Every flow has a keyboard path (Tab order follows reading order; Enter/Space activate; Escape closes dialogs and the drawer). Errors never rely on colour alone.

### F1. Signup (S05)

1. Visitor opens S05. If the project is closed, the form is replaced by the "Inscrições fechadas" note.
2. Form renders from the project's field list: 4 locked base fields (Nome, Endereço, Telefone, CadÚnico) then custom fields, each of the 10 types (section 3.3).
3. Consent checkbox: label is the stored `consentText`; next to it a link "Ler o termo completo (versão N)" opens the **term dialog** (MudDialog): title, version and date from `termHistory`, plain-language text, single "Fechar" button. Focus returns to the link.
4. **Turnstile placeholder** block "Verificação de segurança" is shown above the submit button. In the prototype it is pre-completed; the copy and an error state are specified so production wiring is a swap.
5. Submit validates all fields in order. On failure: the **error summary** (role `alert`, title "Confira os campos marcados", one anchor link per error) receives focus; each invalid field shows icon + message + `aria-invalid`; pressing a summary link focuses the field.
6. On success: the signup is stored with `consentText` **and `consentVersion`** (v2 stored the text only) and the form is replaced by the confirmation box "Inscrição enviada" with two links.
7. End states: success, closed, validation error. Re-submit after a fix clears the summary.

### F2. Collaborator offer (S06)

1. *(Superseded by round 2, R2-H1–H3.)* No offer cards outside the form. "Como você quer colaborar?" is a radio group of choice cards (Financeiramente, Cesta básica, Mão de obra / Serviço, Formação, Outro); choosing Outro makes the description field (`collab.otherText`) required.
2. Fields (as v2 `COLLAB_FIELDS`): Nome, Perfil (Empresa, Professor, Monitor, Segurança, Outro), Colaboração, Telefone, E-mail (optional), Observação (optional), consent (same term dialog and version).
3. Submit / error summary / success follow F1. Success title "Obrigado por querer colaborar".

### F3. Edital download (S07)

1. List of published editais: **número**, title, **"Publicado em {data} · Prazo: {data}"** (prazo shown only when set; v2 parity, `v2/pages-public.js` 358-361), size. Only editais with situação Publicado are listed (Rascunho and Arquivado are not). Each has "Baixar edital {título}" with the file type and size in the accessible name ("PDF, 1,2 MB").
2. Click starts the download of the prototype sample file and shows a toast. Plain-language intro explains what an edital is.
3. Empty state when none is published.

### F4. Admin login with 2-step gate (S09)

1. Step 1: e-mail and password -> "Continuar". Wrong credentials: a single generic error (no hint which field).
2. Step 2: 6-digit code from the authenticator app -> "Entrar"; "Voltar" returns to step 1. A toggle button **"Usar código de recuperação"** swaps the field for **"Código de recuperação"** (free text) and then reads "Usar código do aplicativo" (v2 parity, `v2/pages-admin.js` 76-86 and 118). The prototype accepts any code and says so in a warning alert.
3. Success sets the session (`sessionStorage`, key `proame-v4-session`) and routes to S10, or to the originally requested admin route.
4. Visiting any admin route without a session routes to S09 with the message "Entre para acessar a área do administrador." "Sair" clears the session and routes to S01 with a toast. Demo credentials are the v2 ones; the form shows a one-line prototype hint. A second, non-Root demo account (fictitious: Pedro Lima, role Admin, active, 2FA on, from `data.js`) is listed in the hint next to the Root account (Ana Ribeiro), so S18 non-Root read-only behaviour can be tested.

### F5. Project create/edit with field builder (S12, S13)

1. S12 lists projects (title, tipo, dates, published, signups count) with "Novo projeto" and per-row "Editar".
2. S13 sections: Dados do projeto (título, descrição, tipo + "Novo tipo", início, fim), Fotos (up to 6 per project <!-- impl decision: DESIGN gave no number; 6 is a prototype assumption, final cap to be set by Helder -->, each each <= 1 MB, with alt text input and a **"Remover foto"** button per photo, v2 `pages-admin.js` 268), Inscrições (open/closed, published), Campos do formulário, Prévia.
3. **Novo tipo**: a MudDialog with one text field; creates the type and selects it. Duplicate or empty names show an inline error.
4. **Field builder**: the 4 base fields are locked (no remove/reorder, lock icon plus text "Fixo"). "Adicionar campo" appends a custom field with: label, type (10), required, help text, options (only for Seleção, one per line). Reorder with "Subir" / "Descer" (keyboard-first, no drag required). "Remover" opens a confirmation dialog (v2 had none).
5. The 10 types: Texto, Texto longo, Número, Data, Hora, E-mail, Telefone, Seleção (lista), Sim/não (caixa de seleção), Intervalo de datas e horas.
6. The live preview re-renders on every change, using the same `fieldHtml` as S05.
7. "Salvar projeto" validates (título, tipo, fields have labels, Seleção has >= 2 options) with the same error-summary pattern; toast on save.

### F6. Inscrições filter and CSV (S14)

1. Filters: Projeto (select), Status (neutral chips, the selected one uses the accent), search by name. Count line is `aria-live="polite"`.
2. Row opens the detail dialog (answers, consent text and version, status select + "Salvar status"). **CadÚnico is masked in the dialog too**; a "Mostrar CadÚnico completo" button reveals it for that dialog only, appends a "CadÚnico revelado" entry to the audit log (F11) and closing the dialog masks it again (LGPD).
3. "Baixar CSV": separator `;`, UTF-8 with BOM, file `inscricoes-proame-exemplo.csv`, columns: Projeto, Nome, Endereço, Telefone, CadÚnico (full), Status, Recebida em, Versão do termo, then one column per answer key. Applies the current filters.

### F7. Editais upload with over-cap dialog (S16)

1. Fields (v2 parity, `v2/pages-admin.js` 546-552): **Número** (e.g. 004/2026), Título, Data de publicação, **Prazo** (optional), **Situação** (Rascunho, Publicado, Arquivado), Arquivo (PDF). Help states the current cap (read from Configurações, not hard-coded).
2. Choosing a file: wrong type -> inline error. Size > cap -> **over-cap dialog** (MudMessageBox) with the file name, its size, the cap, and the two ways out; the file is not kept.
3. Valid file: the prototype computes SHA-256 (`crypto.subtle`) and shows the first 12 hex characters with the label "Impressão digital (SHA-256)"; the file is stored byte-identical (no conversion). Toast "Edital enviado. Ele ainda não está publicado."
4. List: número, title, dates, situação; the publish switch toggles Rascunho/Publicado, "Arquivar" moves a published edital to Arquivado (kept in admin, hidden from the site), "Excluir" with a confirmation dialog; toast on each action. Upload, publish, archive and delete append audit entries (F11).

### F8. Administradores with temporary Root (S17)

1. Table: name, role chip (Root/Admin, with text), 2FA state (icon + words), active, last access, Root until.
2. "Dar acesso Root temporário" opens a dialog: administrator select, end date (must be in the future). Saves `rootUntil`; the table shows the date.
3. Guards: the last active Root cannot be deactivated or demoted (inline error, no dialog); with fewer than 2 active Roots a warning alert is shown. Deactivation asks for confirmation.

### F9. Configurações (S18, Root only)

1. Non-Root administrators see a notice and read-only text; no inputs.
2. Sections: E-mail (SMTP) with "Enviar e-mail de teste"; Termo de uso dos dados (LGPD) with "Publicar nova versão" and the version history; Notificações (3 switches); **Editais: tamanho máximo do PDF (MB)** (new in v3.1, default 2, allowed 1 to 50). <!-- impl decision: bounds 1-50 MB are a prototype assumption; the real cap is configured in the admin per CLAUDE.md and is validated server-side -->
3. Publishing a new term version appends to `termHistory` and bumps `consentVersion`; existing signups keep their own version.

### F11. Audit log entries (S19)

S19 is never empty after normal use. These actions append an entry (time, administrator, action text, no personal data of beneficiaries): login success; edital upload, publish, archive, delete; administrator added, deactivated, reactivated; temporary Root granted or removed; Configurações saved (including term version and edital cap); project saved (including field add, remove, reorder) and published or unpublished; signup status changed; CadÚnico revealed (F6). Entries are append-only. v2 has the same mechanism (`v2/app.js` `audit(event)`, line 131). "Restaurar dados de exemplo" resets the log, so the empty state stays testable.

### F10. Shared interaction rules

- Confirmation dialogs: title states the object and the action; primary button repeats the verb; the safe button is labelled with the safe verb ("Manter edital"); focus starts on the safe button for destructive actions.
- Toasts: bottom-centre on mobile, bottom-left on desktop, 5 s (W8-03: paused on hover or focus), `aria-live="polite"` region (W8-02), never the only record of an error.
- Every admin list has loading (skeleton), empty and error states per `code-principles.md § UI Rendering`.
- **200% zoom pass criterion:** at 200% browser zoom there is no loss of content or function and no two-dimensional scroll (vertical scroll only), on every route.
- Theme, accent and heading-font choices persist across reloads; none of them is written until the user chooses (section 5.6).

## 4. Parity matrix

Status key: **present** = works as specified; **partial** = exists in v3.0 but defective or incomplete; **missing** = absent. Column "From" is v1, v2 or N (new in v3.1: gap found while auditing, not in v1/v2).

### 4.1 Screens (21)

| ID | Screen | From | v3.0 | v3.1 component or note |
|----|--------|------|------|------------------------|
| S01 | Início | v1, v2 | partial | exists; lacks "O que realizamos" block links, CTA band, footer fixes |
| S02 | Quem somos | v1, v2 | missing | |
| S03 | O que realizamos | v1, v2 | missing | |
| S04 | O que temos (filters) | v1, v2 | missing | v3.0 has a project list inside Início, no filters |
| S05 | Projeto + inscrição | v1, v2 | partial | no term dialog, no Turnstile, summary copy and anchors, no version stored, no help "?" |
| S06 | Como posso colaborar | v1, v2 | missing | offers store `consentText` and `consentVersion` like signups |
| S07 | Transparência | v1, v2 | missing | list shows número and prazo (v2) |
| S08 | 404 | v1, v2 | missing | |
| S09 | Entrar (2 steps) | v1, v2 | missing | recovery-code toggle (v2) |
| S10 | Painel | v1, v2 | missing | |
| S11 | Páginas e contato | v1, v2 | missing | |
| S12 | Projetos (lista) | v1, v2 | missing | |
| S13 | Projeto criar/editar + builder | v1, v2 | missing | adds "Novo tipo" (v1 only) and remove confirmation (N) |
| S14 | Inscrições | v1, v2 | partial | filters, detail dialog, mask done; CSV not exercised; no term version column; masked CadÚnico with logged reveal (N) |
| S15 | Ofertas | v1, v2 | missing | |
| S16 | Editais | v1, v2 | missing | número, prazo, situação Rascunho/Publicado/Arquivado (v2); configurable cap (N) |
| S17 | Administradores | v1, v2 | missing | |
| S18 | Configurações | v1, v2 | missing | adds cap setting (N) |
| S19 | Auditoria | v1, v2 | missing | entries appended by the actions in F11 |
| S20 | Ajuda | v1, v2 | missing | |
| S21 | Novidades | v1, v2 | missing | |

Screens total: **21. Present 0, partial 3 (S01, S05, S14), missing 18.**

### 4.2 Cross-cutting features and shell (26 rows)

| ID | Feature | From | v3.0 | Note |
|----|---------|------|------|------|
| X01 | Header with reversed logo | v3 | present | colours change per manual v1.1 |
| X02 | Public nav: 6 items | v1, v2 | partial | v3.0 has 3 links |
| X03 | Adaptive burger drawer with focus trap | v1, v2 | missing | |
| X04 | Admin nav (grouped, rail + drawer) | v1, v2 | missing | |
| X05 | Skip link and `main#conteudo` | N | missing | not found in `app.js`; verify in HTML |
| X06 | Theme toggle, label "Modo escuro", persists | v1, v2 | partial | persistence bug and fixed label. **Superseded by §10.1** (W4-02): a theme menu button named "Tema: {Automático, Claro, Escuro}" |
| X07 | `footer#contato` focus target | v1 | missing | |
| X08 | Phone, WhatsApp, e-mail links | v1, v2 | partial | wrong `tel:` target, no WhatsApp |
| X09 | Copy button per channel | v1 | missing | |
| X10 | Address with map link | v1, v2 | partial | text only |
| X11 | Instagram and YouTube links, new-tab note | v1, v2 | partial | plain text |
| X12 | Área do administrador link | v1, v2 | missing | |
| X13 | Links to v1 and v2 | v3 | present | |
| X14 | Release number and Novidades link | v2 | missing | |
| X15 | "Dados fictícios" note | v1, v2 | missing | |
| X16 | Palette / accent switch A/B/C | v1 | missing | now a token swap (5.6); **replaces the v2 three-palette switcher** |
| X17 | Phone-frame toggle | v1 | missing | desktop only; low priority (assumption A2) |
| X18 | Term dialog with version | v1 | missing | |
| X19 | Turnstile placeholder | v1, v2 | missing | |
| X20 | Error summary with anchors, "Confira os campos marcados" | v2 | partial | summary exists; copy and anchors differ |
| X21 | Page help "?" button and dialog | v1, v2 | missing | |
| X22 | Toasts | v1, v2 | present | |
| X23 | Confirmation dialogs (MudMessageBox pattern) | v1, v2 | partial | only the detail dialog exists |
| X24 | Dynamic field types rendered in forms (10 in v3.0; 16+ after rounds 3–4) | v1, v2 | partial | `fieldHtml` covers part; datetime-range verified in W4 (W4-06) |
| X25 | Heading-font A/B switch and self-hosted fonts | N | missing | manual v1.1 finding 9 |
| X26 | Accessibility test page S22 and simulators (section 2.5), nothing to install | N | missing | prototype-only; added 2026-12-01 at Helder's request |

<!-- spec updated 2026-12-03: footer rework. X08 now shows WhatsApp formatted from `contact.whatsapp` and Telefone from `contact.phone` (separate values); X11 is the "Redes" icon row (48 px links, accessible names in §2.4); X14 release label moves to the meta strip; X15 is removed from the footer and stays in the Protótipo panel (§10.2). Rows above are the audit record, kept as is. -->

Features total: **26. Present 3 (X01, X13, X22), partial 8 (X02, X06, X08, X10, X11, X20, X23, X24), missing 15.**

**v3.1 status (W4 parity audit, 2026-12-02; the v3.0 columns above are kept as history).** All 21 screens are present: S04 is present but conditional (filters appear only once the project count reaches `settings.filterThreshold`, default 7, so the 3 seed projects show no filters; W4-05, demo behaviour pending Helder D13), and S15 is read-only (D11). Features: 23 of 26 present; X06 superseded by §10.1, X11 fixed in the W4 fix wave (sr-only new-tab note on Instagram and YouTube), X15 fixed in the W4 fix wave (base-bar text, §2.4). Every §4.3 gap is closed. Evidence: `Docs/Management/cross-cutting/prototype-v3-deep-review/findings/W4-parity.md`.

### 4.3 Gaps found beyond v1/v2 (N rows, already counted above or in screens)

- Term version stored on each signup and exported (S05, S14).
- Configurable edital cap (S16, S18); v1 and v2 hard-code 2 MB.
- Field removal confirmation (S13).
- Theme persistence bug (X06).
- **Intentional change vs v2 (edital over cap):** v3.1 rejects an over-cap PDF with a dialog and does not keep the file; v2 offered "send anyway". The cap is a hard limit (`CLAUDE.md`: admin-configurable cap, stored file byte-identical).
- Editais número, prazo and situação (S07, S16), the login recovery-code toggle (S09), photo removal (S13), the admin "Ver site" link, audit entries (S19) and offer `consentVersion` (S06) are v2 parity items the first matrix omitted (Opus review findings 5, 6, 7, 11, 14, 17).

### 4.4 Accent group per screen (manual: one group per screen, never the primary action)

| Screen | Accent element | Screen | Accent element |
|--------|----------------|--------|----------------|
| S01 | "Quero colaborar" is a **Filled tertiary** button (never the primary action; the primary CTA is "Ver projetos") | S12 | none |
| S02, S03 | none | S13 | the preview note |
| S04 | selected filter chips | S14 | selected status chip |
| S05 | the "what happens after sending" note is an **`--info` alert** (info container, icon + word "Informação"), decided here so the screen has one accent group | S15, S19, S20, S21 | none |
| S06 | none (the offer-card icons were removed in round 2, R2-H1; the round-3 form adds no accent) | S16 | "Novo" badge uses lime; accent none |
| S07 | none | S17 | none |
| S08 | none | S18 | none |
| S09 | none | S10 | "Novas inscrições" tile container |
| S11 | none | | |

## 5. Tokens

Audit of `styles.css` v3.0 against manual v1.1 (sections 3.3, 3.6, 6, 8.1). Light value first, dark second. The CSS custom properties are the prototype's mirror of the `PaletteLight`/`PaletteDark` properties; names in the last column are the MudBlazor property they map to (manual 8.1). No hard-coded hex outside this token block.

### 5.1 Colour tokens

| v3.0 property (light / dark) | Manual token | New property | v3.1 value (light / dark) | MudBlazor | Change |
|------------------------------|--------------|--------------|---------------------------|-----------|--------|
| `--bg` #FAFAF3 / #121410 | surface | `--bg` | same | `Background` | keep |
| `--surface` #EEEEE8 / #1E201C | surfaceContainer | `--surface` | same | `Surface` | keep |
| `--ink` #1A1C18 / #E2E3DC | onSurface | `--ink` | same | `TextPrimary` | keep |
| `--ink-2` #43483F / #C3C8BC | onSurfaceVariant | `--ink-2` | same | `TextSecondary` | keep |
| `--outline` #73796E / #8D9387 | outline | `--outline` | same | `LinesInputs` | keep |
| `--line` #C3C8BC / #43483F | outlineVariant | `--line` | same | `LinesDefault` | keep |
| `--primary` #3E9528 / #67BF4D | brand | **`--brand`** | #3E9528 / #3E9528 | CSS var `--proame-brand` | rename; decoration only (logo, illustration, large fills), never text or control |
| `--primary-text` #166E00 / #67BF4D | primary | **`--primary`** | #166E00 / #67BF4D | `Primary` | rename; text, links, controls, header |
| `--on-primary` #000 | onPrimary | `--on-primary` | #FFFFFF / #000000 | `PrimaryContrastText` | value fix (was black) |
| (absent) | primaryContainer / on | **add** `--primary-container`, `--on-primary-container` | #9CF97F, #032100 / #0E5300, #9CF97F | CSS vars | add |
| (absent) | primaryHover | **add** `--primary-hover` | #297A14 / #5FB047 | `PrimaryDarken` | add (hover) |
| (absent) | primaryPressed | **add** `--primary-pressed` | #2D7D1A / #5DAC45 | CSS var | add (pressed) |
| (absent) | brandDeep | **add** `--brand-deep` | #035C2B / #035C2B | CSS var | add; deep logo green, large fills only |
| `--lime` #A8CF45 / #A8CF45 | lime | `--lime` | #9ABC26 / #9FBA4B | `Secondary` | value fix (re-measured) |
| `--on-lime` #151F00 | onLime | `--on-lime` | #161E00 | `SecondaryContrastText` | value fix (1 digit) |
| `--accent` #3755C5 / #B8C4FF | accent (option B) | **`--tertiary`** | per option, 5.6 | `Tertiary` | rename |
| `--on-accent` #FFF | onAccent | **`--on-tertiary`** | per option | `TertiaryContrastText` | rename |
| `--accent-container` / `--on-accent-container` | accentContainer | **`--tertiary-container`**, **`--on-tertiary-container`** | per option | CSS vars | rename |
| (absent) | accent hover/pressed | **add** `--tertiary-hover`, `--tertiary-pressed` | state layers, 5.3 | `TertiaryDarken` | add (gap) |
| `--success` #0E5300 / #81DC66 | success (teal) | `--success` | #2A7766 / #8BD5C0 | `Success` | value fix (v3.0 green clashed with brand) |
| (absent) | successContainer / on | **add** `--success-container`, `--on-success-container` | #A6F1DC, #002019 / #005143, #A6F1DC | CSS vars | add |
| `--warning` #865300 / #FFB960 | warning (ochre) | `--warning` | #826700 / #EAC248 | `Warning` | value fix |
| (absent) | warningContainer / on | **add** `--warning-container`, `--on-warning-container` | #FFE08A, #241A00 / #574400, #FFE08A | CSS vars | add |
| `--error` #BA1A1A / #FFB4AB | error (manual 3.3, 8.2) | `--error` + **`--error-hover`** | `--error` #CC2925 / #FFB4AB for text AND solid fill; `--error-hover` #BA1A1A (light), 8% state layer (dark) | `Error` + `ErrorDarken` | value fix: #CC2925 is both text and fill colour; #BA1A1A is the hover and destructive-emphasis colour (`ErrorDarken`, manual 8.2) |
| (absent) | onError | **add** `--on-error` | #FFFFFF / #000000 | `ErrorContrastText` | add (ink on solid error fills) |
| (absent) | errorContainer / on | **add** `--error-container`, `--on-error-container` | #FFDAD6, #410002 / #93000A, #FFDAD6 | CSS vars | add |
| `--info` #3755C5 / #B8C4FF | info (azure) | `--info` | #2C709E / #91CDFF | `Info` | value fix (v3.0 reused the accent colour) |
| (absent) | infoContainer / on | **add** `--info-container`, `--on-info-container` | #CCE5FF, #001E31 / #004B72, #CCE5FF | CSS vars | add |
| `--appbar` #3E9528 / #1E201C | primary (light), surfaceContainer (dark) | `--appbar` | #166E00 / #1E201C | `AppbarBackground` | value fix |
| `--appbar-ink` #000 | onPrimary | `--appbar-ink` | #FFFFFF / #E2E3DC | `AppbarText` | value fix |
| `--nav-current` #FAFAF3 | surface pill | `--nav-current` | #FAFAF3 / #121410 | CSS var | keep |
| `--focus` #166E00 | primary | `--focus` | #166E00 / #67BF4D | CSS var | keep |
| (absent) | focus on green | **add** `--focus-on-appbar` | #FFFFFF / #E2E3DC | CSS var | add; `--focus` is invisible on the green header |
| `--scrim` | scrim | `--scrim` | unchanged | `OverlayDark` | keep |
| `--shadow` | elevation | **`--shadow-overlay`** | unchanged | `Elevation` | rename; menus and dialogs only |

Dark-mode header: v3.0 uses `surfaceContainer` with the reversed logo, kept. If the manual (2.3) is read as requiring green in dark, the fallback is `brandDeep` #035C2B with white ink (contrast about 8.2:1); 5a1 confirms against the manual text and does not change it alone. <!-- impl decision: dark header stays surfaceContainer, as v3.0; fallback recorded above -->

Semantic text pairs (text on `--bg`): error `--error`, success `--success`, warning `--warning`, info `--info` each meet AA at 4.5:1 per the manual's contrast table; containers are used with their `on-*-container` colour. Alerts always carry an icon and a word ("Erro", "Atenção", "Informação", "Pronto").

### 5.2 Shape, spacing and type

| Token | Value | Status in v3.0 |
|-------|-------|----------------|
| `--r-input`, `--r-badge` | 4px | `--r-input` present, badge **add** |
| `--r-button` | 8px | present |
| `--r-card`, `--r-dialog` | 16px | card present, dialog **add** |
| `--r-chip` | 999px | present |
| `--s1`...`--s9` | 4, 8, 12, 16, 24, 32, 48, 64, 96 px | present; 5a1 verifies the values and converts to `rem` |
| `--wrap` | 1200px | present; gutters 4/16 compact, 8/16 medium, 12/24 expanded (manual grid) |
| `--font-body` | Source Sans 3 | present |
| `--font-head` | Fraunces or Source Serif 4 (switch) | present, single value; **add** switch |
| `--target` | 3rem (48 px) | **add**; minimum interactive size |

Type scale: copied from manual v1.1 section 4.1 and 8.3 (nothing re-derived). Sizes are `rem`; the heading `clamp()` strings interpolate between a **360 px** viewport (compact size) and 1200 px (expanded size), because MudBlazor typography has no breakpoints.

| Token | Compact / expanded | `clamp()` (verbatim, manual 8.3) | Line height | Weight | MudBlazor typography |
|-------|--------------------|----------------------------------|-------------|--------|----------------------|
| `--fs-h1` | 36 / 44 px | `clamp(2.25rem, 2.036rem + 0.952vw, 2.75rem)` | 1.2 | 600 | `H1Typography` (heading font) |
| `--fs-h2` | 30 / 36 px | `clamp(1.875rem, 1.714rem + 0.714vw, 2.25rem)` | 1.2 | 600 | `H2Typography` (heading font) |
| `--fs-h3` | 25 / 30 px | `clamp(1.5625rem, 1.429rem + 0.595vw, 1.875rem)` | 1.2 | 600 | `H3Typography` (heading font) |
| `--fs-h4` | 20 / 24 px | `clamp(1.25rem, 1.143rem + 0.476vw, 1.5rem)` | 1.3 | 600 | `H4Typography` (heading font) |
| `--fs-h5` | 20 px (1.25rem) | none | 1.4 | 600 | `H5Typography` |
| `--fs-h6` | 16 px (1rem) | none | 1.5 | 600 | `H6Typography` |
| `--fs-subtitle1` | 20 px | none | 1.4 | 400 | `Subtitle1Typography` |
| `--fs-subtitle2` | 16 px | none | 1.5 | **500** | `Subtitle2Typography` |
| `--fs-body` | 16 px (1rem) | none | 1.5 | 400 | `Body1Typography` and `Body2Typography` (both 16 px) |
| `--fs-caption` | 14 px (0.875rem) | none | 1.43 | 400 | `CaptionTypography` |
| overline | 14 px | none | 1.43 | 600 | `OverlineTypography`, `TextTransform` none |
| button | 16 px | none | 1.5 | 600 | `ButtonTypography`, `TextTransform` none |

Default font Source Sans 3; H1-H4 use the heading font (Fraunces or Source Serif 4, switch in 5.6). Sentence case everywhere, no all-caps labels. **Usage rule (not a token):** admin screens render the page title (`h1` element) at the `--fs-h3` size so it does not dominate dense screens; the token scale has no admin variant.

v3.0 uses px sizes, a single 900 breakpoint and no `transition`; all three change.

### 5.3 State tokens (gap closed)

| State | Rule |
|-------|------|
| Hover | primary: `--primary-hover`. Others: a state layer, `color-mix(in srgb, var(--on-X) 8%, var(--X))` |
| Pressed | primary: `--primary-pressed`. Others: 10% state layer (manual 3.6, `RippleOpacity` 0.10) |
| Focus | 2 px ring in `--focus` (`--focus-on-appbar` inside the header and drawer header), offset 2 px; never removed |
| Disabled | 38% opacity on ink; also not focusable for native controls; an explanatory text accompanies any disabled primary action |
| Selected chip | `--tertiary-container` fill with `--on-tertiary-container` text plus a check icon |
| Error field | `--error` border 2 px plus icon plus message |

The manual fixes hover 8% and pressed 10% (3.6, 8.2 `HoverOpacity` 0.08, `RippleOpacity` 0.10) and says to reuse them for accent, lime and error until their values are generated; the computed accent hover/pressed colours are therefore an addition to be recorded in a manual v1.1 note (not blocking). The 5d task contrast-checks every hover and pressed result for all three options in both modes.

### 5.4 Motion

| Token | Value | Use |
|-------|-------|-----|
| `--dur-fast` | 150ms | hover, press, chip select |
| `--dur-base` | 250ms | drawer, dialog, toast |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | all |

`@media (prefers-reduced-motion: reduce)` sets both durations to `0.01ms` (the manual's reduced-motion rule). No non-user-triggered motion except one hero reveal at most; this spec adds none.

### 5.5 Fonts

Self-hosted woff2 from `Docs/Benchmark/prototype/assets/fonts/` (latin subset, `font-display: swap`), replacing the Google CDN links in `index.html` (LGPD: no IP transfer to Google; offline use). 5a1 lists the weights actually used and drops the rest. **Preload:** `index.html` carries `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Source Sans 3 regular (body text, first paint) so text does not reflow when the font arrives; the heading font is not preloaded (swap is acceptable for headings).

### 5.6 Accent switch (`?acento=a|b|c`) and other prototype switches

- The accent changes only the `--tertiary*` set (container and on-colours included). Primary, lime, semantic and neutral tokens never change.
- Selector: `html[data-accent="a"]`, `[data-accent="c"]`; B is the default (no attribute needed, but written as `data-accent="b"` for clarity). Dark values live under `html[data-theme="dark"][data-accent="..."]`.
- Priority: URL `?acento=` (then stored) > stored (`proame-v4-accent`) > default B. A URL value is stored only after the user picks it in the footer; opening a shared link must not overwrite a visitor's saved choice. <!-- impl decision: URL param is a preview, not a write -->
- The pre-paint inline script in `index.html` sets `data-theme` and `data-accent` before first paint (no flash).
- `<meta name="theme-color">` follows the header colour per mode (#166E00 / #1E201C).
> **Spec updated 2026-12-01:** B has no `data-accent` rule (it is the `:root` / dark default); A and C have light rules plus `html[data-theme="dark"][data-accent]` rules that win in dark mode. Heading font default with nothing stored or in the URL is B (Source Serif 4) since D2 (2026-12-02); A (Fraunces) is preview-only. Fonts stay in `Docs/Benchmark/prototype/assets/fonts/` (existing, referenced as `../assets/fonts/`), not a new `v3/assets/fonts/` folder.

Values (from manual v1.1 section 3.6; Option C is a fill only, never text on light):

| Option | Light accent / on | Light container / on | Dark accent / on | Dark container / on |
|--------|-------------------|----------------------|------------------|---------------------|
| A purple | #6B47BB / #FFFFFF | #E9DDFF / #23005C | #D0BCFF / #000000 | #522CA2 / #E9DDFF |
| B blue-violet (default, decided D1 2026-12-02) | #3755C5 / #FFFFFF | #DDE1FF / #001454 | #B8C4FF / #000000 | #173AAC / #DDE1FF |
| C amber | #D87900 / #000000 | #FFDCC1 / #2E1500 | #FFB779 / #000000 | #6C3A00 / #FFDCC1 |

Other persisted switches: theme `proame-v4-theme` (written only on a user toggle), heading font `proame-v4-font` (`?fonte=a|b`, a = Fraunces, b = Source Serif 4; default b, decided D2; a is preview-only), phone frame `proame-v4-frame`.

### 5.7 Theme persistence bug (5d)

**Red observed on v3.0 @ 7e1a16a (Playwright MCP, local static server, OS scheme light):** (a) empty storage, first load: `data-theme="dark"` and `proame-v4-theme` = `dark` were written without any click, so the OS-default write reproduces (step 1 fails; also the page came up dark under a light OS scheme); (b) toggle to light (`data-theme="light"`, storage `light`, `aria-pressed="false"`), reload: `data-theme="dark"`, storage overwritten with `dark`, `aria-pressed="true"` - the choice does not persist (step 3 fails; reproduced repeatedly, also with `light` set directly in storage). Instrumented reload (Storage and `setAttribute` hooks): the first `getItem` of the new document already returned `dark`, the pre-paint script set `dark`, and `init()` wrote `dark` back at `readyState=interactive`; storage still read `light` in the old document up to `beforeunload`. **Confirmed cause:** `init()` (`app.js` lines 499-501) calls `setTheme(currentTheme())` unconditionally, so whatever value the load resolved is persisted as a user choice. **Not isolated:** why the stored `light` read as `dark` in the new document (the pre-paint script is correct on paper; the harness profile also had a second origin entry for the same key). 5d re-runs the three steps with the hooks, fixes the unconditional write, and reports any remaining cause if the check still fails; it must not close on the hypothesis alone.

Hypothesis: `init()` calls `setTheme(currentTheme())` unconditionally, which writes the OS-derived default to `proame-v4-theme` as if the user had chosen it; a later OS or browser change then appears to "reset to dark". 5d must reproduce first with a failing Playwright check:

1. Clear storage, emulate `prefers-color-scheme: dark`, load: `localStorage['proame-v4-theme']` must be null (currently expected to be `dark`).
2. Re-emulate `light`, reload: `data-theme` must be `light`.
3. Click the toggle, reload: the chosen mode must persist.

If the check passes on v3.0, the hypothesis is wrong and 5d reports the actual cause before changing code. Fix: apply the attribute without writing; write only in the toggle handler. The button keeps the fixed visible label "Modo escuro" with `aria-pressed` reflecting the state (a state toggle does not rename itself). <!-- impl decision: fixed label + aria-pressed chosen over a label that flips between Modo escuro and Modo claro -->

### 5.8 Deep-review W1 rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W1, `cross-cutting/prototype-v3-deep-review/findings/W1-visual-identity.md`). This section is the source of the prototype's non-colour tokens (decision D7). Decisions D1–D9 stay open for Helder; the `?acento=` and `?fonte=` switches stay in place.

| W1 ID | Rule |
|-------|------|
| W1-01 | The footer logo follows the theme: in dark mode (`data-theme="dark"`) it uses the `logo-light` asset, as the header does. |
| W1-05 | No literal type or motion values in component rules. `.card-title` uses `--fs-h5` with line height 1.4 (no hard-coded 20/24 px). The `.error-msg::before` icon is at least 16 px. Every `transition` uses `var(--dur-fast)` or `var(--dur-base)` with `var(--ease)`; no literal `150ms ease`. |
| W1-06 | `.chip` (non-interactive label) uses a `--surface` fill with `--ink-2` text; the unused `.chip-accent` rule is removed. The selected-chip rule in 5.3 is unchanged. |
| W1-07 | `.btn-outline`, `.btn-text` and `.chip-btn` get a pressed (`:active`) 10 % state layer, as in 5.3. Disabled switch and disabled input (`.input:disabled`) use 38 % opacity (not 0.5) and `cursor: not-allowed`. |
| W1-08 | A `@media (forced-colors: active)` block keeps focus rings, borders of buttons/inputs/chips and the selected state visible (system colours, e.g. `Highlight`, `ButtonText`). |
| W1-09 | Section sub-headings inside a page body use the sans H5/H6 tokens (`--fs-h5` / `--fs-h6`, `--font-body`, weight 600), never the heading font at an off-scale size (e.g. /colaborar h2 24 px, h3 16 px in the heading font). |
| W1-14 | Footer contact links have a hit area of at least `--target` (48 px) high. |
| W1-15 | `.copy-btn` is `--target` × `--target` (48 × 48 px); the icon stays 24 px. |
| W1-16 | New token `--lh-caption: 1.43`; every caption/overline line height uses it (no literal `1.43`). |
| W1-17 | New z-index tokens: `--z-header`, `--z-drawer`, `--z-scrim`, `--z-dialog`, `--z-toast`, `--z-fab` (ascending order matching today's stacking); no literal z-index outside the token block. Icon sizes `--icon-sm` 16 px, `--icon-md` 24 px. |
| W1-18 | Prose (paragraph text, page intros, edital descriptions) has `max-width: 70ch`; full-width rows (tables, edital list rows) keep the layout width but their text block is capped at 70ch. |
| W1-19 (D8) | Token naming mapping, no rename: colour roles follow M3 (`--primary`, `--on-primary`, `--*-container`); scale tokens use short prefixes (`--s1…9` spacing, `--r-*` radius, `--fs-*` size, `--lh-*` line height, `--z-*`, `--icon-*`); motion uses `--dur-*` / `--ease`. |

Gate: the existing harnesses plus the contrast re-run (unchanged colour tokens) and `t1_footer` / `foot_m` for the footer targets.

### 5.9 Deep-review W2 rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W2, `cross-cutting/prototype-v3-deep-review/findings/W2-ia-navigation.md`).

| W2 ID | Rule |
|-------|------|
| W2-01 | The admin rail never sits under the Protótipo button: `.rail-inner` reserves bottom padding of at least the button height plus 3 × `--s4` plus the app-bar height (`--target` + 2 × `--s2`), because the 100vh rail starts below the app bar; the last rail link (Novidades) then scrolls clear of the button at 1280 × 800 and 960 × 800 (W2-01b). |
| W2-04 | The rail item reads "Configurações", the same as the S18 `h1`. Non-Root admins keep the link and see the read-only view (S18 already gates editing with `isRootSession()`). |
| W2-05 | Admin document titles carry an area cue: `PROAME – <h1> · Administração (v3)` for every `admin-*` route. Public titles are unchanged. |
| W2-08 | Accepted: mid-scroll the Protótipo button may cover content at 360/390/768; the body bottom padding (10.2) keeps the last line clear. The button is prototype-only. |

Closed with no action: W2-03 (the footer "Ver novidades" goes through the F4 gate and S09 returns to S21 after login) and W2-07 (skip link present, `index.html:54`).

### 5.10 Deep-review W3 rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W3, `cross-cutting/prototype-v3-deep-review/findings/W3-flows-interaction.md`).

| W3 ID | Rule |
|-------|------|
| W3-01 | F2: when "Outro" is chosen in Perfil or Colaboração, the "Qual?" text is saved with the offer (`profileOther`, `contributionOther`) and S15 shows it next to the choice as "Outro: <texto>". No answer the visitor typed is dropped. |
| W3-04 | F5: "Remover foto" announces "Foto removida." in the toast (`#toast`, polite). The photo is restorable until "Salvar" with a "Desfazer" action in the toast. |
| W3-05 | F6: the S14 detail dialog moves focus to its heading (`tabindex="-1"`) on open, not to the first status radio; Tab then reaches the radios. Focus still returns to "Ver" on close. |
| W3-06 | F3: "Baixar edital" is an `<a href download>` (a link with the file name), not a `<button>`; the "Download iniciado" toast stays. |

Closed with no action: W3-03 (the F4 return route works for in-app navigation; the probe reloaded the page, which clears the in-memory gate, an accepted prototype limit). W3-02 (S15 has no status or detail view) goes to Helder as D11.

### 5.11 Deep-review W5 rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W5, `cross-cutting/prototype-v3-deep-review/findings/W5-forms.md`). These rules extend the round-4 spec §3–§4 (`cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md`) without changing its existing codes.

| W5 ID | Rule |
|-------|------|
| W5-01 | Decimal and money fields: when the text has no "," and exactly one "." followed by 1 or 2 digits at the end (e.g. "12.50", "3.5"), the "." is the decimal point, so "12.50" is 12,50. Any other "." is a thousands separator (pt-BR). Integer fields keep treating "." as a thousands separator. |
| W5-02 | Pasting into a number or money field normalises the text before the live format: "R$", spaces and letters are dropped, and the last "," or "." followed by 1–2 digits (decimal/money only) is the decimal separator; every other separator is a thousands separator. "1,234.56" and "1.234,56" both become 1.234,56. Nothing is dropped silently. |
| W5-03 | Magnitude cap: no number setting (min, max) or value may exceed 999.999.999.999,99 in absolute value. A setting beyond it is a new Bloqueia rule **C-18** "Use um valor de até 999.999.999.999,99."; a typed value beyond it is rejected with the same text. |
| W5-04 | checkConfig: a min or max that is not a finite number (text, NaN, Infinity) gives the Bloqueia message **C-19** "Informe um número válido." on that setting, instead of C-1…C-4. |
| W5-05 | Text min length is compared against the trimmed value; a value that is only whitespace counts as empty for "Obrigatório". |
| W5-06 | Date validation rejects a month outside 1–12 (and a day outside the month, as today). |
| W5-07 | One message per problem: when a Bloqueia rule fires, the Aviso it implies is not shown (C-17 suppresses C-2 for the same date-range; C-1 suppresses C-8 for the same text length pair). |

### 5.12 Deep-review W6 rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W6, `cross-cutting/prototype-v3-deep-review/findings/W6-layout-critique.md`). Admin density (W6-01, W6-02) is open as decision W6-D1 and is not changed here. W6-05 and W6-07 apply the reviewer's "unify" option; decision W6-D2 can revert them.

| W6 ID | Rule |
|-------|------|
| W6-03 | Admin Configurações: the first content block shares the h1's left edge (no extra inset) at every width. |
| W6-04 | Admin grids use `minmax(0,1fr)` columns; values such as e-mail addresses wrap only at natural break points (`overflow-wrap:anywhere` as a last resort only). |
| W6-05 | Public sibling pages (S02, S03, S04, S06, S07): the gap from the h1 to the first block is `--s4` (16) at every width. |
| W6-06 | Home hero h1 uses `text-wrap:balance` (no orphaned word); the subtitle sits `--s3` below the h1. |
| W6-07 | Hero top and bottom padding are equal at every width (`--s7` on compact/medium, `--s8` from 960 px). |
| W6-08 | The footer-meta divider spans the `.wrap` content width, aligned to the content edges at every width. |
| W6-09 | Footer contact rows: every row (Endereço included) has the same label-to-value offset; row height follows the 48 px target plus one line, no taller than the nav rows need. |
| W6-10 | The FAB clearance under the footer is painted in the footer surface colour (no cream stripe); no gap between the last home band and the footer. |
| W6-11 | S06: `.alert-info` takes the form's full width; at medium width the name field stacks above the profile radios. |
| W6-12 | Admin shell: the rail spans the full page height; no stray underline in admin tables; the first block aligns with the h1 to the pixel. |

### 5.13 Deep-review W7 copy rules (2026-12-02)

> **Spec updated 2026-12-02** (deep review W7, `cross-cutting/prototype-v3-deep-review/findings/W7-copy.md`). W7-03 (consent checkbox wording), W7-06 ("oferta" vs "colaboração") and W7-14 (CSV warning) are open as D17–D19 and are not changed here. W7-12 aligns the help text with the enforced rule; D20 can change the rule instead.

| W7 ID | Rule (exact pt-BR strings) |
|-------|------|
| W7-01 | Signup hint: "Depois de enviar, a equipe do PROAME entra em contato pelo telefone ou pelo e-mail que você informar." Success: "Recebemos a sua inscrição em {projeto}. A equipe do PROAME entra em contato pelo telefone ou pelo e-mail que você informou." |
| W7-02 | "Publicar nova versão" of the term opens a confirmation dialog: title "Publicar a versão {N} do termo?"; body "As próximas inscrições passam a aceitar este texto. As inscrições antigas continuam ligadas à versão em que foram aceitas."; buttons "Publicar versão" (primary) / "Voltar à edição". The toast and audit entry happen only after "Publicar versão". |
| W7-04 | One name for the term: "Termo de uso dos dados pessoais", in the term-help dialog title (S05) and the admin section title. The W7-02 publish-confirmation title keeps "Publicar a versão {N} do termo?" ("termo" is the short form there, since the section title is on screen behind it); page help "leia o termo de uso dos dados pessoais"; audit "Termo de uso dos dados publicado: versão {N}". |
| W7-05 | Field label "CadÚnico"; help "Número do NIS no Cadastro Único do governo. Se não souber, procure o CRAS (Centro de Referência de Assistência Social) do seu bairro."; builder field-type label "Número NIS (CadÚnico)". |
| W7-07 | `errorSummary` takes a heading. Signup: "Não conseguimos enviar sua inscrição. Confira os campos marcados e tente de novo." Collaboration form: "Não conseguimos enviar sua colaboração. Confira os campos marcados e tente de novo." Admin forms: "Não foi possível salvar. Confira os campos marcados e tente de novo." |
| W7-08 | Login code: empty "Digite o código de 6 números."; wrong format "O código tem 6 números. Confira o aplicativo e digite de novo." |
| W7-09 | Project not found: below the h1, "O endereço não existe ou o projeto saiu do ar. Veja os projetos que estão abertos." and the CTA "Ver projetos". |
| W7-10 | Closed signup: "Inscrições encerradas. Este projeto não recebe mais inscrições. Veja outros projetos com inscrições abertas." with the link "Ver projetos". |
| W7-11 | S04 intro: "Cursos, esportes e outras atividades do PROAME. Veja as datas e faça a sua inscrição." |
| W7-12 | Administradores help: "Mantenha pelo menos um Root ativo. Root: administrador com acesso total, inclusive a Configurações." |
| W7-13 | "Restaurar dados de exemplo?" dialog: cancel button "Manter meus dados" instead of "Cancelar". Form sheets (e.g. "Conceder acesso") keep "Cancelar". |

### 5.14 Deep-review W8 accessibility rules (2026-12-02)
Source: `Docs/Management/cross-cutting/prototype-v3-deep-review/findings/W8-accessibility.md`.

| ID | Rule |
|---|---|
| W8-01 | A toast with an action (e.g. "Desfazer") moves focus to that action button when it appears. Escape dismisses it and returns focus to the element that was focused before. The toast stays persistent until it is acted on or dismissed. An action toast is always persistent, whatever duration the caller passes (W9-06). |
| W8-02 | `#toast` is always in the DOM as an `aria-live="polite"` region (never `hidden`). It is shown and hidden with a CSS class. To announce a message, clear the text first, then set the new text about 100 ms later, so a repeated or replacing message is announced again. |
| W8-03 | Auto-hiding toasts and snackbars show for at least 5 s. The timer pauses while the pointer is over the toast or focus is inside it. A persistent or action toast has a close button labelled "Fechar". |
| W8-04 | The error summary keeps receiving focus but has no `role=alert`. It is `role="group"` with `aria-labelledby` pointing to its heading, so it is announced once. |
| W8-05 | A required radio group has `aria-required="true"`. When it fails validation it also gets `aria-invalid="true"`, which is removed once it is valid. |
| W8-06 | The signup Endereço field has `autocomplete="street-address"`. The CadÚnico/NIS field has no autocomplete token. |
| W8-07 | Project card titles on S04 Projetos are `h2` elements with the current card-title styling, so there is no skipped heading level after the `h1`. |
| W8-08 | Each rules section in the project editor has a unique accessible name that includes its field label. |
| W8-09 | Prototype-only: the page has `scroll-padding-bottom` equal to the Protótipo button height + 16 px, so focused elements scroll clear of it. The toast sits above the button. This is not needed in the product. |

## 6. Layout direction

The identity is fixed by the manual; this section only decides arrangement and hierarchy.

### 6.1 Two modes

| | Persuade (public) | Operate (admin) |
|---|-------------------|-----------------|
| Goal | convince a beneficiary or collaborator to act | let one person finish routine tasks quickly and safely |
| Grid | 12 columns, `--wrap` 1200, gutters 12/24 | left rail 256 + content max 1200; content uses a 12 col grid with 1-2 columns of forms |
| Density | generous: section padding `--s7` to `--s8` (48-64), card padding `--s5` (24) | compact: section gap `--s5` (24), card padding `--s4` (16), table rows 56 px |
| Type | H1 large serif; body 16; line length <= 65ch | page title (`h1` element) set at the `--fs-h3` size (usage rule, 5.2) so it does not dominate; body 16; table text 14-16 |
| Components | hero, cards, chips, galleries, long forms in one column | tables, filters, stats tiles, dialogs, side-by-side fields |
| Images | photo slots 16:9 | none except project photo manager |

Decided: D14 (Helder, 2026-12-02): the code follows §6.1 (admin h1 at `--fs-h3`, card padding `--s4`).
| Interactive target | >= 48 px | >= 48 px (density is spacing, not smaller controls) |

### 6.2 Page patterns

- S01: hero (H1 + mission card + two CTAs, left-aligned), services as a 4-up card grid (2-up medium, 1-up compact), next projects (3 cards, newest first), tonal full-bleed band with the collaboration CTA.
- S02, S03: a reading column of 65ch with a services list; S03 cards link to S04 filtered by type when one exists.
- S04: filter row of chips (Tipo, Data, Foto) above the count and card grid; chips wrap; count is a polite live region.
- S05: two columns >= 960 (text + gallery | form), single column below with the form first on compact (the action is the reason for the visit).
- S06: *(round 2, R2-H4)* no offer cards; the form spans the container on 1280 px, single column on 390 px.
- S07: a list of editais, each a row with title, date, size and the download button; a plain-language intro.
- Forms: single column, label above input, help text under the label, error under the field, 24 px between fields, submit left-aligned.
- Admin tables reflow into blocks under 600 px with `DataLabel`-style labels. Row actions use a text button, not an icon-only button.

### 6.3 Components mapped to MudBlazor

Names checked against the MudBlazor MCP `list_components` (served version 9.5.0; the manifest in `Directory.Packages.props` pins 9.14.0, so every parameter is re-verified against 9.14.0 in the Razor port). `MudTable` breakpoint reflow was confirmed with `get_component_parameters MudTableBase`.

| Prototype component | MudBlazor | Notes |
|---------------------|-----------|-------|
| Header, admin top bar | `MudAppBar` | |
| Burger drawer, admin rail | `MudDrawer` (Temporary / Persistent) inside `MudLayout` | focus trap: `MudFocusTrap` is available |
| Nav items and groups | `MudNavMenu`, `MudNavLink`, `MudNavGroup` | `Match` for `aria-current` |
| Adaptive nav | `MudBreakpointProvider` | reports the breakpoint only; it does **not** measure whether 6 items fit as v2 `fitNav` does. The port therefore fixes the rule per breakpoint (burger below 960, inline from 960); the "measured at 768" behaviour in 2.3 is prototype-only |
| Page container | `MudMainContent`, `MudStack`, `MudGrid` + `MudItem` | **MudBlazor MCP check (v9.5.0): `MudContainer` is not found** (`search_components` returns no container component of that name, `get_component_detail` errors "not found"). Decision: a theme-owned wrapper `div` with `max-width: var(--wrap)` and the manual grid gutters; re-check `MudContainer` on 9.14.0 only if the port wants its presets |
| Buttons | `MudButton` (Filled / Outlined / Text), `MudIconButton` | lime only on `Filled` |
| Text field, textarea | `MudTextField` (`Variant.Outlined`, `Lines`) | `HelperText`, `Error`, `ErrorText`, `Required` |
| Number | `MudNumericField` | |
| Select, option list | `MudSelect` + `MudSelectItem` | |
| Checkbox, switch, radios | `MudCheckBox`, `MudSwitch`, `MudRadioGroup` + `MudRadio` | |
| Date, time | `MudDatePicker`, `MudTimePicker` | **no datetime picker**: "Intervalo de datas e horas" is two `MudDatePicker` + two `MudTimePicker`. `MudDateRangePicker` covers dates only |
| Phone / CEP / NIS mask | `MudTextField<string>` with `Mask="@PatternMask"` (R3-6; `MudMask` avoided) | |
| Form and validation | `MudForm` | summary built by a shared component, not per page |
| File | `MudFileUpload` | size cap checked in the service, shown in the UI |
| Chips | `MudChip` + `MudChipSet` | neutral by default; selected uses `Tertiary` |
| Cards, panels | `MudCard` family, `MudPaper` (`Outlined`, `Elevation=0`) | no shadow |
| Tables | `MudTable` (`Breakpoint`, `MudTd DataLabel`) | `MudDataGrid` is unnecessary at this size |
| Dialogs | `MudDialog` via `IDialogService`; confirmations `MudMessageBox` | never native dialogs |
| Toasts | `MudSnackbarProvider` + `ISnackbar` | Needs a custom `ToastHost` (or snackbar Action + `RequireInteraction`/`ShowCloseIcon`/`VisibleStateDuration >= 5000`); hover/focus pause and re-announce of identical text are not built in; verify on 9.14.0 (W9-16). |
| Inline alerts | `MudAlert` (`Severity`) | icon plus word always |
| Skeletons, progress | `MudSkeleton`, `MudProgressLinear` | |
| FAQ | `MudExpansionPanels`, `MudExpansionPanel` | |
| Breadcrumb | `MudBreadcrumbs` | |
| Image, gallery | `MudImage`, `MudCarousel` (optional) | alt text required |
| Links | `MudLink` | |
| Tooltip | `MudTooltip` | never the only carrier of meaning |
| Stat tiles | `MudCard` + `MudText` | |

Shared components to build once in the RCL (no per-page versions): list base with loading/empty/error, `ErrorSummary`, `ContactBlock` (links + copy buttons), `ConfirmDialog`, `FieldRenderer` (10 types). Creating them is a new-component task (no consumers yet); once two pages bind to one it becomes governed per `component-change-governance.md`.

## 7. Copy (pt-BR)

Tone: "você", sentence case, plain words, short sentences, no jargon, no exclamation marks in errors. Explain "edital" on first use. Errors say what happened and what to do, and never rely on colour. Same name for the same thing everywhere (a button "Salvar projeto" produces the toast "Projeto salvo."). Strings in `{}` are values.

### 7.1 Global

| Element | Copy |
|---------|------|
| Skip link | Ir para o conteúdo |
| Burger (open / close) | Abrir menu / Fechar menu |
| Theme menu button (§10.1) | Tema: {Automático, Claro, Escuro} |
| New-tab note (sr-only) | (abre em nova aba) |
| Required legend | Campos com * são obrigatórios. |
| Optional suffix | (opcional) |
| Copy button name | Copiar {telefone, WhatsApp, e-mail} |
| Copy success (toast and live region) | {Telefone} copiado. |
| Copy failure | Não foi possível copiar. Selecione o texto e copie. |
| Prototype note | Protótipo com dados fictícios. Nada é enviado: tudo fica só neste navegador. |
| Loading | Carregando… |
| List error | Não foi possível carregar a lista. Tente de novo. (button: Tentar de novo) |
| 404 title / body | Página não encontrada / O endereço não existe ou foi trocado. Volte ao início ou veja os projetos. |
| 404 buttons | Ir para o início / Ver projetos |

### 7.2 Footer

| Element | Copy |
|---------|------|
| Contact heading | Contato |
| Labels | Endereço, Telefone, WhatsApp, E-mail, Instagram, YouTube |
| Map link | Ver no mapa |
| Nav heading | Social icon names | Instagram do PROAME (abre em nova aba); YouTube do PROAME (abre em nova aba) |
| Admin link | Área do administrador |
| Accent group | Cor de destaque: Opção A (roxo), Opção B (azul-violeta), Opção C (âmbar) |
| Heading font group | Fonte dos títulos: Opção A (Fraunces), Opção B (Source Serif 4) |
| Frame option | Ver em moldura de celular |
| Release | Versão {n} · Ver novidades (n from `releases[0]`) |
| Prototype notice | none in the footer (the Protótipo panel carries "Protótipo com dados fictícios") <!-- spec updated 2026-12-03: footer rework --> |

### 7.3 Signup (S05) and collaborator offer (S06)

| Element | Copy |
|---------|------|
| Form heading (S05) | Inscrição |
| Base-field helps | Nome: nome completo. Endereço: rua, número e bairro. Telefone: com DDD, por exemplo (61) 99999-9999. CadÚnico: Número do Cadastro Único (governo). Se não souber, procure o CRAS. |
| Consent label | Concordo que o PROAME use meus dados (nome, endereço, telefone, e-mail e número do CadÚnico) só para organizar a minha inscrição e falar comigo. Posso pedir a remoção a qualquer momento. *(D17; final wording to be confirmed by PROAME's lawyer)* |
| Term link | Ler o termo completo (versão {2}) |
| Term dialog title / subtitle | Termo de uso dos dados pessoais / Versão {2}, de {20/11/2026} |
| Term dialog body | O PROAME usa os seus dados só para organizar o projeto e falar com você. (1) Quais dados: nome, endereço, telefone, número do CadÚnico e as respostas do formulário. (2) Para quê: confirmar a sua vaga, avisar sobre datas e entrar em contato, inclusive por WhatsApp. (3) Quem vê: apenas pessoas autorizadas da equipe do PROAME. Não vendemos nem repassamos os seus dados. (4) Por quanto tempo: enquanto o projeto durar e pelo prazo que a lei pedir. (5) Seus direitos: você pode pedir para ver, corrigir ou apagar os seus dados a qualquer momento, pelo e-mail {contato@proame.org}. |
| Term dialog note | Texto de exemplo do protótipo. O texto jurídico final será revisado pelo PROAME. |
| Term dialog button | Fechar |
| Lawyer warning (D17) | Aviso: texto pendente de revisão jurídica. O advogado do PROAME precisa revisar este texto antes do lançamento. |
| Turnstile heading | Verificação de segurança |
| Turnstile text | Aqui aparece a verificação anti-robô (Cloudflare Turnstile). No protótipo ela já vem concluída. |
| Turnstile error | Não foi possível confirmar que você não é um robô. Tente de novo. |
| Submit | Enviar inscrição / Enviar minha colaboração |
| Error summary title | Confira os campos marcados |
| Error summary intro | Corrija os itens abaixo para enviar. |
| Summary item | {Rótulo}: {mensagem} |
| Field error prefix (icon + word) | Erro: |
| Messages | Preencha este campo. / Informe o telefone com DDD, por exemplo (61) 99999-9999. / Informe um e-mail válido, como nome@exemplo.com. / Informe um número. / Escolha uma opção. / Informe o início e o fim. / O fim deve ser depois do início. / Marque para concordar com o uso dos seus dados. / Complete a verificação de segurança. |
| Signup success | Inscrição enviada. Recebemos a sua inscrição em {projeto}. A equipe do PROAME entra em contato pelo telefone informado. (links: Ver outros projetos, Voltar ao início) |
| Signup closed | Inscrições fechadas. Acompanhe os próximos projetos na página inicial. |
| Offer success | Obrigado por querer colaborar. Recebemos a sua colaboração. A equipe do PROAME entra em contato em breve. |
| Offer fields | Seu nome / Como você se descreve? / Como você quer colaborar? / Telefone / E-mail (opcional) / Quer contar mais? (opcional) |
| Offer card button | *(removed in round 2, R2-H1)* |
| Page help "?" | Ajuda sobre esta página |

Shown on the consent block, term dialog, admin term editor and CSV toast; the real build shows the same warning until backlog item `lawyer-review-consent-legal-texts` is done. The privacy policy link (item `privacy-policy-page-link`) does not exist yet; when added, it carries the same warning.

### 7.4 Projetos (S04) and Transparência (S07)

| Element | Copy |
|---------|------|
| Filter groups | Tipo / Data / Foto |
| Count (polite) | {n} projetos encontrados (singular: 1 projeto encontrado) |
| Empty | Nenhum projeto com esses filtros. Limpe os filtros para ver todos. (button: Limpar filtros) |
| Transparência intro | Aqui ficam os editais do PROAME. Edital é um documento público com as regras de um projeto ou de uma seleção. |
| Download button | Baixar edital {título} |
| Download file info | PDF, {1,2} MB |
| Download toast | Download iniciado. No protótipo o arquivo é de exemplo. |
| Empty | Nenhum edital publicado no momento. Volte em breve. |

### 7.5 Admin: login and shell

| Element | Copy |
|---------|------|
| Step 1 title | Entrar na área do administrador |
| Step 1 fields / button | E-mail / Senha / Continuar |
| Step 1 error | E-mail ou senha incorretos. Confira os dados e tente de novo. |
| Step 2 title / help | Verificação em duas etapas / Digite o código de 6 dígitos do aplicativo autenticador. |
| Step 2 field / buttons | Código de verificação (6 dígitos) / Entrar, Voltar; toggle: Usar código de recuperação / Usar código do aplicativo; recovery field: Código de recuperação |
| Step 2 error | Código incorreto. Confira o aplicativo e tente de novo. |
| Recovery help | Perdeu o acesso ao aplicativo? Use um código de recuperação. |
| Prototype hint | Dados de exemplo: Root ana@exemplo.org, Admin pedro@exemplo.org; qualquer código é aceito. |
| Gate message | Entre para acessar a área do administrador. |
| Logout toast | Você saiu da área do administrador. |
| Logout button | Sair |

### 7.6 Admin: Painel, Páginas e contato, Ofertas, Auditoria, Ajuda

| Element | Copy |
|---------|------|
| Tiles | Novas inscrições / Novas ofertas / Editais publicados / Projetos publicados |
| Recent empty | Nada por aqui ainda. Quando alguém se inscrever, aparece neste quadro. |
| Restore dialog | Restaurar dados de exemplo? / Isso apaga o que você mudou neste navegador e volta aos dados de exemplo. / Restaurar dados, Cancelar |
| Páginas fieldsets | Página inicial / Quem somos / Serviços / Contato |
| Page fields | Título principal / Texto de apresentação / Missão / Texto / Endereço / Telefone / WhatsApp / E-mail / Instagram / YouTube |
| Test link | Testar link (abre em nova aba) |
| Save | Salvar páginas -> toast "Páginas salvas." |
| Ofertas empty | Nenhuma oferta recebida ainda. Quando alguém preencher “Como posso colaborar”, ela aparece aqui. |
| Auditoria columns / empty | Quando, Quem, O que / Nenhuma ação registrada ainda. |
| Ajuda | Perguntas frequentes. Cada resposta abre ao clicar na pergunta. |

### 7.7 Admin: Projetos, field builder

| Element | Copy |
|---------|------|
| Titles | Novo projeto / Editar projeto |
| New button | Novo projeto |
| Fields | Título / Descrição / Tipo de projeto / Início / Fim / Fotos / Receber inscrições / Publicar no site |
| Description help | Separe os parágrafos com uma linha em branco. |
| Remove photo | Remover foto {descrição} |
| Photo help | Cada foto pode ter até 1 MB e cada projeto, até 6 fotos. Descreva a foto para quem usa leitor de tela. |
| Photo count over cap | Este projeto já tem 6 fotos, que é o máximo. Remova uma foto para adicionar outra. |
| Photo over 1 MB | A foto “{nome}” tem {2,4} MB e o limite é 1 MB. Escolha uma foto menor. |
| New type button / dialog | Novo tipo / Novo tipo de projeto, field "Nome do tipo", help "Exemplos: Curso, Esporte, Dança.", buttons Criar tipo / Cancelar |
| New type errors | Informe o nome do tipo. / Já existe um tipo com esse nome. |
| Builder heading | Campos do formulário de inscrição |
| Builder intro | Nome, Endereço, Telefone e CadÚnico sempre aparecem e não podem ser removidos. |
| Locked badge | Fixo |
| Add field | Adicionar campo |
| Field settings | Rótulo do campo / Tipo de campo / Campo obrigatório / Texto de ajuda (opcional) / Opções (uma por linha) |
| Type names | Texto / Texto longo / Número / Data / Hora / E-mail / Telefone / Seleção (lista) / Sim/não (caixa de seleção) / Intervalo de datas e horas |
| Reorder | Subir / Descer |
| Remove | Remover |
| Remove dialog | Remover o campo “{rótulo}”? / Quem já se inscreveu mantém as respostas dadas a este campo. As próximas inscrições não terão esse campo. / Remover campo, Manter campo |
| Builder errors | Dê um nome ao campo. / Informe pelo menos 2 opções. |
| Preview heading / note | Prévia do formulário / É assim que o formulário aparece no site. |
| Save / toasts | Salvar projeto / Projeto salvo. / Projeto criado. |
| Project list empty | Nenhum projeto criado. Crie o primeiro para abrir inscrições. (button: Novo projeto) |

### 7.8 Admin: Inscrições

| Element | Copy |
|---------|------|
| Filters | Projeto (Todos os projetos) / Status / Buscar por nome |
| Count | {n} inscrições (singular: 1 inscrição) |
| CadÚnico note | O CadÚnico aparece parcialmente na lista. O arquivo CSV traz o número completo. |
| CSV button / help | Baixar CSV / O arquivo traz os dados completos, inclusive o CadÚnico. Guarde com cuidado. |
| CSV toast | Arquivo baixado: inscricoes-proame-exemplo.csv. Ele tem dados pessoais completos. Guarde com cuidado e não compartilhe. |
| Empty | Nenhuma inscrição encontrada. Tente limpar os filtros. (button: Limpar filtros) |
| Detail dialog | Inscrição de {nome} / Termo aceito: versão {2} / Status / Salvar status, Fechar / CadÚnico: {***.***.789}, Mostrar CadÚnico completo (logged) |
| Status toast | Status atualizado. |

### 7.9 Admin: Editais

| Element | Copy |
|---------|------|
| Fields | Número (ph: Ex.: 004/2026) / Título do edital / Data de publicação / Prazo (opcional) / Situação (Rascunho, Publicado, Arquivado) / Arquivo PDF |
| File help | Somente PDF, até {2} MB. O arquivo é publicado exatamente como você enviou, sem compressão. |
| Wrong type | O arquivo precisa ser um PDF. |
| Over-cap dialog | Arquivo acima de {2} MB / O arquivo “{nome}” tem {3,1} MB e o limite é {2} MB. Reduza o PDF ou peça a um administrador Root para aumentar o limite em Configurações. / Escolher outro arquivo, Fechar |
| Hash line | Impressão digital (SHA-256): {a3f1c9…} |
| Upload toast | Edital enviado. Ele ainda não está publicado. |
| Publish switch | Publicado no site |
| Archive | Arquivar / toast: Edital arquivado. Ele saiu do site. |
| Public row meta (S07) | Edital {número} · Publicado em {data} · Prazo: {data} |
| Delete dialog | Excluir o edital “{título}”? / Ele sai do site e ninguém mais poderá baixar. Esta ação não pode ser desfeita. / Excluir edital, Manter edital |
| Empty | Nenhum edital enviado. Envie o primeiro PDF acima. |

### 7.10 Admin: Administradores and Configurações

| Element | Copy |
|---------|------|
| Table columns | Nome / Perfil / Duas etapas / Situação / Último acesso / Root até |
| 2FA state | Ativa / Inativa (icon + word) |
| Temp Root button | Dar acesso Root temporário |
| Temp Root dialog | Acesso Root temporário / Root controla tudo, inclusive Configurações. O acesso volta ao normal na data escolhida. / Administrador, Até quando / Conceder acesso, Cancelar |
| Date error | Escolha uma data futura. |
| Last-Root guard | Deve haver pelo menos um Root ativo. Defina outro Root antes de alterar este. |
| One-Root warning | Há só um Root ativo. Recomendamos ter pelo menos dois, para não perder o acesso. |
| Deactivate dialog | Desativar {nome}? / A pessoa não consegue mais entrar. Você pode reativar depois. / Desativar, Manter ativo |
| Config non-Root | Somente administradores Root podem alterar as configurações. |
| SMTP | E-mail (SMTP) / Servidor / Porta / Usuário / Senha (ph: Senha já salva. Deixe em branco para manter.) / Remetente / Enviar e-mail de teste |
| Term | Termo de uso dos dados (LGPD) / Texto do termo / Cada edição cria uma nova versão. Inscrições antigas continuam ligadas à versão em que foram aceitas. / Publicar nova versão |
| History row | Versão {2}, {20/11/2026}: {nota} |
| Notifications | Avisar por e-mail quando houver: nova inscrição / nova oferta de colaboração / novo edital |
| Cap | Editais / Tamanho máximo do PDF (MB) / Valor entre 1 e 50. |
| Cap error | Informe um valor entre 1 e 50. |
| Save / toast | Salvar configurações / Configurações salvas. |

## 8. Not in v3 and open items

Not in v3.1:

- Real persistence and authentication: everything is in `localStorage`/`sessionStorage`; the real LGPD controls live in the private API.
- A real Turnstile widget, real SMTP, real PDF storage.
- The Razor/MudBlazor port (this prototype feeds `HANDOFF.md` and a later governed theme task; `ProameTheme.cs` is untouched here).

Open items for Helder (none block this spec):

1. **Accent A / B / C** and **heading font Fraunces / Source Serif 4**: decided 2026-12-02 (B and Source Serif 4, §13); the others stay as preview switches.
2. A1 (hash SPA with redirect stubs) and A2 (phone-frame toggle kept, low priority).
3. Legal text of the term dialog is a placeholder; retention period wording needs PROAME review.
4. Edital cap bounds (1-50 MB) are an assumption; the Operate default is 2 MB.
5. Server-side parameter checks: MudBlazor MCP serves 9.5.0 while the manifest pins 9.14.0.
6. Seed project-type colours (`#386663`, `#8a5100` in `data.js`) are hard-coded hex values. v3.1 ignores them and renders type chips neutral; the production model needs no per-type colour.

QA runner (v3.1): the **Playwright MCP** with **axe-core injected at test time**; no file is added to the prototype and no npm dependency exists. The matrix (route x width x mode x accent) is task 5e in `BUILD-TASKS.md`.

Verification of v3.0 (kept for the record): Playwright at 390/768/1280, light and dark: 0 horizontal overflow, 0 console errors, 0 axe violations on the three pages. v3.1 must repeat this on all 21 routes, light and dark, accent A/B/C (task 5e), plus a keyboard-only walk through signup, offer, login and edital upload.

## 9. Review log (Opus spec review, 17 findings)

| # | Finding | Resolution |
|---|---------|------------|
| 1 | Task 5a too large | Split into 5a1 (tokens, fonts, header, nav, drawer, skip link) and 5a2 (footer, helpers, router, redirect stubs); each at most 5 files (`BUILD-TASKS.md`). |
| 2 | Theme red check not observed | Observed on v3.0 @ 7e1a16a: choice does not persist, OS default written without a click; confirmed cause and the not-isolated part recorded in 5.7 and in 5d. |
| 3 | QA runner vs "no dependencies" | Runner is the Playwright MCP with injected axe-core, nothing in served files; `qa.mjs` dropped; new task 5e with explicit coverage (8, `BUILD-TASKS.md`). |
| 4 | Typography vs manual 4.1/8.3 | 5.2 table copied verbatim (`H1Typography`..`H4Typography`, Body2 and Subtitle2 16 px, Subtitle2 500, clamp anchored at 360 px, manual line heights); admin H1 = H3 is a usage rule. |
| 5 | Editais número, prazo, situação | F3, F7, S07/S16 rows, copy 7.9. |
| 6 | Recovery-code toggle | F4, copy 7.5. |
| 7 | Audit actions | New F11. |
| 8 | Pressed 12% | 10%, 5.3. |
| 9 | Error colour wording | `#CC2925` text and fill, `#BA1A1A` hover via `ErrorDarken`, 5.1. |
| 10 | S01 CTA, S05 note | Filled tertiary; `--info` alert, 4.4. |
| 11 | "Ver site" | Admin top bar, 2.3. |
| 12 | Router aliases | 2.2. |
| 13 | X16 and over-cap | X16 row, 4.3 note. |
| 14 | Photo removal | F5, 7.7, 5c2 checklist. |
| 15 | Source Sans 3 preload | 5.5, 5a1. |
| 16 | MudContainer | MCP 9.5.0: not found, wrapper div decided; `MudBreakpointProvider` limitation, 6.3. |
| 17 | Testability | 200% zoom criterion (F10), non-Root demo login (F4), offer `consentVersion` (S06 row), masked CadÚnico reveal logged (F6, F11). |

## 10. Round 2 direction (Helder review a–n, 2026-12-01)

Scope: only the new elements of round 2. The identity above does not change: warm, plain, one accent per screen, flat cards with a 1 px `--line` border, shadows only on menus and dialogs, lime only as a fill with dark ink, colours only from `styles.css` tokens. Each element names its app-target MudBlazor component.

**10.1 Theme menu (R2-A1…A5).** An icon button on the green appbar (`--appbar` / `--appbar-ink`, 48×48) shows the sun, moon or half-circle glyph for the stored choice. Its accessible name states the choice ("Tema: Automático"). The menu is a small `--surface` panel with `--shadow-overlay`, three radio rows (`--r-button`), and the selected row marked by a check and a `--nav-current` background. The icon is a glyph, never a word, so the appbar stays uncluttered. Tokens: `--appbar`, `--appbar-ink`, `--surface`, `--ink`, `--line`, `--nav-current`, `--shadow-overlay`, `--focus-on-appbar`. App target: `MudMenu` with `MudIconButton` activator and `MudMenuItem` rows (`MudRadioGroup` inside the menu body for the checked state).

**10.2 Protótipo button and panel (R2-B1…B3).** A small floating pill at the bottom-left corner, 16 px from the edges, labelled "Protótipo" in `--surface` with a 1 px `--outline` border and `--ink` text. It reads as a tool, not as app chrome. It opens a native `<dialog class="sheet">` (same card treatment as the other dialogs, `--r-dialog`, `--shadow-overlay`). The panel groups its options in `opt-group` fieldsets with a short caption, and the fictitious-data notice sits at the bottom in `--ink-2`. The page reserves bottom padding so the button never covers the last footer line. Tokens: `--surface`, `--outline`, `--ink`, `--ink-2`, `--scrim`, `--shadow-overlay`. App target: not shipped (prototype-only). The equivalent in the app is a `MudDialog` opened from the admin Configurações page, so the panel is a prototype stand-in.

**10.3 Contact rows (R2-C1, C2, D1).** Each row is a flex line: a decorative leading icon in `--ink-2` (`aria-hidden`), the label in `--ink` with the value in `--primary` (text-safe links), and a trailing 48×48 copy button aligned to the right edge. The copy button uses an outlined `--line` border with no fill, and swaps its icon for a check in `--success` for 2 s after copying. Feedback goes to the single polite snackbar in `--ink` / `--bg`. Instagram and YouTube keep their icon and link but no copy button. Tokens: `--ink`, `--ink-2`, `--primary`, `--success`, `--outline`, `--ink` / `--bg` for the snackbar. App target: `MudList` with `MudListItem` rows, `MudIcon` leading, `MudIconButton` trailing, `MudSnackbar` for feedback.

**10.4 Choice cards (R2-H1…H5).** The collaboration choice is a radio group of cards in a grid (two columns from 600 px, one below). Each card is a flat `--surface` panel with a 1 px `--line` border and `--r-card`. The selected card gets a 2 px `--primary` border and a `--primary-container` tint. The accent is never used on the card, so the page keeps one accent group. Keyboard: arrows move between cards, and the focus ring is `--focus`. The "Outro" card has the same treatment. Tokens: `--surface`, `--line`, `--primary`, `--primary-container`, `--on-primary-container`, `--focus`. App target: `MudRadioGroup` with `MudRadio` rows styled as cards, or `MudPaper` cards wrapping `MudRadio`.

**10.5 Empty states (R2-I1…I4).** A flat `--surface` card with `--r-card`, a one-line heading in `--ink`, a short explanation in `--ink-2`, and a single next-step control: a primary button when the next step is an action, or a text link in `--primary` otherwise. The filtered "nothing found" variant adds a "Limpar filtros" outline button. No illustration: the existing offer icon is the only glyph, in `--ink-2`. Tokens: `--surface`, `--line`, `--ink`, `--ink-2`, `--primary`, `--outline`. App target: `MudPaper` card with `MudText`, plus `MudButton`, or a `MudAlert` for the admin lists.

**10.6 Snackbar.** A single `aria-live="polite"` live region, 5 s (W8-03: paused on hover or focus), in the same style as the existing toast (`--ink` fill, `--bg` ink, `--r-button`). It reuses `#toast` rather than adding a second region. App target: `MudSnackbar`.

**10.7 Raw hex exceptions (R2-N3).** Colours come from `styles.css` tokens only. Two raw hex values are the only allowed exceptions outside `styles.css`, both for the browser chrome: `<meta name="theme-color">` = `#166E00` (light) and `#1E201C` (dark), set in the pre-paint script of `index.html` and in `app.js`. Seed data in `data.js` keeps its own placeholder colours (project category and photo caption swatches, e.g. `#386663`, `#8a5100`); they are content, not UI styling, and no other hex literal may appear in `*.js` or `*.html`. <!-- impl decision: seed swatches in data.js treated as content, not styling; Helder to confirm (R2-N3 wording covers only theme-color) -->

**Static head exceptions for the org name (R2-N3).** The organisation name is seeded in `data.js` (`S.org`) and must not be typed in page or component code. The only literal occurrences allowed are static `<head>` strings that the browser shows before scripts run: `index.html` `<title>` and `<meta name="description">`, and the `<title>` of `admin.html` and `projeto.html` (redirect pages). Check with a grep over `v3/*.js` and `v3/*.html`: only these hits may remain outside `data.js`.

**Accessibility and motion.** No new motion beyond the existing `--dur-fast` transitions, and `prefers-reduced-motion` already turns them off. Focus rings use `--focus` (`--focus-on-appbar` on the appbar). Every new control is at least 48×48 except the in-row icon glyphs, which are decorative.

## 11. Round 3 decisions (Helder review 1–10, 2026-12-01)

Source: `Docs/Management/cross-cutting/prototype-v3-round-3-helder-review-1-10/design.md` (R3-1…R3-10). Scope: the new elements only; the identity of section 10 does not change. Each decision names its MudBlazor target.

| ID | Decision in the prototype | MudBlazor target |
|----|---------------------------|------------------|
| R3-1 | One rule for every single-choice list: ≤ 6 options → radio group (radio cards when options have descriptions); > 6 → dropdown with the selected description as helper text. The count is computed at render time (`forms.js` `choiceHtml`). Outro reveals a required "Qual?" field (maxlength 120, error "Informe qual.") right after the Outro option, or below the dropdown; focus does not move. "Quer contar mais?" is always optional and never relabelled. S06 order: Nome, Perfil, Colaboração, Telefone \| E-mail, Quer contar mais?, consent, Enviar. | `MudRadioGroup` + `MudRadio`; radio cards = `MudRadioGroup` with `MudPaper` per option; `MudSelect` + `HelperText`; conditional `MudTextField` |
| R3-2 | Home hero "Quero colaborar" is Filled tertiary again (`btn-accent`), restoring the spec. Protótipo "Cor de destaque" has the help line "Aparece no botão Quero colaborar, nos filtros e nas etiquetas selecionadas." | `MudButton Variant="Filled" Color="Color.Tertiary"` |
| R3-3 | International phone without a checkbox. A value starting with "+" switches the BR mask off: "+" plus up to 15 digits, 8–15 digits valid, error "Telefone internacional incompleto. Use + código do país e o número.". Otherwise BR mask, 10–11 digits. Help on every Telefone field: "Com DDD. Do exterior? Comece com +.". | `MudTextField` (mask chosen from the first character) |
| R3-4 | Org-wide setting "Contato exigido nos formulários" in Configurações › Formulários: Telefone ou e-mail (pelo menos um) (default) · Somente telefone · Somente e-mail · Nenhum. Stored as a plain string in `proame-v4-contact-rule`, read on every validation. Messages on the empty contact fields, from `CONTACT_MSG` in `forms.js`. | `MudRadioGroup<string>` + `MudRadio` in the admin settings form; the rule is an org setting served by the API, and validation runs in the service layer (UI shows the returned field errors). |
| R3-5 | Base block: Nome, Endereço, Telefone, E-mail (new, optional, locked), Cad. Único. Consent text names "telefone e e-mail". Admin select fields get "Incluir opção Outro (com campo Qual?)" (`allowOther`). Dança seed: "Idade" removed (also from the sample submission). | `MudTextField<string>` with `InputType.Email` (E-mail); `MudCheckBox<bool>` for consent and for the field editor "Incluir opção Outro"; the "Qual?" field is a conditional `MudTextField` with `MaxLength=120`. |
| R3-6 | The mask belongs to the field type (Telefone, CEP, NIS). The type picker shows the format: "Telefone — (61) 99999-9999 ou +…", "CEP — 00000-000", "NIS — 000.00000.00-0". No CPF type. Foreign postal codes use "Texto". The comment now says 12 types. | `MudTextField<string>` with `Mask` = `PatternMask` per field type (MudBlazor 9.5.0; `MudMask` avoided — known Blazor Server latency issues). Telefone swaps to no mask when the value starts with "+" (R3-3). |
| R3-7 | Grid steps at the MudBlazor breakpoints. Services: 1 column, then 2 from 960 px. Projects (`.grid-cards.three`): 1, 2 from 600 px, 3 from 960 px. `.grid-cards.four` steps at 960 px instead of 900 px. | `MudGrid` `xs="12" sm="6" md="4"` (projects), `xs="12" md="6"` (services), `xs="12" sm="6" md="3"` (four) |
| R3-8 | **Superseded by R4-1 (AC-R4-1a–e); see §12.** Footer: three top-aligned columns at ≥ 960 px (Marca · Contato · Navegue). 600–959 px: Marca spans both columns, Contato \| Navegue below. Below 600 px: one column. Contact rows: icon top-aligned; copy button inline after the value, named "Copiar telefone", "Copiar e-mail", "Copiar endereço" (tooltip with the same text; "Copiado" for 2 s). Bottom row: "© 2026 PROAME" left, "Versão X · Ver novidades" right, one line from 600 px. The duplicate `2fr 1fr 1fr` rule is removed. | `MudIconButton` + `MudTooltip`; `MudGrid` |
| R3-9 | No contact page or message form. The menu's "Contato" item keeps jumping to `#contato`. WhatsApp is the first contact row. The "Fale com a gente" hints link to `#contato`. | `MudLink` (WhatsApp `https://wa.me/…`, `tel:`, `mailto:`) + `MudIconButton` with `MudTooltip` for copy; "Fale com a gente" hints are `MudLink Href="#contato"`. |
| R3-10 | **Superseded 2026-12-03: the footer no longer repeats the menu.** "Navegue" stays in the footer (doormat navigation); after R3-8 its heading aligns with "Contato". | `MudNavMenu`/`MudNavLink` list inside the footer `MudGrid` column; heading via `MudText Typo.h6` aligned with "Contato". |

**Implementation notes (decided during round 3):**
- <!-- impl decision: Outro is detected by the option value "Outro"; the "Qual?" control is named `<key>_outro` and is answered as an extra row labelled "Qual?". -->
- <!-- impl decision: the "Quer contar mais?" textarea lost its 500-character limit when the Outro relabel was removed; no limit is set now. -->
- <!-- impl decision: the consent text changed (phone and e-mail named), but `consentVersion` was not bumped. Whether this needs a new term version is open for Helder (LGPD). -->
- <!-- impl decision: the service list and the three-column footer are CSS only in the prototype (`.service-list`, `.footer-grid`); in the app they map to `MudGrid` as listed above. -->

## 12. Round 4 decisions (Helder review, 2026-12-02)

Source: `Docs/Management/cross-cutting/prototype-v3-round-4-footer-and-field-types/design.md` (R4-1…R4-2, §3–§5, AC-R4-1a–e to AC-R4-5). The spec is authoritative for values, wording and rules; this section only maps the decisions to the prototype and to MudBlazor. AC-R4-1a–e replaces AC-R3-8 (see the R3-8 row above).

| ID | Decision in the prototype | MudBlazor target |
|----|---------------------------|------------------|
| R4-1 | Footer contact rows: the copy button sits right after the value in the same row, with no border and a 20 px glyph inside a 48 px hit area. The Endereço value is a link to Google Maps that opens in a new tab, with an sr-only "(abre o mapa em nova aba)". The WhatsApp row uses the WhatsApp glyph. Accessible names of the copy buttons are unchanged. | `MudIconButton` + `MudTooltip` (copy); `MudLink` with `Target="_blank"` (Endereço); `MudGrid` for the row layout |
| R4-2 | Single choice gets an "Exibição" setting with three values: Automática (default, the R3-1 count rule), Botões (radios) and Lista (dropdown). A forced Botões on more than 6 options shows the C-12 warning, and the choice applies in the admin preview and on the public form. | `MudRadioGroup` + `MudRadio` (Botões); `MudSelect` (Lista) |

**Field types and settings (summary; the table lives in spec §3):** 16 stored types in four groups (Texto, Números, Datas e horas, Escolha). Each type owns a fixed set of settings, defined once in `TYPE_SETTINGS` in `field-rules.js`. Switching type keeps only the label, help and required flag, plus the same-family limits the spec names. Masks and display formats follow pt-BR.

**Configuration matrix (summary; the table lives in spec §4):** the admin checks each setting live and again on save. Bloqueia rules stop the save; Aviso rules are shown and let it through. The prototype mirrors these checks in `checkConfig`; in the app the API enforces them in the service layer.

**Seeds (summary; spec §5):** `periodo` (both ends required, `lt`), `data_nascimento` (max today), `horario` as a time-range "Horário disponível" (Início required, Fim optional, 07:00–22:00) and the new `pessoas_casa` (integer 1–20, required, LGPD purpose help). Seeds reach the browser through `data.js` only; a browser that saved project edits keeps those edits until "Restaurar dados de exemplo" is used.

> **Spec gap (open):** spec §5 names the LGPD purpose help for `pessoas_casa` but does not give its text. The prototype uses a draft pending Helder's approval. <!-- impl decision: draft help text, to be replaced by the approved wording -->
> **Spec gap (open):** the release label "Rodada 4" is shown in the footer as "Versão Rodada 4". Keep or switch to a semantic version. <!-- impl decision: literal label from the plan; open for Helder -->
> <!-- impl decision: `pessoas_casa` lives on the "Dança" project, where `horario` and `data_nascimento` already are; the spec says only "one project". -->
> <!-- impl decision: no seed-version key exists, so a browser with saved project edits keeps the old `periodo`/`horario` seeds until "Restaurar dados de exemplo" is used. -->

## 13. Decisions D1–D24 (Helder, 2026-12-02)

Source: `Docs/Management/cross-cutting/prototype-v3-deep-review/design.md` §7. Helder took the recommended option on every row. Item: `prototype-v3-decisions-d1-d24-applied`. Manual notes: `visual-identity-manual-brand-guidelines/changes/2026-12-02-deep-review-decisions/README.md`.

| ID | Decision in the prototype | Where |
|----|---------------------------|-------|
| D1 | Accent B ships; `?acento=a` and `?acento=c` stay preview-only | §5.6, `styles.css` |
| D2 | Heading font default Source Serif 4 (`?fonte=b`); Fraunces preview-only | §5.6, `app.js` |
| D3 | Full logo at least 120 px wide everywhere it renders (was 107 px) | `styles.css` |
| D4 | 60-30-10 is measured guidance (about 94/5/0.2); no colour added | manual note only |
| D5 | Body 17 px on phones: `html{font-size:106.25%}` below 600 px; 360 px must not overflow | `styles.css` |
| D6 | Manual §4.1 scale relabelled "rounded steps"; table unchanged | manual note only |
| D7 | This file's §5 is the source of the non-colour tokens; generator scope moves to the real build | §5 |
| D8 | Token names keep their three schemes; the mapping is the §5.2 table (CSS name ↔ manual name ↔ MudTheme property) | §5.2 |
| D9 | No change: manual scale, hex values and M3 roles stand | — |
| D10 | S22 stays reachable from the Protótipo panel only | §2 |
| D11 | S15 Ofertas gets a status (same set and control as S14) and a detail view like S14; seed offer status "Em contato" normalised to "Confirmada" | `pages-admin-inbox.js` |
| D12 | "Dados fictícios" note stays in the base bar only | §2.4 |
| D13 | `filterThreshold` stays 7; the Protótipo panel gets a toggle "Mostrar mais projetos de exemplo" that adds in-memory demo projects (not persisted) so the S04 filters appear; off by default | `app.js`, `data.js` |
| D14 | Admin h1 at `--fs-h3`, admin card padding `--s4` (§6.1) | `styles.css` |
| D15 | Hero gap and padding keep the unified values (§5.12) | — |
| D16 | Configurações info box keeps the MudAlert inset | — |
| D17 | Consent text per §7.3 (plain wording incl. CadÚnico and removal); **PROAME's lawyer confirms the final wording before release**; pt-BR lawyer warning shown (copy table) | `forms.js` |
| D18 | Public form says "colaboração": "Como você quer colaborar" / "Enviar minha colaboração" / "Recebemos a sua colaboração."; admin keeps "Ofertas" | `forms.js`, `pages-public.js` |
| D19 | CSV toast per §7.8 warns that the file holds full personal data | `pages-admin-inbox.js` |
| D20 | One active Root is the rule (already applied, §5.13) | — |
| D21 | Compile-check every mapped MudBlazor API against 9.14.0 at the first `src/` task | `HANDOFF.md`, `BUILD-TASKS.md` |
| D22 | Rounds 1–2 process gaps accepted as historic | — |
| D23 | Pre-release gate in the real build: NVDA + VoiceOver + TalkBack pass on the public forms and the admin inbox | `HANDOFF.md`, `BUILD-TASKS.md` |
| D24 | W4/W6 partial skill reads accepted | — |

## 14. v4 (2026-12-04): what changed from v3

> **Spec updated [2026-12-04]:** v4 is a copy of v3 with the decisions below. v3 stays frozen for comparison.

- **Steps:** the admin project editor is guided in steps (Anterior / Próximo / Salvar), each step validated before moving on. The public subscribe form is a short guided flow with back navigation and the consent step last.
- **Picker:** single-choice fields use a segmented control (keyboard arrows, one tab stop), replacing the radio list.
- **Hero band (F):** full-width band filled with the `--primary` token (`#166E00`, white ink, about 6.4:1 AA). The heading uses Source Serif 4 in the band only. Lime stays a fill with dark ink (`--on-lime`), never text.
- **Green-only accent:** the blue tertiary is removed; `--tertiary` is the green-derived `#4A7A1A` (white ink, 5.1:1 AA). Semantic info notices keep `--info`. These are not brand accents.
- **Editais:** the upload form is one card. The fingerprint line now reads "Código de verificação (SHA-256)".
- **Copy:** fill rules sit under "Avançado". Other admin labels were checked for jargon; "Status" stays because it is common pt-BR admin usage.
- **Reviewer chrome:** the Protótipo pill, restore-sample control and login notes show only with `?revisao=1`. The flag persists in sessionStorage (`proame-v4-revisao`) for the tab session.
- **Storage keys:** all prototype keys carry the `proame-v4-` prefix (theme, font, signups, offers, projects, frame, session, revisao) so they never collide with v3 data.
- **Targets:** footer contact links are at least 44 px tall.
- **Verification:** see `Docs/Benchmark/prototype/ux-review/05-v4-check.md`.

## 14. LGPD review note (2026-12-04)

> **A revisar com o stakeholder e advogado.** Consent bodies, the CadÚnico collection rule (signup only, never Colaborar), retention periods and the term texts are placeholders. Helder (stakeholder) and the PROAME lawyer define them before build. No consent wording changed in this round. See `HANDOFF.md § 11`.
