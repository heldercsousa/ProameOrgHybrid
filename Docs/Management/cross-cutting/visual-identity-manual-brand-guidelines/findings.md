# Findings — Visual identity tooling (2026-11-28)

## Verdict
A visual identity manual is a **prerequisite** for good visual design.
- The two creative skills ask for palette and fonts before layout:
  - `frontend-design:frontend-design`;
  - `teslasoft-skills/ux/1.0.0/skills/visual-design/SKILL.md` (l.43, 53, 61) also asks for brand guidelines and a brand font before it builds the colour and font tokens.
- `design:design-system` (l.25-26) and `design:accessibility-review` only *check* against brand tokens that already exist. They do not create them.
- No installed skill or MCP server picks colours that go together from the logo green.
- **Root cause of the all-green v2:** no secondary, accent or neutral colours were ever defined.

## Toolchain (all free)
| Step | Tool |
|------|------|
| Colour harmony and tonal palettes | Material Theme Builder (web) or `@material/material-color-utilities`, run with node (custom colours + harmonize) |
| Typography | Google Fonts (licences: OFL / Apache) |
| Contrast checks | `design:accessibility-review` + a contrast script |
| Validation | `design:design-critique` on prototype v3 |

The `material-theme-builder` skill on skills.sh is third-party. Vet it before installing.

## Process
1. Prepare 2-3 accent options for the logo greens:
   - complementary (purple or magenta);
   - split-complementary;
   - warm amber.
2. **Helder chooses one** (stakeholder opinion overrides the tools).
3. Write the manual.
4. Build prototype v3 on the manual. v1 and v2 stay frozen as history.

## Manual table of contents
1. Brand essence (mission, tone)
2. Logo: versions, clear space, minimum size, misuse
3. Colour:
   - roles: primary, secondary, accent, neutral, semantic;
   - proportions (60-30-10 as a rule of thumb; no authoritative source found);
   - light and dark modes;
   - HEX, RGB and CMYK values;
   - contrast table.
4. Typography: families, scale, weights
5. Imagery: photo style; LGPD consent for beneficiaries
6. Layout and spacing
7. Application examples
8. MudTheme mapping

## MudTheme mapping (v1.1)
Full C# and the surface glossary are in `manual.md § 8`. Summary:

| MudTheme | Value |
|----------|-------|
| `Primary` | `#166E00` light, `#67BF4D` dark (white / black ink). Must pass AA as text: MudBlazor also uses it for links, text buttons and tabs |
| `Secondary` | lime `#9ABC26` light, `#9FBA4B` dark (fill with dark ink `#161E00`; `Variant.Filled` only) |
| `Tertiary` | chosen accent (A, B or C, unconfirmed) |
| `Info` / `Success` / `Warning` / `Error` | `#2C709E` / `#2A7766` / `#826700` / `#CC2925` (own hues; dark mode black ink) |
| `Background` / `Surface` / `Text*` | neutrals (`surface` → `Background`, `surfaceContainer` → `Surface`) |
| `Typography` | rem scale with `clamp()` for H1-H4; Fraunces or Source Serif 4 headings; Source Sans 3 body |
| `LayoutProperties.DefaultBorderRadius` | `8px`; other radii by theme CSS |
| decoration tokens (`brand` `#3E9528`, `brandDeep` `#035C2B`, containers) | no slot; CSS custom properties |

> v1.0 mapped `Primary` to `#3e9528` and `Secondary` to `#A8CF45`. Both were corrected in v1.1.

## Sources
- codesignal.com — brand guidelines course
- shopify.com/blog/brand-guidelines
- codelabs.developers.google.com/customizing-material-color
- developer.android.com/codelabs/m3-design-theming
- github.com/material-foundation/material-theme-builder

## Logo colour measurement (identity review, 2026-11-28)
Script: `accent-options/measure-logo-colours.mjs`. The v1 lime `#A8CF45` was a seed, not a measurement.

Method: read the pixels of `Logo-PROAME-2-original.png` (2048 x 768) with sharp; drop near-white and low-chroma pixels; quantize with Material `QuantizerCelebi` and `Score`; split the coloured pixels by HCT hue and tone into lime, mid green and deep green; take the per-channel median of each cluster.

| Cluster | Share of coloured pixels | Median | Tone p10 / p50 / p90 | Token |
|---------|--------------------------|--------|----------------------|-------|
| Lime | 8% | `#9ABC26` | 64 / 71 / 77 | `lime` |
| Mid green | 64% | `#448D2A` (Score pick `#41972A`) | 46 / 52 / 54 | `brand` `#3E9528` kept |
| Deep green | 28% | `#035C2B` | 28 / 34 / 39 | `brandDeep` |

Score picks `#41972A`, `#93B825`, `#034F2A`. Lime is darker than v1 assumed (`#A8CF45`); lime text fails (2.09:1 on the page).

