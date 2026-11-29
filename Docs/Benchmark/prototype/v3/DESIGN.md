# PROAME prototype v3 — design notes

Source of truth: `Docs/Management/cross-cutting/visual-identity-manual-brand-guidelines/manual.md` (v1.0, accent Option B provisional). Tokens: `styles.css` `:root` and `[data-theme="dark"]` only.

## Scope

Three pages, plain HTML/CSS/JS, no build: `index.html` (Início, persuade), `projeto.html` (Projeto + inscrição, LGPD consent), `admin.html` (Admin › Inscrições, operate, dense). Seed copy: `data.js` (copied from v2, global renamed `PROAME_V3_SEED`). Light and dark via a header toggle, saved in localStorage.

## Direction

Warm, plain and direct. Fraunces carries the headings (editorial, humane); Source Sans 3 does everything functional. The one memorable moment is the Home hero: a large serif headline set against a calm mission card, with two CTAs side by side. Everything else stays quiet so the green primary and the lime fills read as deliberate.

Plan review (against the "generic AI page" traits): no tracked all-caps eyebrows (the admin kicker is sentence case), no middle-dot meta lines, no arrows on links, no monospace, no gradient washes, no shadows on cards (shadows only on the dialog), one radius per role (input 4, button 8, card 16, chip pill). The card grid is still the dominant pattern; the manual asks for it, so it is kept but kept flat.

## Decisions

- **Logo on the green header:** the reversed (white) logo is used on the brand green. The full-colour logo is never placed on a brand fill (manual 2.3, rule 3). The manual's example header is green; this follows it.
- **Accent group per screen:** Home has the accent only on the secondary CTA ("Quero colaborar"). Projeto has the accent only on the info note. Admin has the accent only on the selected status filter. Project chips are neutral so they do not compete (manual 3.1).
- **Lime:** only as a fill with dark ink (`Novo` badge, `Nova` status).
- **Nav current item:** a surface pill with ink text, not a darkened green. A darkened green fails AA with black text (axe caught this).
- **Links:** `primaryText` (#166E00 light, #67BF4D dark), never the accent.
- **Table on phones:** rows reflow into two-column blocks under 600 px (no horizontal scroll). Telephone, CadÚnico and date are hidden on phones and shown in the detail dialog.
- **CadÚnico** is masked in the list (`***.***.789`). The CSV export carries the full value (manual / CLAUDE.md LGPD). This is a prototype stand-in for the private API.
- **Form:** validation runs on submit only. Errors use an icon and words, `aria-invalid`, and a summary that takes focus (pt-BR copy from manual section 1).
- **Photos:** no photos exist in the repo, so the project photo slots are neutral placeholder blocks with the caption as the alt text (manual 5 alt-text rule).
- **Spacing:** 4 px scale tokens only (`--s1`…`--s9`).
- **Design-critique fixes (2026-11-28):** (1) Header: the theme toggle sits outside the nav, so at 390 px it stays on the brand row and the links take row 2. (2) Projeto: text and the signup form share the row evenly (1fr / 1fr), and the photo slots (16:9) stack under the text in the left column, so the left column fills instead of ending early. (3) Home: the collaboration section is a full-bleed `--surface` band with `--line` edges and `--bg` cards, a tonal pause between the card sections, using only manual tokens.

## Not in v3

- Footer A/B/C accent switch: skipped. The accent values for A and C are in `findings.md`, but a switch would need a second theme variable set and the brief marks it optional; not required for the three-page review.
- Admin pages other than Inscrições, the collaboration form, and Quem somos.
- Real persistence: signups are kept in the browser's localStorage only.

## Verification

Playwright, 390/768/1280, light and dark, against `http://127.0.0.1` (file:// is blocked by the MCP): 0 horizontal overflow, 0 console errors, 0 axe-core violations of any impact on all three pages. Interaction checks: empty submit, phone validation, consent gate, successful submit, status filter, search, detail dialog and status save. CSV export was not exercised.
