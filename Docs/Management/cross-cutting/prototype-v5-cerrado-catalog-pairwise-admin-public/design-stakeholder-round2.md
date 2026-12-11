# Prototype v5 — stakeholder round 2

Approved by Helder on 2026-12-10 ("I agree with all points. Avoid the commit of real info/media. Go ahead").
Source notes: `Docs/Chats/202611181100 initial business chat.txt`. Extends `design.md`; where the two differ, this file wins.

## 1. Intent
Close the gap between the stakeholder's notes and v5, and let the NGO record ongoing activities and its history, with admin screens as simple as the existing ones.

## 2. Constraints
- The repository and the Pages site are public. **No real information or media from proame.org**: no downloaded photo or PDF, no real address, phone, social handle or person. Sample texts are original wording about the same kinds of activity. New contact data is visibly fictional ("Endereço de exemplo, Gama - DF", "(61) 90000-0000", "contato@exemplo.org", "@exemplo"). New sample photos reuse `assets/samples/`; sample documents are generated placeholders, as today.
- UI text pt-BR; code and comments English. Existing design system, accessibility bars (AA contrast, 48 px targets, visible focus, no horizontal scroll) and the one-bottom-bar rule (`design.md §7`) apply to every new screen, light and dark, all colour sets.
- Partners are out of scope.
- Saved browser data from the previous version must not break the app (migrate or reseed through the store's existing mechanism).

## 3. Approaches (history and ongoing activities)
| Option | Trade-off |
|---|---|
| Everything is a project | No new screen, but past events need fake projects with signup fields |
| **Separate "Momentos" entry (chosen)** | One small new screen; past and future events share it |
| News/blog with rich text | Flexible, much more to build and maintain |

## 4. Step 1 — menu, contact, forms, texts

### 4.1 Menu and titles
- Top menu: Início · Quem somos · Serviços · Projetos · Colaborar · Transparência · Contato. If it does not fit without wrapping at some width above 720 px, keep the phone pattern up to the width where it fits.
- Phone bottom bar: Início · Projetos · Colaborar · Transparência · **Mais**. "Mais" opens a list with Quem somos, Serviços, Contato; it shows as selected on those pages, closes on choice, Escape or outside tap, and returns focus to its button.
- Page headings carry the stakeholder's phrases: "Quem somos nós", "O que realizamos", "O que temos", "Como posso colaborar", "Transparência". Home keeps its banner.
- Quem somos ends with an "Entre em contato" button to the contact page.

### 4.2 Contact page (`#/contato`)
- Shows address, phone, e-mail, Instagram and YouTube (each hidden when empty), then a form: Nome, E-mail, Telefone, Mensagem, consent checkbox, "Enviar". Success state after sending.
- Admin area "Contato": list of messages (open, mark as answered, delete with confirmation; same pattern as the collaboration offers) and an editor for the intro text, contact data and the form fields.
- Messages are personal data: admin-only, never shown publicly.

### 4.3 Which fields show, which are required
- Contact and collaboration forms: each field has "Mostrar" and "Obrigatório" switches in the admin editor. A hidden field is never required and never validated.
- Defaults — collaboration: help type, Nome, Telefone required; E-mail, observation optional. Contact: Nome, Mensagem required; E-mail, Telefone optional.
- Hiding both Telefone and E-mail shows a warning ("Sem telefone ou e-mail você não consegue responder."), without blocking.
- Admin lists must read well when Nome is absent (fallback "Sem nome").
- Project signup forms: the admin chooses every question and its "Obrigatória" switch; no question is locked or forced by the system.
- The consent checkbox is always shown and required (LGPD). It is the only exception.

### 4.4 Masks (all public forms, applied as the person types)
| Field | Format | Valid when filled |
|---|---|---|
| Telefone | `(00) 00000-0000` or `(00) 0000-0000` | 10–11 digits |
| Telefone starting with `+` | no mask; digits and spaces | 8–15 digits |
| CPF | `000.000.000-00` | 11 digits |
| NIS / CadÚnico | `000.00000.00-0` | 11 digits |
| CEP | `00000-000` | 8 digits |

- Phone fields show the hint "Número de fora do Brasil? Comece com +".
- Editing or pasting in the middle must not throw the cursor to the end or lose digits. Existing CPF check-digit validation, if any, stays.

### 4.5 Help types ("Como posso colaborar")
- Compact single-column choice list (name plus one line) replaces the tiles.
- Built-in "Outro" is always last; the admin can hide it but not delete it. Choosing it reveals "Como você quer ajudar?" (optional). The admin offer list and detail show that text.
- Sample types: Doação em dinheiro, Cesta básica, Alimentos ou lanche, Mão de obra ou serviço, Voluntariado (aulas, monitoria, segurança), Formação.

### 4.6 Samples
- Every sample project with signup asks "CEP e endereço" and "NIS / CadÚnico" (optional), and sample signups carry fictional answers for them.
- Home, Quem somos and O que realizamos texts are rewritten: association supporting families in Gama with food baskets, health and emotional care referrals, courses and help to homeless people; kept by donations and volunteers. Services: cozinha e panificação, bazar solidário, Jiu-Jitsu, musicalização e canto, cuidador de idosos, informática, recepção.

> **Spec updated [2026-12-10]:** builder calls: the help type list is headed "Escolha o tipo de ajuda"; with no phone or e-mail given, success reads "Sua oferta foi registrada."; "Outro" keeps a fixed name with an editable description; its text shows in the admin list type cell and in a "Como quer ajudar" panel on the detail.

## 5. Step 2 — document categories
- Each document has exactly one category. The admin picks one or chooses "Nova categoria" and types it in the same form. Names are unique ignoring case and accents ("Já existe uma categoria com esse nome").
- The admin can rename a category, and delete it only when no document uses it.
- The public Transparência page has filter chips: "Todas" plus categories with published documents; year grouping stays.
- Sample categories: Editais, Termos de parceria, Institucional, Prestação de contas, each with at least one generated sample.
- Admin wording becomes "Documentos"; documents already saved without a category get "Editais".

> **Spec updated [2026-12-10]:** builder calls for §5: the route stays `#/admin/editais`; the category list (rename, delete) sits below the table on "Documentos"; the public chips return to "Todas" on each visit and public items do not repeat the category name; the sample-data round was not raised, so saved data stays.

## 6. Step 3 — continuous activities and Momentos

### 6.1 Projects without a signup form
- Project editor: "Inscrição" is either "Pelo formulário do site" (current behaviour, default) or "Sem formulário", which shows a "Como participar" text (required to publish) and hides the questions (kept, not deleted).
- State without form: ended → past, as today; no end date → "Atividade contínua"; future end date → "Sem inscrição no site". The public page shows "Como participar" and no signup button.
- Sample: Jiu-Jitsu, continuous.

### 6.2 Momentos
- Fields: date (required), title (required), text, up to 6 photos with description, optional project, optional YouTube link, published switch.
- Date today or later reads "Vai acontecer"; earlier reads "Já aconteceu".
- On the Projetos page ("O que temos"), a "Momentos" section sits below the project cards and above "Já realizados": the first 3 published moments in the order below, then a "Ver todos os momentos" link. A "Ver momentos" link with a down arrow, under the intro, scrolls to the section and moves focus to its heading, which stays clear of the top bar; no scroll animation under reduced motion. With no published moment, neither link nor section shows.
- Public `#/momentos`: the full list, with a link back to "O que temos"; the menu keeps Projetos selected. Upcoming first (soonest first), then past (newest first). A project page lists its own published moments.
> **Spec updated [2026-12-10]:** approved by Helder; replaces the "Projetos | Momentos" tabs.
- YouTube is a plain link opening in a new tab: no embed and no request to other sites. Only `https://` YouTube addresses are accepted.
- Admin area "Momentos": list and editor, same patterns as projects. Deleting a project keeps its moments, without the link.
- Page editor gains a block type "Momentos" showing the latest 3 published moments (hidden when none); the sample Home has one.
- Samples: at least two past and one upcoming, fictional.
> **Spec updated [2026-12-10]:** builder calls: stored as `signup.noForm` + `signup.howToJoin`; a published project cannot be saved without "Como participar"; a moment needs date, title and, if filled, a valid video link to be saved, and photo descriptions once published; the editor has a "published" switch and one "Salvar"; no delete action for moments; the signup address of a project without form says "Sem inscrição no site".

## 7. Verification
- New `checks/round2-checks.js`, one section per step, covering each rule in §4–§6, in the style of the existing pair checks.
- All existing check sections still pass. An existing assertion may change only where this file changes the behaviour; each such change is listed in the task log.
- Screens checked at 360, 390, 768 and 1280 px, light and dark.

## 8. Clarifications from spec review (builder-level calls)
1. §6.1 replaces the "Receber inscrições" switch of `design.md §5.1` with a three-way choice: "Abertas pelo site" (switch on), "Encerradas" (switch off, today's behaviour) and "Sem formulário". The state names in §6.1 apply only to "Sem formulário".
2. One-bottom-bar table (`design.md §7`): the destinations row now means the five items of §4.1. Contato behaves like Colaborar: destinations bar stays, "Enviar" sits at the end of the form. Momentos is a browsing page. The "Mais" list is a popup above the bar, not a second bar. New admin editors follow the admin editor row.
3. Top menu: bottom bar up to the largest width at which the seven items would wrap; the builder measures it, records the number in the task log and uses that one breakpoint. At 1280 px the top menu must show.
4. CPF: 11 digits and, where v5 already checks the check digits, those too. The table states the length rule only.
5. A failed save (browser storage full) shows the same message the project editor shows today, and keeps the person's input. Moment photos require a description, as project photos do. "Latest 3" means the three newest by moment date, upcoming ones included.
6. Saved data from before this round: projects keep their signup switch; collaboration config gains "Outro" (shown) and the §4.3 default switches; missing contact, category and moment data is seeded. The sample-content rewrite may simply reseed.
7. Every date rule honours the existing `?hoje=AAAA-MM-DD` override.
8. "CEP e endereço" stays one question: the CEP mask and 8-digit rule apply to its CEP part, under that question's single "Obrigatória" switch. NIS is a separate question.

## 9. Left for later (only if asked)
Media library, photo cropping, video upload, rich text, social feeds, multiple tags per document, custom extra fields on contact and collaboration forms.