## Accent options (step 1, rebuilt 2026-11-28)
Page: `accent-options/index.html` (generator `accent-options/gen-accent-options.mjs`; tokens `accent-options/tokens.json`). Published copy: `Docs/Benchmark/prototype/identity/index.html` (`/identity/`).

Fixed pair (v1.1): Primary `#166E00` (tone 40, white ink; `#3E9528` is the `brand` decoration token), lime `#9ABC26` (fill, dark ink only).

| Option | Raw hue (HCT) | Light fill / dark fill | Light container / dark container |
|--------|---------------|------------------------|----------------------------------|
| A Complementary purple | 300° (pinned) | `#6B47BB` / `#D0BCFF` | `#E9DDFF` / `#522CA2` |
| B Split-complementary blue-violet | 276.2° (135° from brand hue 141°) | `#3755C5` / `#B8C4FF` | `#DDE1FF` / `#173AAC` |
| C Warm amber (harmonize off) | 60° | `#D87900` / `#FFB779` | `#FFDCC1` / `#6C3A00` |

Ink: white on A and B light fills; black on C light fill and on every dark fill.

Semantic colours have their own hues: Info azure `#2C709E` (245°), Success teal `#2A7766` (178°, evaluated and adopted because `#0E5300` was too close to the brand greens), Warning ochre `#826700` (92°, decoupled from C), Error `#CC2925`.

Contrast (text 4.5:1, non-text 3:1): **30 pairs x 3 options x 2 modes = 180 checks, 0 failures.** Lowest text pairs: primary pressed with white ink 5.17:1, primary hover 5.40:1, accent buttons 6.43 to 6.65:1. Option C's accent on the light page is 3.01:1: fill and non-text only, never text. Full table in `manual.md § 3.5` and on the page.

**Finding (resolved):** harmonization pulled the earlier amber toward the brand green (`#937300` was olive). C is now built with harmonize off at hue 60° (`#D87900`, black ink 6.65:1) and contrast-checked.

**Recommendation (tool-advised; Helder decides):** B, split-complementary blue-violet. Reasons: it keeps **135°** of hue distance from the brand green (hue 141° vs 276.2°; v1 said about 150°, which was wrong), stays distinct in both modes, and avoids the pink reading A had before its hue was pinned. A is the alternative for a more playful accent; C for a warm one (open question on the Brazil-flag reading, `manual.md § 11`).

Helder's choice: [ ] A  [ ] B  [ ] C

**Status: B is provisional, unconfirmed.** v1.0 recorded "Chosen: B", decided on the tool recommendation alone. That contradicted the process above and visual-design `SKILL.md:203-206` (the stakeholder chooses). A, B and C are offered equally in v3 and on the brand board. Only Helder confirms.

## Tool passes (identity review, 2026-11-28)
| Tool | Result |
|------|--------|
| `design:design-system` (audit of `tokens.json`) | Naming follows Material roles. Gaps recorded as open items: no spacing, shape, motion or focus-ring tokens in `tokens.json`; no accent hover or pressed values; non-slot tokens (`brand`, `brandDeep`, containers) need a delivery mechanism (CSS custom properties). MudTheme mapping and a glossary are in `manual.md § 8`. |
| `ux/visual-design` skill (`color.md`, `typography.md`) | Applied: preload of the body font, 66 ch measure (75 max), rem sizes, heading line height 1.2 / 1.3, body 1.5, sentence-case buttons. Open: body 17 px on phones. Warns that Fraunces is a common AI-design choice, hence the heading-font A/B. |
| `design:accessibility-review` (axe-core, wcag2a / wcag2aa / wcag21aa, Playwright on a local server) | 0 violations on `identity/index.html` and `identity/manual.html` after the fonts were self-hosted; contrast script 180 checks, 0 failing. Static pages: keyboard focus check not applicable. |

## Fonts (identity review)
- Latin-subset woff2 are self-hosted in `Docs/Benchmark/prototype/assets/fonts/` (`SourceSans3-latin.woff2` variable 200-900, `Fraunces-600-latin.woff2`, `SourceSerif4-600-latin.woff2`, OFL texts). `font-display: swap`; Source Sans 3 is preloaded. No request goes to Google (LGPD: no visitor IP leaves the site).
- Open item 4 (pt-BR glyph coverage) is **closed**: one render of ã, ç, õ, é, ê, à, ü, º, ª was checked.
- Heading font (Fraunces vs Source Serif 4) is an A/B for Helder.

## Tooling note
The MudBlazor MCP server serves v9.5.0, not the project's 9.14.0, and has no `Palette`, `Typography` or `LayoutProperties` types. Property names in `manual.md § 8` come from the 9.14.0 NuGet `MudBlazor.xml` and Context7. Re-check them against the compiler in the governed theme task.
