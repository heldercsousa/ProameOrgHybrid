# UX review - PROAME prototype v2

Reviewed 2026-12-04. Scope: UI/UX only. Target: https://heldercsousa.github.io/ProameOrgHybrid/v2/index.html (public and `#/admin`).

## 1. Method

- Playwright MCP over https, own tab. No file://. No repo or prototype file modified except this report.
- Viewports: 1280x800 and 390x844 (the page reports a 375px client width because of the scrollbar).
- Themes: dark (default, palette B) and light, via the `.theme-btn` toggle.
- Measurements via `browser_evaluate`: bounding boxes, computed styles, WCAG contrast calculated by hand from computed rgb, horizontal overflow (`scrollWidth` vs `clientWidth`) and tap-target size on all 19 routes at 390px.
- Forms exercised: project signup (empty, partly wrong, valid), collaborator offer (errors, valid), editais upload and delete dialog.
- Keyboard-only: Tab walk through the signup form (focus order, focus ring, in-view).
- Screenshots (not committed) are in `.playwright-mcp/`.

### Side effects on the demo data (disclose to Helder)
The prototype keeps state in the browser, so these exist only in my Playwright profile:
- one test signup ("Maria Souza") and one test offer ("Empresa X");
- one photo removed from project "Informática básica" in the admin editor (never saved);
- the editais upload attempts were rejected by validation (no edital created); the delete dialog was cancelled.
"Restaurar dados de exemplo" in the admin dashboard resets it.

## 2. What I could not check

- Full dark-vs-light visual pass of every page at both widths. Done fully: Home (both themes, both widths), project form mobile dark, admin inscrições mobile dark, editais light desktop. The other pages were checked structurally (overflow and target sizes at 390 for all 19 routes; content at 1280 in one theme), not visually in each theme.
- Admin Páginas, Ofertas, Administradores, Configurações, Auditoria, Ajuda, Novidades: only overflow, tap-target and load checks; I did not exercise their forms in depth.
- Editais success path: validation was verified (see below), but my synthetic File injected through `DataTransfer` is not the same as a real picker, and I did not complete a valid save with a PDF over 2 MB, so the size-confirmation prompt is unverified.
- Loading states: none observed on any route (everything is instant and local, as expected from a static prototype). Cannot judge real latency behaviour. Empty states (a filter with zero results) were not triggered.
- Screen readers (NVDA, TalkBack, VoiceOver): not available. Accessibility score rests on DOM and keyboard evidence only.
- Real devices, native date pickers on iOS/Android, and the real Turnstile widget.

## 3. Scores (1-5)

