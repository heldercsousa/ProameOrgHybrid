# Change: Identity review (manual v1.0 → v1.1)

**Date:** 2026-11-28 · **Item:** `prototype-v3-redesign-parity-tool-guided` (Phase 1) · **Why a change folder:** manual v1.0 has shipped, so it is not edited in place.

**Result:** `manual.md` is now v1.1. Accent is **unconfirmed**: A, B and C are offered equally; only Helder confirms.

## Corrections (audit verdicts 1-12)

| # | Was (v1.0) | Now (v1.1) | Why |
|---|------------|------------|-----|
| 1 | `Primary #3E9528`, black ink | `Primary #166E00`, white ink (6.43:1); `#3E9528` = `brand` decoration token; `#035C2B` = `brandDeep` | MudBlazor `Primary` also colours links, text buttons and tabs; `#3E9528` is 3.62:1 as text |
| 2 | Lime `#A8CF45` (seed) | Lime `#9ABC26` light, `#9FBA4B` dark, measured from the logo (`measure-logo-colours.mjs`); `Color.Secondary` only in `Variant.Filled` | v1 value was never measured; lime on the page is 2.09:1 |
| 3 | Options shown as seeds | Real light fill, dark fill, container per option (`tokens.json`) | Show what ships |
| 4 | C olive `#937300` (harmonized) | C amber `#D87900`, hue 60°, harmonize off, black ink 6.65:1 | Harmonize pulled it toward the brand green; collided with Warning |
| 5 | A drifted toward pink | A raw hue pinned at 300° (`#6B47BB`) | True purple |
| 6 | B "about 150°" from the brand | 135° (hue 141° vs 276.2°) | Wrong figure |
| 7 | "Chosen: B" | B provisional, unconfirmed; A, B, C offered equally | Stakeholder chooses (visual-design `SKILL.md:203-206`) |
| 8 | Info reused the accent; Warning tied to C; Success `#0E5300` | Info azure `#2C709E`; Warning ochre `#826700`; Success teal `#2A7766` | Semantic colours independent of the accent and of the brand greens |
| 9 | Google CDN fonts | Self-hosted latin woff2, `font-display: swap`, Source Sans 3 preloaded; heading font A/B (Fraunces vs Source Serif 4); pt-BR glyph render done | LGPD (no visitor IP to Google), offline use, AI-tell warning for Fraunces |
| 10 | Mapping incomplete | Full `PaletteLight`, `PaletteDark`, `Typography`, `LayoutProperties` (MudBlazor 9.14.0); rem + `clamp()`; `Body2`, `Subtitle2`; `DefaultBorderRadius` note; surface glossary | MudBlazor has no breakpoints |
| 11 | Colour-only error copy; mixed-colour card; accent chips in the manual vs neutral in v3 | "Confira os campos marcados" with icon; plain-language rule (explain *edital*); one colour group per card; neutral chips, accent only for the selected filter; reversed logo on green | Consistency and low-literacy readers |
| 12 | Missing sections | Added: brand-name usage, iconography, state tokens, single-colour and print logo, templates, co-branding, governance. Imagery: strip EXIF/GPS, ≤ 150 KB (was 300 KB), never show documents or CadÚnico | Completeness, LGPD |

## Open, needs Helder (verdict 13, not decided here)
1. 60-30-10 proportions: measure on v3.
2. Logo minimum sizes: test on a real phone.
3. Warm accent (C) vs the political reading of the green and yellow Brazil-flag colours.
4. Fraunces legibility for low-literacy readers (and the Fraunces vs Source Serif 4 choice).
5. Accent choice A / B / C.

## Not done (out of scope)
- `src/Proame.UI/Theme/ProameTheme.cs` still holds v1 values: a later governed-theme task (D11, sequential-only).
- The MudBlazor MCP serves v9.5.0 (project: 9.14.0) and has no `Palette`/`Typography`/`LayoutProperties` types; names verified from the 9.14.0 package XML and Context7, to be re-checked against the compiler.
- `tokens.json` has no spacing, shape, motion, focus-ring or accent hover/pressed tokens.

## Evidence
- Contrast: 30 pairs × 3 options × 2 modes = 180 checks, 0 failing (`gen-accent-options.mjs`).
- axe-core (wcag2a, wcag2aa, wcag21aa): 0 violations on `identity/index.html` and `identity/manual.html`.
- Tool passes and logo measurement method: `findings.md`.
