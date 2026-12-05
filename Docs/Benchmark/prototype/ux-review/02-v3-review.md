# PROAME prototype v3 - UX/UI review (pass 02)

Reviewer: Claude (Playwright MCP, own tab, https only). Date: 2026-12-04.
Public: https://heldercsousa.github.io/ProameOrgHybrid/v3/index.html
Admin: same URL + `#/admin/login` (2FA accepts any code).

## 1. Method

- Rendered at 1280x~1000 and 390x844, light and dark themes, via Playwright MCP over https.
- Public pages: Home, Quem somos, Servicos, Projetos, one project page with signup form (empty submit, partly wrong, valid), Como colaborar (errors and valid), Transparencia/Editais, footer.
- Admin: login + 2FA, dashboard, inscricoes, ofertas, projetos list/editor/field builder, editais (list, upload form, delete dialog), paginas e contato, configuracoes, administradores, auditoria, hamburger/drawer at 390.
- Scripted measurements through browser_evaluate: element sizes (touch targets), horizontal overflow, page heights, WCAG contrast of text against effective background (light public pages, dark admin pages, key CTAs), select option text, focus ring.
- Keyboard-only: Tab through the Colaborar form (Nome -> perfil radios...), order and focus ring inspected.
- No repo file other than this report was modified.

## 2. What I could not check

- Real file upload of a PDF and the over-limit rejection path (only the form and dialog were inspected; no native file picker driving).
- Screen readers; only DOM/ARIA attributes and focus behaviour.
- Real loading states: the prototype is client-side with local data; no network latency to observe. I saw no skeletons or spinners at any point.
- Full dark-mode contrast on public pages at 390 (spot-checked visually only); admin dark contrast was scripted on 4 pages (0 failures at 4.5:1, text elements only, not icons/borders).
- Turnstile/"nao sou um robo" visibility in the error summary (text present in DOM, visibility not confirmed).
- Full 2FA/recovery flows beyond the happy path.
- Safari/iOS and Android real devices; only Chromium emulation of widths.

## 3. Scores (1-5)