| Area | Score | Evidence |
|---|---|---|
| Visual identity | 4 | Logo green is used as a confident band colour, dark theme with bold display H1 (83px desktop, 42px mobile) feels distinctive and NGO-appropriate. Drawbacks: no real photography anywhere; photo placeholders are flat colour squares; hero has no image. |
| Typography / hierarchy | 3.5 | Clear H1/H2 scale, labels bold, helpful. Body font renders a slashed zero, so dates and numbers read like "Ø4/12/2Ø26" (very visible in tables, dates and "0.5.0"); hurts a low-literacy audience. Hero paragraph sits tight under the H1 on mobile. |
| Layout / whitespace | 3.5 | Generous section spacing, date tiles on projects are strong. At 1280 the logo collides with the nav (bug 1) and the mission block is indented at x≈104 versus 21 for other sections. Pages like Quem somos and Serviços are thin text-only. |
| Navigation / IA | 3.5 | Public IA matches the brief (6 items, skip link, mobile hamburger with 44px target). Admin is hamburger-only even at 1280, 12 flat items plus "Sair" (a logout with no login) and no grouping; the dashboard mitigates with tiles and recent lists. |
| Forms | 4 | Best part of the prototype: `novalidate` with an error summary containing anchor links, inline messages, focus moved to the first invalid field, success page and toast, "?" and "i" help buttons, labels above fields, 44px+ controls. Gaps: no masks, `inputmode` or `autocomplete`, generic "Preencha este campo.", Nome "Ma", Endereço "Rua 1" and Cad. Único "12" accepted, native datetime-local, anti-bot placeholder visible. |
| Admin usability (non-technical) | 3.5 | Field builder with live preview, "Fixo" badges, up/down reordering, plain-language help text, and a good delete dialog ("Excluir edital 002/2026? O edital sai da Transparência e não pode ser recuperado." with Cancelar and a red Excluir) are very good. Negatives: "Remover foto" has no confirmation or undo, two separate saves (project vs fields) are easy to confuse, raw file input, date pickers, "Editar" link only 39x18, redundant Situação badge plus select in signups, mixed save-error placement (message above the field, at the top of the form). |
| Mobile | 4 | No horizontal overflow on any of 19 routes at 390. Admin tables turn into labelled cards (inscrições, projetos, ofertas). Form fields are full width, large, and usable. Weak spots: tap targets under 40px on a few links (see bugs), checkboxes 24x24, hero CTA invisible in dark (bug 2). |
| Accessibility | 3.5 | Positives: skip link, consistent 3px focus outline (keyboard walk: every stop has a visible ring and stays in view), logical tab order, form errors announced via summary, `role=status` toasts. Negatives: hero text and the primary button text are only 4.53:1 (AA pass by 0.03), datetime-local takes 6 Tab stops per field (12 for the period), outlined dark CTA on a green band invisible, error summary is only visual evidence (not tested with a screen reader). |
| Consistency | 3.5 | Components repeat reliably (buttons, cards, form patterns, dialogs). Inconsistent: theme CTA behaviour between themes, Situação shown twice, error message placement, mono numerals only on edital numbers, "Salvar edital" green on near-black vs other primary buttons. |
| Copy pt-BR | 4 | Natural, plain, polite, correct accents and microcopy ("Preencha este campo.", "Informe o telefone com DDD."). Leftovers: "Protótipo v2, versão 0.5.0. Dados fictícios", "exemplo" tag, "Restaurar dados de exemplo", Turnstile placeholder sentence. "Roots" in "Administradores e Roots" is jargon. |
| Empty / error / loading states | 3 | Errors are good (above). Success states are good. Loading states: none. Empty states: not verified. The success toast persists across route changes and overlapped the footer. |

## 4. Top 5 strengths
1. Form validation pattern (error summary + anchors + inline + focus) is clear and consistent, in public and admin forms.
2. Field builder with live preview and fixed-field labelling gives the NGO real autonomy in plain language.
3. Responsive discipline: zero overflow at 390 on all routes; tables convert to cards; 44px nav and controls.
4. Safe destructive flow for editais (explicit modal naming the item, consequence, red confirm) and a "Dados de exemplo" reset.
5. Brand colour and dark-first display typography give a recognisable, warm identity; skip link and strong focus rings.

## 5. Top 5 weaknesses
1. Dark-theme hero CTAs ("Ver projetos", "Quero colaborar") are transparent with a border the same colour as the band, so they read as plain text. This is the primary conversion path.
2. Logo overlaps the "Início" nav item at 1280 on all public pages.
3. Admin navigation: hamburger-only on desktop, 12 ungrouped items, "Sair" with no login.
4. No photography at all; flat placeholders, text-only Quem somos and Serviços, so the site looks anonymous for an NGO that asks for trust and donations.
5. Data entry for a low-literacy audience is raw: no phone, CPF or Cad. Único masks or `inputmode`/`autocomplete`, native datetime-local (6 Tab stops per field, locale-dependent), weak validation of Nome, Endereço and Cad. Único, and slashed zeros in dates and numbers.

## 6. Bug list

