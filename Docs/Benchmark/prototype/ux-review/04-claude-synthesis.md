# UX comparison v2 vs v3 — synthesis (Claude)

Sources: `01-v2-review.md` (reviewer A), `02-v3-review.md` (reviewer B), `03-opus-review.md` (Opus, independent pass). Scope: UI/UX only. Method: live GitHub Pages builds, Playwright, 1280 px and 390 px. This file is my reading of the three reports; I did not re-run the pages myself.

## Verdict
**v3 is the better base.** Opus scored v3 37.5/55 and v2 34.5/55 on one shared standard. The raw totals of A (v2) and B (v3) point the other way, but A scored leniently and B strictly, so they should not be compared directly.

Where the product succeeds or fails (signup form for beneficiaries, personal-data handling, Transparência, admin navigation) v3 is ahead. v2 is bolder visually and has a few admin ideas worth borrowing.

## Score comparison (1–5)

| Criterion | A: v2 | B: v3 | Opus: v2 | Opus: v3 |
|---|---|---|---|---|
| Visual identity | – | 3 | – | – |
| Forms | 4 | 4 | lower than v3 | higher than v2 |
| Admin usability | – | 2 | 3 | 3 |

Only the cells I could trace from the hand-back messages are filled in. The full 11-row tables are in each file. Opus's re-normalized table in `03-opus-review.md` is the one to trust.

## Where the reviewers agree
- **Photos:** placeholders in both (flat colour squares in v2, grey boxes in v3).
- **Loading states:** none in either (low impact on a static prototype).
- **Mobile:** no horizontal overflow on public pages at 390 px; admin tables become labelled cards.
- **Leftover prototype chrome:** "Restaurar dados de exemplo" sits on the real admin dashboard in both.
- **Touch targets:** primary buttons and inputs are 44–51 px in both. Checkboxes and radios (24 px) and the admin "Editar" link (about 20 px tall) are too small.

## v2 — pros and cons
**Pros**
- Bolder, more memorable look: a green band with a large display heading.
- Simpler field builder with compact rows, inline "Respostas" expanders, and a single-card edital form.
- Plain pt-BR copy and a well-built Editais delete dialog.
- Zero horizontal overflow on all 19 routes.

**Cons**
- Logo overlaps the "Início" nav link at 1280 px (about 37 px), in both themes.
- In dark theme the hero CTAs look like plain text. In light theme they are filled buttons.
- Admin menu is a hamburger even on desktop, with 12 ungrouped items.
- The slashed zero hurts readability in dates and numbers.
- Every form error shows the same generic message, and junk values ("Ma", "Rua 1", CadÚnico "12") are accepted.
- Phone is required, with no e-mail alternative.
- Native `datetime-local` fields are hard on phones.
- Visible prototype leftovers: Turnstile placeholder text, palette switcher, version footer.
- Hero text and buttons pass AA by a small margin only (4.53:1).

## v3 — pros and cons
**Pros**
- Signup form explains CadÚnico and points to the CRAS. It has masks, radios, specific error messages, and accepts phone or e-mail.
- Transparência explains what an edital is and shows file info.
- Grouped admin sidebar that stays visible on desktop.
- Personal-data handling: the inscription detail shows which consent version was accepted, CadÚnico is masked until revealed on purpose, and the CSV export carries a warning.
- All measured text passes AA contrast in light and dark, with a visible focus ring.

**Cons**
- Project editor is about 5000 px tall at 1280 px and about 8850 px at 390 px, with technical "Regras de preenchimento" blocks.
- The "Protótipo" pill covers content on most pages at both widths.
- Colaborar reuses a consent text that mentions CadÚnico and address, which that form does not collect.
- Default accent is blue-violet, which looks off-brand.
- Many controls are under 44 px.
- Admin Editais overflows horizontally at 390 px (B), and the admin header wraps to two rows on mobile.
- The login has no show-password toggle, and its 2FA copy is jargon-heavy.
- Heading sizes are inconsistent (the dashboard H2 is larger than the H1).
- On a phone the signup form starts about 2540 px down the page.
- Each edital row has three overlapping state controls.
- Settings put SMTP first, and page editing is textarea-only.

## Open points
- **Possible privacy bug in v3 (Opus only):** the inscription detail dialog stayed open after navigating to another admin page, still showing a beneficiary's data and blocking clicks. Neither of the other reviewers saw it. Verify before acting on it, and treat it as important if confirmed, since LGPD is a project constraint.
- **Three of B's v3 findings were not re-tested by Opus:** the Telefone error persisting after correction, the 10 px overflow on admin Editais at 390 px, and the different project order between Home and `/projetos`. They remain single-source.
- **v2 default theme:** A says it defaults to dark. Opus saw light after clearing the saved setting, so the default may follow the OS setting.
- **Never checked by anyone:** real PDF upload and the >2 MB confirmation, screen readers, real devices, real loading latency.

## Recommended direction
Build on v3, then:
1. Close dialogs when the admin page changes (check the privacy bug first).
2. Replace the blue accent with the brand green.
3. Split the project editor into steps, with the fill rules under "Avançado" and a save button that is always visible.
4. Write a Colaborar consent text that does not mention CadÚnico or address.
5. One state control per edital.
6. Move the signup form higher on mobile, and keep the admin header on one row.
7. Re-check fields as the user leaves them, and make the Telefone error clear on correction.
8. Fix heading sizes, and raise tap targets to 44 px.
9. Remove reviewer leftovers from anything shown to stakeholders.

Borrow from v2: compact field rows, inline "Respostas" expanders, the bolder green band with a large display heading (in a font without the slashed zero), the single-card edital form, and the plain copy.

## Caveats
Reviewers shared a browser in the first rendered round, and their strictness differed. The sequential round and the Opus normalization were meant to correct for both.
