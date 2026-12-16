# Design — long forms and the toolbar on form pages (v5)

Date: 2026-12-11. Approved in advance by Helder; details marked *(my call)* were decided by Claude.
Paths: `V` = `Docs/Benchmark/prototype/v5/`.

## Intent
Admin editors (project, institutional pages, Colaborar page) are too tall, and the public Colaborar and Contato forms are filled in while the navigation bar is still showing. Goal: short pages, and the right bottom bar for each kind of page.

## Goals
- Every long admin editor is an overview of sections; each section is a short page.
- A page where someone types and sends shows a toolbar with its actions, never the navigation bar.
- Primary public pages keep the navigation bar.

## Non-goals
- No numbered wizard, no collapsible sections.
- No change to data shapes, validation rules or texts of fields.
- No steps on the public forms (about 5 fields); the signup flow stays one question per screen.

## Anti-goals
- A navigation bar and a toolbar on screen together.
- A toolbar that covers a field or its error.
- Typed text lost without a question.

## Evidence
- MD3 (m3.material.io, toolbars): do not show a toolbar and a navigation bar together; floating toolbar has at least 16 dp margin, is only as wide as its items, and emphasises one action.
- GOV.UK Design System: split long forms into pages; a task list shows each section with its status.

## Approaches
| Approach | Trade-off | Verdict |
|---|---|---|
| Numbered wizard | Good for a first creation, bad for editing one field later | Rejected |
| Collapsible sections on one page | Page stays long when open; hides content and errors | Rejected |
| Section list, one page per section | One more tap; each page short and saved on its own | **Chosen** |

## Floating toolbar
- One style for `.ed-bar` (admin) and `.p-sticky` (public), both below 840 px.
- 16 px from the window edges (plus the safe area), centred, only as wide as its buttons, one filled button.
- The page gets bottom padding and fields get `scroll-margin-bottom`, so nothing hides behind it.
- Public pages with a `.p-sticky` hide `.app-bnav` below 840 px (`:has()`).
- At 840 px and wider: buttons stay inline in the page, as today.
- Existing CSS changes with it: the public `.p-sticky` fixed and nav-hiding rules apply in the 839 px block (MD3 window classes, Helder, 2026-12-12); both bars lose their full width (`left:0; right:0`) and `flex:1` on their buttons.

## Public pages
| Route | Content | Bottom (below 840 px) |
|---|---|---|
| `#/colaborar` | h1, intro, one link per shown help type (label + description), Pix data when the "dinheiro" type is shown and Pix is filled | navigation bar |
| `#/colaborar/oferta/:tipo` | back link, the form with `:tipo` preselected (still changeable; unknown id = none selected) | "Cancelar · Enviar oferta" |
| `#/contato` | h1, intro, contact data, button "Enviar mensagem" | navigation bar |
| `#/contato/mensagem` | back link, the message form | "Cancelar · Enviar" |

- "Cancelar" and the back link go to the primary page. If anything was typed, ask "Sair sem enviar?" first. "Typed" means any field, checkbox or selection that differs from the form's initial values (a preselected type is an initial value).
- After sending, the thank-you view replaces the form on the same route, with no toolbar and with the navigation bar; leaving asks nothing.
- On the signup flow and the open project page, the existing `.p-sticky` takes the same style.

> **Spec updated [2026-12-11]:** when the help-type question is off (no types to list), `#/colaborar` shows one button "Fazer uma oferta" to `#/colaborar/oferta/livre`. <!-- impl decision: the form must stay reachable without type links -->

## Admin section list
- Overview: one row per section — title, short summary, and what is missing when something is. The whole row is a link. MudBlazor mapping: `MudList` with `MudListItem Href`; toolbar: own-styled `MudPaper` + `MudToolBar` (no `MudStepper`).
- A section page: back link, h1, its fields, "Cancelar" and "Salvar" (inline when wide, toolbar on phone).
- A section page loads the stored object, edits a copy, validates and saves only its own part, then returns to the overview with a toast. Errors that belong to other sections do not block it.
- Leaving a changed section asks "Sair sem salvar?" (`setLeaveGuard`).
- An unknown section key shows the overview.
- Section routes are registered before the `:id` routes.

### Página Colaborar — `#/admin/ofertas/pagina/:secao`
| Key | Section |
|---|---|
| `texto` | Texto de abertura |
| `tipos` | Tipos de ajuda |
| `campos` | Campos do formulário |
| `pix` | Dados para doação em dinheiro |

