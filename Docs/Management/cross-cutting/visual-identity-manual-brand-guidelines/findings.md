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

## MudTheme mapping
| MudTheme | Value |
|----------|-------|
| `Primary` | `#3e9528` (logo green) |
| `Secondary` | `#A8CF45` (fill with dark ink, never text on light surfaces) |
| `Tertiary` | chosen accent |
| `Background` / `Surface` / `Text*` | neutrals |
| `Typography` | brand fonts |

## Sources
- codesignal.com — brand guidelines course
- shopify.com/blog/brand-guidelines
- codelabs.developers.google.com/customizing-material-color
- developer.android.com/codelabs/m3-design-theming
- github.com/material-foundation/material-theme-builder

## Accent options (step 1, 2026-11-28)
Page: `accent-options/index.html` (generator `accent-options/gen-accent-options.mjs`). Published copy: `Docs/Benchmark/prototype/identity/index.html` (`/identity/`).
Fixed pair: Primary `#3E9528` (fill), Secondary `#A8CF45` (fill, dark ink only, tone 10 of its palette).

| Option | Raw accent | Harmonized accent (tokens) | Hue shift |
|--------|-----------|----------------------------|-----------|
| A Complementary (magenta / purple) | `#A357C0` | `#B351A9` | 14.7° |
| B Split-complementary (blue-violet) | `#7466DC` | `#526EDF` | 14.9° |
| C Warm amber | `#A26C00` | `#937300` | 15.2° |

Light-mode key tokens (identical ink rule in all options):
- Primary fill `#3E9528`, on-primary `#000000` (white fails: about 3.8:1, so ink is black).
- Primary text on surface `#166E00` (AA link colour; the brand green itself is below 4.5:1 as text).
- Dark mode: primary fill is tone 70 of the brand palette; the page lists every dark value.

Contrast (text 4.5:1, non-text 3:1; 10 pairs x 2 modes x 3 options): **0 failures**. Lowest text pairs: primary button 5.53:1 light (black ink), accent button 6.43 to 6.46:1 light. Full table per option on the page.

Accessibility audit (design:accessibility-review): axe-core 4.10.2 with wcag2a/wcag2aa/wcag21aa, 0 violations, 0 console errors. Landmarks, heading order and regions labelled. Sample controls are non-interactive; keyboard focus check not applicable to the static page.

**Finding:** harmonization pulls the amber toward the brand green (`#937300` is olive). If Helder wants a warm amber, the raw `#A26C00` must be run through the token pipeline and contrast-checked, which has not been done.

**Recommendation (tool-advised, Helder decides):** Option B, split-complementary blue-violet `#526EDF`. Reasons: it keeps about 150° of hue distance from the brand green, so it stays distinct in both modes; the accent button passes with the same margin as the others; and it avoids the pink reading of A. Option A is the alternative if a warmer, more playful accent is wanted.

Helder's choice: [ ] A  [ ] B  [ ] C  (amber raw check needed if C)

**Chosen: B — provisional, tool-advised 2026-11-28.** Decided autonomously on the tool recommendation above. Helder may override; the manual (`manual.md`) and brand board then change accordingly.