| Area | Score | Evidence |
|---|---|---|
| Visual identity | 3 | Brand green header and buttons (#166E00 on white) are consistent and calm; serif headings give warmth. But the default accent is blue-violet (CTA rgb 55,85,197) and the alternatives are purple/amber, none is brand green; the logo-green site and blue CTA read as two brands. Photos are absent on cards; project page uses grey placeholders. |
| Typography/hierarchy | 4 | Clear serif H1/H2 with sans body, good size and line length. Dashboard card headings ("Inscricoes recentes") are oversized versus the data they head; stats numbers smaller than the section titles, inverting hierarchy. |
| Layout/whitespace | 3 | Generally airy. Gaps: no spacing between the "3 projetos encontrados" line and cards; Quem somos is thin with an empty right half; service cards lack icons/CTAs; success card nested inside the form card; admin dashboard has large empty column under "Inscricoes recentes". |
| Navigation/IA | 4 | Public IA matches the brief; admin sidebar grouped Conteudo/Participacao/Sistema/Suporte is clear with plain labels. Minus: project order and "Novo" badge differ between Home and /projetos; "Paginas e contato" bundles content and contact data; Suporte group has stray reviewer pill on top of it. |
| Forms | 4 | Correct input types, autocomplete, masks, error summary with focus move, inline "Erro:" text, aria-invalid, clear success. Minus: Telefone error persists after correction (no live re-validation); Colaborar reuses the beneficiary consent (see claims); no password show toggle/forgot link on login. |
| Admin usability (non-technical) | 2 | Strong: plain labels, safe delete dialog (default focus on "Manter edital", red destructive button, explains consequence), preview of form beside editor. Weak: project editor is 5016px at 1280 and 8848px at 390; field builder exposes "Regras de preenchimento" per field (min/max, comparison operators like "<", "<="), a 14-option type list with format examples and technical jargon ("Exibicao automatica ... lista suspensa"); SMTP is the first block in Configuracoes above routine items; pages edited with plain textareas ("Separe os paragrafos com uma linha em branco"); 2FA copy uses "aplicativo autenticador". |
| Mobile | 3 | No page overflow on 21 of 22 checks; tables turn into labelled cards (good); hamburger is 51x51; buttons 48-51px. Issues: Editais admin overflows horizontally (scrollWidth 385 vs 375, scrollbar visible); header uses two rows (menu+logo, then ?/Ver site/Sair/theme); Protótipo pill covers content; editor 8848px; small targets (below). |
| Accessibility | 4 | Contrast passes everywhere measured (brand button 22,110,0 on white well above 4.5; blue CTA 6.43; admin dark 0 failures); 2px green focus ring visible; logical tab order; skip/aria on errors; labels clickable on radios. Minus: Editar 62-66x22-23, checkboxes/radios 24x24 and footer links 24px high (below 44px, though WCAG 2.2 AA minimum is 24px); persistent stale error state with aria-invalid. |
| Consistency | 3 | Component styles, themes and buttons consistent across public and admin. Inconsistent: Home vs /projetos order/badge; badge/pill styles (outlined "Publicado" pill vs filled buttons) mix; "Editar" as small outlined link-button versus 51px primary buttons elsewhere; dashboard lists show a leading "· " before project names. |
| Copy pt-BR | 4 | Plain, warm, correct accents and tone; errors are specific ("Erro: ..."). Minus: jargon in 2FA and field builder, "Root", "SMTP", "Turnstile"-like robot text leaking; Baixar edital lacks size/format; consent text mismatched. |
| Empty/error/loading | 3 | Errors are strong. Empty lists can be simulated via reviewer toggle (not evaluated in depth). No loading states at all (no skeletons/spinners/disabled-while-sending observed); the "Restaurar dados de exemplo" block sits on the real dashboard. |

## 4. Top 5 strengths

1. Error handling in forms: summary, focus move, inline messages, aria-invalid, input masks.
2. Safe, clear destructive confirmation (admin Editais) with consequence text and safe default focus.
3. Contrast discipline: all measured text passes AA in light and dark; consistent theming and visible focus ring.
4. Plain, kind pt-BR copy and sensible public IA; clean Transparencia page.
5. Responsive admin: tables become labelled cards, 51px hamburger and primary buttons, no overflow on most pages.

## 5. Top 5 weaknesses

1. Project editor is far too long (5016px desktop, 8848px mobile) with per-field technical rules; unsuited to non-technical admins.
2. Reviewer "Prototipo" pill is fixed on top of real content on public and admin screens at both widths.
3. Stale Telefone error and mismatched Colaborar consent (CadUnico/endereco).
4. Default accent is blue-violet instead of brand green; photos are grey placeholders or absent.
5. Small touch targets (admin "Editar" 62x22, 24px radios/checkboxes/footer links), no loading states, textarea-only page editing, SMTP up front in Configuracoes.

## 6. Bug list

| # | Where | Viewport/theme | Description |
|---|---|---|---|
| 1 | Home, Servicos, Projetos, Quem somos, Transparencia, admin sidebar | 1280 and 390, both | Fixed "Prototipo" pill (~16,736) overlaps content (Home "O que temos" heading, footer text, a Servicos card, admin sidebar "Suporte/Novidades"). |
| 2 | Project signup form | 1280, light | Telefone error + aria-invalid stay after value becomes valid and field blurs; cleared only on resubmit. |
| 3 | Colaborar form | both | Consent text mentions CadUnico and endereco, which the form does not collect. |
| 4 | Admin Editais | 390, light | Horizontal overflow (scrollWidth 385 > 375). |
| 5 | Admin Projetos list/editor | both | "Editar" 62-66x22-23px. |
| 6 | Admin project editor | 1280/390 | Type select width 188px truncates options ("Telefone - (61) 99999-9999 ou +..."); 14 options mix technical formats. |
| 7 | Admin dashboard | 1280, light | Recent-items lines start with a stray "· " bullet before the project name. |
| 8 | Public project page | both | Grey photo placeholders with captions; cards on Home and /projetos have no photos. |
| 9 | Home vs /projetos | 1280 | Different project order and "Novo" badge state. |
| 10 | /projetos | 1280 | No spacing between "3 projetos encontrados" and first card. |
| 11 | Form error summary | 1280 | "nao e um robo" message text present in errors while Turnstile shows "concluida" (visibility unverified). |
| 12 | Admin header | 390, both | Header wraps to two rows; Ver site/Sair/theme cluster crowded. |
| 13 | Admin login | 1280/390 | No show-password toggle, no forgot-password link; 2FA copy jargon-heavy. |
| 14 | Admin dashboard | 1280 | "Restaurar dados de exemplo" card sits in production dashboard. |

## 7. Prior-review claims

| Claim | Verdict | Evidence |
|---|---|---|
| Touch targets under 44px (admin Editar ~20px) | VERIFIED | Editar 62x22 (1280), 66x23 (390); checkboxes/radios 24x24, switches 44x24, footer links 24px high. Primary buttons and inputs are 48-51px. |
| Colaborar reuses beneficiary consent mentioning CadUnico | VERIFIED | Consent mentions CadUnico and endereco; form has neither. |
| Protótipo pill overlaps Home content | VERIFIED, wider | Also on Servicos, Projetos, Quem somos, Transparencia, admin sidebar, and mobile admin dialog screen. |
| Telefone error persists after correction | VERIFIED | Error and aria-invalid remain after valid value + blur. |
| Project editor ~5000px with technical Regras de preenchimento | VERIFIED | 5016px at 1280 (existing project), 8848px at 390; three "Regras de preenchimento" blocks plus per-field comparison rules. |
| SMTP mixed with routine settings | VERIFIED | Configuracoes order: E-mail (SMTP) first, then Notificacoes, Editais, etc. |
| Page editing textarea-only | VERIFIED | Paginas e contato exposes plain inputs/textareas, "separe os paragrafos com uma linha em branco"; no rich text/preview. |
| Photo placeholders grey | VERIFIED | Project page shows grey boxes; cards have no photos. |
| Type select truncated | VERIFIED (partly) | 188px select with long option labels (e.g. "Telefone - (61) 99999-9999 ou +..." itself truncated in the data). |
| Stray bullets on dashboard | VERIFIED | "· Informatica basica para idosos" etc. |
| No loading states | VERIFIED (limited) | None observed; prototype is local so latency is unobservable. |
| Off-brand blue accent | VERIFIED | Default "Opcao B azul-violeta"; CTA rgb 55,85,197. Contrast OK (6.43), identity mismatch. |

## 8. Recommendations (short)

1. Split the project editor into steps/tabs (Dados, Fotos, Formulario, Previa); hide "Regras de preenchimento" under an "Avancado" disclosure; shorten type labels.
2. Hide the reviewer pill for real use or move it off content.
3. Re-validate fields on blur/input; clear errors when valid.
4. Make a Colaborar-specific consent.
5. Default accent to brand green with dark ink; add real photos.
6. Raise tap targets to 44px (Editar, footer links, radio/checkbox hit areas); move SMTP under "Avancado".