> **Spec updated [2026-12-11]:** the "at least one type shown" error blocks saving in `tipos` and in `campos`, because the help-type question lives in `campos`. <!-- impl decision: either section can leave the question on with no type -->

### Pages (Início, Quem somos, O que realizamos) — `#/admin/paginas/:id/:bloco`
- Rows: "Título da página" (key `_titulo`) and one per block (key = block id), named by the block type with its first text as summary.
- Move and remove (with "Desfazer") act at once on the stored page *(my call)*.
- Adding a block with no fields (projetos, momentos) also acts at once; these have no section page.
- Adding a block that has fields opens `#/admin/paginas/:id/novo/:tipo`; the block is stored only when saved.
- "Ver no site" stays on the overview.

> **Spec updated [2026-12-11]:** a block with no fields has no link; its explanation is the row summary. A new block gets its id when saved, and its page opens with focus on the h1. <!-- impl decision: nothing is stored before "Salvar" -->

### Project — `#/admin/projetos/:id/:secao`
| Tab | Key | Section | Fields |
|---|---|---|---|
| Projeto | `dados` | Nome e descrição | title, type (with "Novo tipo"), description, audience |
| Projeto | `datas` | Datas e local | when, where, start, end |
| Projeto | `fotos` | Fotos | photos and their descriptions |
| Inscrição | `inscricao` | Como se inscrever | mode, how to join, or vacancies, deadline, before |
| Inscrição | `depois` | Depois do envio | steps |
| Inscrição | `perguntas` | Perguntas | questions, copy from another project, preview, consent note |

- The overview keeps the two tabs, the header with back, title, status chip, "Publicar" and the "Tirar do site" menu. Returning from a section opens the tab it belongs to.
- Rows show what is missing, from `validateForPublish`; the publish blockers link to the section and field. Its fields map to sections: `title`, `type` → `dados`; `photos`, `photo-{i}` → `fotos`; `howToJoin` → `inscricao`; `questions` → `perguntas`.
- On phone the overview of an unpublished project has a toolbar with "Publicar"; a published one has none *(my call)*.
- In a published project the section button reads "Salvar e atualizar o site", and saving the `inscricao` section is still blocked by the `howToJoin` check.
- Save rules for any project are today's `validateForSave`: the title is required (section `dados`) and the end date is not before the start date (section `datas`).
- New project: `#/admin/projetos/novo` shows "Nome e descrição" with "Salvar e continuar", then Fotos, then Datas e local (same button, via `#/admin/projetos/:id/:secao/continuar`), then the overview.

> **Spec updated [2026-12-11]:** "Depois do envio" and "Perguntas" stay available when signups are not open, with an info note on top; the preview shows only when signups are open and questions exist. <!-- impl decision: the admin can prepare the form before opening signups -->

## Short editors
Contato page (`#/admin/contato/pagina`) and Momento editor stay one page, with "Cancelar · Salvar" in the toolbar on phone. In the Contato editor "Cancelar" is new, and so is the leave guard.

> **Spec updated [2026-12-11]:** when wide, the Contato editor also shows "Cancelar" beside the inline "Salvar". <!-- impl decision: same action pair as the section pages -->

## What this replaces
- `design-stakeholder-round2.md`: the bottom-bar rule approved 2026-12-10 (Colaborar and Contato kept the navigation bar with the send button at the end).
- `design.md` anti-goal "Publishing that needs a trip to another step or tab": now save the section, then publish from the overview.

## Catalog first
`Docs/Benchmark/prototype/identity/catalog.html` shows the section list and the floating toolbar before v5 uses them.

## Verification
- All `V/checks/` suites pass, including the new `long-forms-checks.js`. Each task updates the existing cases to the new routes and behaviour, keeping equivalent assertions.
- At 390, 800 and 1280 px: no navigation bar together with a toolbar; the toolbar covers no field; overview and sections round-trip; publishing works.

## Left to the builder
Row markup, summary wording (pt-BR), CSS class names for the section list, internal split of functions.

> **Spec updated [2026-12-16]:** asked by Helder. Public Contato is one page: contact data (icon cards, no captions) beside the message form (stacked when narrow). The "Enviar mensagem" button, the "Cancelar" action and the route `/contato/mensagem` (kept as an alias) are gone; the leave guard stays. The form keeps visible labels and gains leading icons.
