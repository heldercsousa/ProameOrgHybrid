# W6 Layout and visual critique (FD, CR)

Reporting only. Nothing was edited except this file. Measurements: Python Playwright, 22 routes x 390/768/1280 x light/dark (132 full-page PNGs plus `m.json`, in the session scratchpad `review/w6/`).

## Severity counts

| Critical | Major | Minor | Conflicts / decisions | Checked, no defect |
|---|---|---|---|---|
| 0 | 0 | 12 | 2 (W6-D1, W6-D2) | 5 |

## Read (line ranges)

- read: `design.md` 1-117; `findings/INDEX.md` 1-13
- read: `v3/styles.css` 100-831 (lines 1-99 not read)
- read: `v3/DESIGN.md` §5 (323-527) and §6 (525-586) plus heading outline
- read: manual `visual-identity-manual-brand-guidelines/manual.md` 300-429 and 549-624. NOT read: 1-299 and 430-548
- read (PARTIAL): W1 to W5 findings files, IDs and tables by grep, heads of W4 and W5 only. Overlap with earlier findings is therefore possible and was avoided by ID (W1-02/03/04/09/14/15/17/18, W2-01/04/05/08, W3-02, W4-05, W5 not repeated)
- read: `router.js` 1-80, `shots4.py`, `foot_m.py`

## Findings

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|---|---|---|---|---|---|---|
| W6-01 | Admin h1 size | Admin h1 is 44px at 1280 (40 at 768, 36 at 390). Login h1 is 30px. `styles.css:654-656` login uses `--fs-h3`; admin pages do not | DESIGN §6.1 (admin h1 at `--fs-h3` size) | Minor | Either set admin h1 to `--fs-h3` or amend §6.1. See W6-D1 | Helder decision |
| W6-02 | Admin card padding | Admin cards measure 24px padding, same as public (24). Spec says admin `--s4` (16) | DESIGN §6.1 (admin card padding `--s4`); `styles.css:638` | Minor | Apply `--s4` in `.admin-page` cards or amend §6.1. See W6-D1 | Helder decision |
| W6-03 | Admin Configuracoes alignment | First content block is indented 52px from the h1 at every width (68/76/332 vs 16/24/280). Screenshot `admin-configuracoes_1280_light.png`: h1 and alert at x=280 but section blocks and h2 sit at 280 while the grid rows are inset | Manual §6 (left-aligned, 12/24/1200 grid); DESIGN §6.1 | Minor | Remove the extra left offset on the first block so h1 and block share one left edge | fix wave |
| W6-04 | Admin Configuracoes text wrap | Email value `noreply@exemplo.org` breaks mid-word ("exemplo.o / rg") in a half-width cell at 1280, while the right cell stays on one line | Manual §4.1 (readable measure); CR consistency | Minor | Let the grid use `minmax(0,1fr)` with `overflow-wrap:anywhere` only as fallback, or widen the first column | fix wave |
| W6-05 | h1-to-lead gap, sibling pages | Gap between h1 and first block: home 0 (margin 0, hero), quem-somos 16, servicos/projetos/transparencia 12, colaborar 32 (80 at 390), admin 4-16 | DESIGN §6.1 rhythm (`--s*` tokens); manual §6 | Minor | Pick one h1-to-lead token for public pages (for example `--s4`) and apply to `.page-head` siblings | fix wave |
| W6-06 | Home hero | h1 "Amor e esperanca em Gama (DF)" orphans "(DF)" on its own line at 1280; subtitle abuts h1 (margin-top 0). Screenshot `home_1280_light.png` | Manual §4 (heading rhythm); FD (line-length) | Minor | Add `text-wrap:balance` to the hero h1 and a `--s3` gap before the subtitle | fix wave |
| W6-07 | Hero padding drift | Hero padding is 48 top / 32 bottom at 390 and 768 but 64 / 64 at 1280 (`styles.css:363-364`); section pt48/pb0, band 48/48 | DESIGN §6.1 (section padding `--s7` to `--s8`) | Minor | Make hero top/bottom padding symmetric at every width | fix wave |
| W6-08 | Footer divider | `footer-meta` divider starts at x=40 at 1280 while content starts at 64 (24px misaligned); below 960 it is full-bleed (0 to width) | Manual §6 (grid and gutters); DESIGN §5 footer | Minor | Align the divider to `.wrap` content edges at all widths | fix wave |
| W6-09 | Footer contact rows | All 6 contact rows measure 68px at every width with 16px row gap; nav rows are 48px (`styles.css:316`, `min-height:32px` plus copy button). The contact column is about 504px tall. The Endereco row label-to-value offset is 1 against 13 for the others | DESIGN §5 target 48; CR consistency | Minor | Equalise label-to-value offset for Endereco and reduce contact row height | fix wave |
| W6-10 | Bottom stripe below footer | `body{padding-bottom:calc(var(--target)+2*var(--s4))}` (`styles.css:826`) leaves an 80px cream stripe under the footer; home also has a 64px strip between the last band and the footer | DESIGN §6.1 (FAB clearance); FD restraint | Minor | Apply the FAB clearance only when the FAB is present, or paint the stripe in the footer surface colour | fix wave |
| W6-11 | Colaborar form widths | `.alert-info` is capped at 557px while the form, turnstile and submit span 670 (768) or 1102 (1280); right edges do not align. At 768 the "Seu nome" column leaves a large empty area beside the 5-radio column | Manual §4.1 (66-75ch) and DESIGN §6.2 (form single column, 24px between fields) | Minor | Give `.alert-info` the same max-width as the form, and stack the name field above the radios | fix wave |
| W6-12 | Admin shell details | Admin table card shows a stray partial underline under the first column last row (admin-projetos 1280); rail ends at 100vh (964) while the page is 1044px, leaving an empty strip under the rail; admin-projetos and admin-ofertas first block is 1px off the h1 | DESIGN §6.1 (rail 256 plus content max 1200) | Minor | Make the rail `min-height:100%` or sticky full height; remove the stray border; align the 1px offset | fix wave |

## Checked, no defect

- G1 (h1 vs first block left edge, public pages): h1L equals firstL on all 8 public routes at 390 (16), 768 (24) and 1280 (64). Not reproduced.
- Footer copy-row "8px larger": not reproduced. All six contact rows are 68px at every width; the real difference is 20px against the nav rows (see W6-09).
- Horizontal overflow: 0 on all 22 routes x 3 widths.
- Dark-mode layout parity: h1L, wrap and block positions are identical between light and dark (colour parity is W8).
- Cards: no shadow, 1px border, radius 16, matches manual §6.

Minor observations not given IDs (already covered): FAB over the image caption (W2-08, accepted); a home service card heading wraps to two lines while its siblings stay on one; project detail left column is empty under the image while the form is tall (no sticky).

## Conflicts and decisions

| ID | Question | Options | Note |
|---|---|---|---|
| W6-D1 | Admin density deviates from DESIGN §6.1 (h1 44px vs `--fs-h3`, card padding 24 vs `--s4`). Code and spec disagree; the manual is silent | Change the code to the spec, or amend §6.1 to match the code | No manual conflict. Spec-vs-code only; Helder to choose |
| W6-D2 | Home hero gap and padding (W6-05, W6-07) | Accept per-page rhythm or unify tokens | Not tied to D1/D2 (accent and heading switches); no winner proposed for those |

## Overall impression

The layouts are consistent and robust: no overflow, a clean left edge on public pages, and dark mode keeps identical geometry. The remaining issues are rhythm drift between sibling pages and small admin and footer alignment details, none blocking.