| # | Page | Viewport | Theme | Bug |
|---|---|---|---|---|
| 1 | All public pages | 1280 | both | Logo (x 48-200) overlaps "Início" nav item (x 163-231). |
| 2 | Home hero ("Ver projetos", "Quero colaborar" on green band) | 1280 and 390 | dark | Button has transparent fill and a border equal to the band colour (rgb 62,149,40), so it is invisible and looks like plain text. Fine in light. |
| 3 | Footer, project page, collaborar, editais admin | all | both | Prototype leftovers visible: Turnstile placeholder text with a non-required checkbox (stays after success), "Protótipo v2, versão 0.5.0", palette A/B/C switcher, links to v1 and v3, "exemplo" tag on editais, "Restaurar dados de exemplo". |
| 4 | Project signup | both | both | Nome "Ma", Endereço "Rua 1", Cad. Único "12" accepted without any validation. |
| 5 | Collaborar | both | both | Unmasked phone "61999991234" accepted. |
| 6 | Admin project editor | both | both | "Remover foto" deletes the image immediately; no confirm, no undo. |
| 7 | Admin editais | 1280 | light | Error message sits above the file field, apart from the field it describes; a file picked after a failed save does not clear the previous "Escolha o arquivo PDF." until the next submit. |
| 8 | Admin editais | 1280 | light | "Salvar edital" is green (62,149,40) on near-black (3,33,0): 4.53:1, passes AA narrowly but looks muddy next to other buttons. |
| 9 | Toasts | 1280 | light | Success toast persists across route changes and overlaps the footer on Transparência. |
| 10 | Typography | all | both | Slashed zero in the body font ("Ø4/12/2Ø26", "0.5.0", phone numbers) reads as a different character. |
| 11 | Admin lists | all | both | Situação shown twice (badge plus select) in inscrições. |
| 12 | Tap targets (public) | 390 | both | "Ver todos os serviços" 159x27, "Todos os projetos" 132x27, project card title links 23px high, "Como chegar" and "Ir para os contatos" 21px high, checkboxes 24x24. |
| 13 | Tap targets (admin) | 390 and 1280 | both | "Editar" 39x22 (39x18 desktop), "Administradores e Roots" 18px, "Auditoria" 18px, "Central de ajuda" 18px, "Pular para o conteúdo" 38px. |
| 14 | Quem somos | 1280 | dark | "Endereço" label inline with value and "Como chegar" wraps awkwardly. |
| 15 | Project page and admin editor | 390 | both | datetime-local fields are 6 Tab stops each (keyboard users need 12 stops for one period). |
| 16 | Admin drawer | all | both | "Sair" shown but there is no login. |
| 17 | Hero | 1280 | dark | Mission block indented at x≈104 versus 21 for other sections; hero has no image, narrow text column. |

## 7. Prior claims: verified or refuted

| Claim | Verdict | Evidence |
|---|---|---|
| Logo overlaps "Início" at 1280 | VERIFIED | Bounding boxes overlap by about 37px; both themes. |
| Hero CTAs on green bands look like plain text | VERIFIED in dark only (desktop and mobile); refuted in light | Computed bg transparent, border same as band; in light the CTA is a dark filled button. |
| Admin menu hamburger-only on desktop, 10 ungrouped items | VERIFIED, understated | 12 items plus "Sair", no sidebar at 1280, no grouping. |
| Flat photo placeholders | VERIFIED | Project page photos are flat green and peach squares with captions. Cards on the list have no thumbnails. |
| Native datetime-local | VERIFIED | Period fields and the project editor; also native date on editais. |
| No input masks | VERIFIED | No `inputmode`, `autocomplete`, `pattern` or placeholder on phone and Cad. Único. |
| Small touch targets | PARTLY REFUTED | Public nav, buttons and form controls are 44px. Small ones are secondary links (21-27px), checkboxes (24px), admin "Editar" (39x18-22) and admin help links (18px). |
| Leftover prototype copy (Turnstile, "Restaurar dados") | VERIFIED | Both present, plus version footer, palette switcher, "exemplo" tag. |
| No loading states | VERIFIED but low impact | None seen; everything is local and instant in a static prototype, so it only matters for the real build. |

## 8. Suggested priorities for the real build
1. Fix the dark CTA treatment (filled button with dark ink, per the CLAUDE.md "brand is a fill with dark ink" rule) and the logo/nav collision.
2. Group the admin menu (Conteúdo / Pessoas / Sistema) with a persistent sidebar at desktop widths.
3. Add masks, `inputmode`, `autocomplete` and minimum-length rules; replace datetime-local with date plus time pickers.
4. Use a body font with an unslashed zero, and real photography.
5. Add confirmation or undo to destructive admin actions such as photo removal; add loading and empty states in the real build.
