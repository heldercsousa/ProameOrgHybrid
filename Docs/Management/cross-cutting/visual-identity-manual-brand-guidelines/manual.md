# PROAME Visual Identity Manual

> **Status:** v1.0 draft · 2026-11-28 · accent **provisional** (Option B, tool-advised; stakeholder may override).
> **Sources:** `findings.md` (accent options, ToC), `Docs/Benchmark/prototype/assets/logo/`, `Docs/Benchmark/prototype/tools/` (token generator), `accent-options/gen-accent-options.mjs` (accent method), MudBlazor 9.14.0 API docs (`Directory.Packages.props`).
> **Language:** structure in English; sample UI copy in pt-BR (the product is pt-BR, `CLAUDE.md § Constitutional Constraints`).
> **Brand board:** `Docs/Benchmark/prototype/identity/manual.html` (one page, same tokens as this manual).

---

## 1. Brand essence

**PROAME** is a non-profit in Gama, Distrito Federal, Brasil. It runs courses, sports and dance projects and collaboration offers for people in the community.

**Mission in one line (working wording):** *Projetos que transformam a vida de quem vive na comunidade de Gama.* The copy team confirms the final wording with the NGO.

**Personality (three traits):**

| Trait | Means | Does not mean |
|-------|-------|---------------|
| Acolhedor (welcoming) | Warm, plain language, clear next steps | Childish or cute |
| Direto (direct) | Short sentences, real dates, real numbers | Cold or bureaucratic |
| Digno (dignified) | Beneficiaries shown as people with agency | Pity, poverty clichés, charity imagery |

**Tone of voice (pt-BR):**
- Use *você*. Verbs first in calls to action. Sentence case everywhere.
- Explain what happened and what to do next. Never blame the user.
- Put the NGO in the first person plural only when it is true: *Recebemos sua inscrição.*

| Situation | Sample copy (pt-BR) |
|-----------|---------------------|
| Primary CTA | Inscreva-se |
| Secondary CTA | Quero colaborar |
| Form error | Não conseguimos enviar sua inscrição. Confira os campos em vermelho e tente de novo. |
| Empty state | Nenhuma inscrição ainda. Quando alguém se inscrever, a inscrição aparece aqui. |
| Success | Inscrição enviada. Entraremos em contato pelo telefone informado. |
| Consent note | Usamos seus dados só para organizar a inscrição. Você pode pedir a remoção a qualquer momento. |
| Edital download | Baixar edital (PDF, 2 MB) |

Avoid: *clique aqui*, *Enviar* as the only label on a form, exclamation marks in errors, and ALL CAPS labels.

---

## 2. Logo

Source files: `Docs/Benchmark/prototype/assets/logo/`.

### 2.1 Versions

| Version | File(s) | Use on | Do not use on |
|---------|---------|--------|---------------|
| Full colour (symbol + wordmark *PROAME.org*) | `logo-full@1x/2x/3x.png` | Light surfaces (`surface` #FAFAF3, white) | Dark surfaces, busy photos |
| Reversed (white, for dark) | `logo-light@1x/2x/3x.png` | Dark surfaces (`surface` #121410, `surface container` #1E201C) | Light surfaces |
| Symbol only | `logo-symbol@1x/2x/3x.png` | Avatars, favicons, spaces narrower than 120 px | Anywhere the full name is needed for first contact |
| App and web icons | `favicon-32/48.png`, `icon-192/512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `store-512/1024.png`, `og-image.png` | Installed apps, browser tab, link previews | Pages or cards (too small for detail) |

### 2.2 Clear space and minimum size

- **Clear space:** keep a margin of at least **x** on every side, where **x** is the height of the capital *P* in the wordmark. No text, image edge or control may enter this margin.
- **Minimum size (proposed):** full logo 120 px wide on screen, 30 mm wide in print; symbol 24 px on screen (32 px preferred for icons).
- Measurement note: x and the minimum sizes are proposals. Confirm them on the master artwork before printing (open item, section 11).

### 2.3 Misuse (never)

1. Stretch, squash, rotate or skew the logo.
2. Recolour it outside the palette (for example the accent blue, black-only, or grey).
3. Place the full-colour logo on the brand fill (`#3E9528`) or on the lime fill (`#A8CF45`). The green wordmark disappears there. Use the reversed version on dark surfaces.
4. Add shadows, outlines, gradients, glows or effects.
5. Retype the wordmark in another font or recreate the symbol.
6. Put any version on a photo without a solid or very low-detail area behind it.
7. Lock up with partner logos without written approval from the NGO.

---

## 3. Colour

### 3.1 Roles

The palette has three brand colours, a neutral family and semantic colours. The fixed brand pair comes from the logo (`#3E9528` green, `#A8CF45` lime). The accent comes from the accent-options study (Option B, split-complementary blue-violet).

| Role | Token (MudTheme) | Light | Dark | Use | Do not use for |
|------|------------------|-------|------|-----|----------------|
| **Primary** (brand green) | `Primary` | `#3E9528` fill, `#166E00` text | `#67BF4D` | Header bar, primary button, selected navigation, logo, focus outline (`#166E00`) | Body text (`#3E9528` is about 3.6:1 on the page surface, fails AA as text) |
| **Secondary** (lime) | `Secondary` | `#A8CF45` fill, ink `#151F00` | `#A8CF45` fill, ink `#151F00` | Highlight fills, badges with dark ink, illustrations | Text on light surfaces (fails AA) |
| **Accent** (blue-violet, Option B) | `Tertiary` (and `Info`) | `#3755C5` fill, white ink | `#B8C4FF` fill, black ink | Secondary CTA, category chips, selected filters, info messages | Links, primary CTA, errors, success |
| **Neutral** | `Background`, `Surface`, `TextPrimary`, `TextSecondary`, `LinesDefault` | see 3.2 | see 3.2 | Page, cards, text, borders | Brand moments |
| **Semantic** | `Success`, `Warning`, `Error`, `Info` | see 3.3 | see 3.3 | Feedback messages and states | Decoration |

**Accent rule:** the accent appears on at most one element group per screen (one secondary CTA, or one chip row, or one info message). It is never the primary action.

**Links:** body links use `#166E00` (light) or `#67BF4D` (dark), the primary text colour. Two link colours would confuse the reader.

### 3.2 Proportions (60-30-10)

| Share | Colour family | Typical screen |
|-------|---------------|----------------|
| ~60% | Neutrals (page and cards) | Background, cards, body text |
| ~30% | Primary green | Header bar, primary buttons, logo, icons |
| ~10% | Lime and accent together (accent alone at most ~5%) | Highlight badges, one secondary CTA, chips |

> The 60-30-10 split is a rule of thumb. No authoritative source was found (`findings.md`). Check it visually in prototype v3 with `design:design-critique`.

### 3.3 Full token tables (Option B, provisional)

Generated with `@material/material-color-utilities` 0.3.0 (`Docs/Benchmark/prototype/tools`): primary seed `#3e9528`, accent seed `#526EDF` (harmonised with the primary, hue 276°), neutrals from the primary's CorePalette, semantic hues from error and amber (hue 70).

**Light mode**

| Token | HEX | Role |
|-------|-----|------|
| `surface` | `#FAFAF3` | Page background |
| `surfaceContainer` | `#EEEEE8` | Cards, panels |
| `onSurface` | `#1A1C18` | Body text |
| `onSurfaceVariant` | `#43483F` | Secondary text |
| `outline` | `#73796E` | Input borders (non-text) |
| `linesDefault` | `#C3C8BC` | Decorative dividers |
| `primary` | `#3E9528` | Brand fill |
| `primaryText` | `#166E00` | Links, focus outline |
| `onPrimary` | `#000000` | Text on primary fill |
| `secondary` | `#A8CF45` | Lime fill |
| `onSecondary` | `#151F00` | Text on lime fill |
| `accent` | `#3755C5` | Accent fill (tone 40) |
| `onAccent` | `#FFFFFF` | Text on accent fill |
| `accentContainer` | `#DDE1FF` | Chip background |
| `onAccentContainer` | `#001454` | Chip text |
| `success` | `#0E5300` | Success text and icon |
| `warning` | `#865300` | Warning text and icon |
| `error` | `#BA1A1A` | Error text and fill |
| `onError` | `#FFFFFF` | Text on error fill |
| `info` | `#3755C5` | Info text and icon |

**Dark mode**

| Token | HEX | Role |
|-------|-----|------|
| `surface` | `#121410` | Page background |
| `surfaceContainer` | `#1E201C` | Cards, app bar |
| `onSurface` | `#E2E3DC` | Body text |
| `onSurfaceVariant` | `#C3C8BC` | Secondary text |
| `outline` | `#8D9387` | Input borders (non-text) |
| `linesDefault` | `#43483F` | Decorative dividers |
| `primary` | `#67BF4D` | Brand fill (tone 70) |
| `primaryText` | `#67BF4D` | Links, focus outline |
| `onPrimary` | `#000000` | Text on primary fill |
| `secondary` | `#A8CF45` | Lime fill |
| `onSecondary` | `#151F00` | Text on lime fill |
| `accent` | `#B8C4FF` | Accent fill (tone 80) |
| `onAccent` | `#000000` | Text on accent fill |
| `accentContainer` | `#173AAC` | Chip background |
| `onAccentContainer` | `#DDE1FF` | Chip text |
| `success` | `#81DC66` | Success text and icon |
| `warning` | `#FFB960` | Warning text and icon |
| `error` | `#FFB4AB` | Error text and fill |
| `onError` | `#000000` | Text on error fill |
| `info` | `#B8C4FF` | Info text and icon |

### 3.4 HEX, RGB and CMYK

| Colour | HEX | RGB | CMYK (naive) |
|--------|-----|-----|--------------|
| Brand green | `#3E9528` | 62, 149, 40 | 58, 0, 73, 42 |
| Brand lime | `#A8CF45` | 168, 207, 69 | 19, 0, 67, 19 |
| Accent (light fill) | `#3755C5` | 55, 85, 197 | 72, 57, 0, 23 |
| Accent seed (harmonised) | `#526EDF` | 82, 110, 223 | 63, 51, 0, 13 |
| Primary text (light) | `#166E00` | 22, 110, 0 | 80, 0, 100, 57 |
| Ink | `#000000` | 0, 0, 0 | 0, 0, 0, 100 |
| Surface (light) | `#FAFAF3` | 250, 250, 243 | 0, 0, 3, 2 |
| Error (light) | `#BA1A1A` | 186, 26, 26 | 0, 86, 86, 27 |

**CMYK caveat:** the values are a naive RGB-to-CMYK conversion. They are not ICC-based. Print proofs must be checked against the printer's profile before any print run. Lime and the bright blue may shift in CMYK.

### 3.5 Contrast table

WCAG 2.x thresholds: text 4.5:1 (AA), non-text UI 3:1. Ratios computed in `accent-options/gen-accent-options.mjs` method and in the tools script.

| Pair (fg / bg) | Use | Light | Dark | Pass |
|----------------|-----|-------|------|------|
| `onPrimary` / `primary` | Primary button | 5.53 | 9.14 | AA |
| `primaryText` / `surface` | Link text | 6.14 | 8.06 | AA |
| `onSurface` / `surface` | Body text | 16.38 | 14.34 | AAA |
| `onSurface` / `surfaceContainer` | Card text | 14.74 | 12.71 | AAA |
| `onSurfaceVariant` / `surfaceContainer` | Caption | 8.06 | 9.63 | AAA |
| `onAccent` / `accent` | Accent button | 6.43 | 12.38 | AA |
| `onAccentContainer` / `accentContainer` | Chip text | 13.26 | 7.28 | AAA |
| `onSecondary` / `secondary` | Lime badge | 9.51 | 9.51 | AAA |
| `onError` / `error` | Error fill | 6.46 | 12.37 | AA |
| `success` / `surface` | Success text | 8.88 | 10.91 | AAA |
| `warning` / `surface` | Warning text | 6.16 | 10.91 | AA |
| `info` / `surface` | Info text | 6.13 | 10.92 | AA |
| `error` / `surface` | Error text | 6.16 | 10.91 | AA |
| `outline` / `surface` | Input border (non-text) | 4.27 | 5.87 | 3:1 pass |

**Not allowed:** white text on `primary` (about 3.8:1 in light), `primary` as body text, and lime as text on any light surface.

**Disabled states** are exempt from WCAG contrast. Use `onSurface` at 38% opacity, as MudBlazor does by default.

**Result:** 0 failing pairs across the table.

---

## 4. Typography

| Role | Family | Licence | Why |
|------|--------|---------|-----|
| Headings | **Fraunces** (variable, weights 400-700) | SIL OFL 1.1 (Google Fonts) | Soft, humane serif; gives the NGO a warm, editorial voice on headings and quotes. |
| Body, UI, forms, buttons | **Source Sans 3** (variable) | SIL OFL 1.1 (Google Fonts) | Neutral, very legible at small sizes, Latin Extended glyph set for pt-BR (ã, ç, õ, é, ê). |

Two families, clearly distinct: a serif for display, a sans for function. No third family. Glyph coverage for pt-BR is to be verified in the brand board and the prototype (open item, section 11).

### 4.1 Scale (major third, 1.25 ratio, base 16 px)

| Level | Font | Size / line height (desktop) | Size / line height (mobile) | Weight |
|-------|------|------------------------------|-----------------------------|--------|
| H1 | Fraunces | 44 / 52 px | 36 / 44 px | 600 |
| H2 | Fraunces | 36 / 44 px | 30 / 38 px | 600 |
| H3 | Fraunces | 30 / 38 px | 25 / 32 px | 600 |
| H4 | Fraunces | 24 / 32 px | 20 / 28 px | 600 |
| H5, H6 | Source Sans 3 | 20 / 28 px, 16 / 24 px | same | 600 |
| Subtitle | Source Sans 3 | 20 / 28 px | same | 400 |
| Body | Source Sans 3 | 16 / 24 px | same | 400 |
| Caption | Source Sans 3 | 14 / 20 px | same | 400 |
| Button and label | Source Sans 3 | 16 / 24 px | same | 600 |

**Rules:**
- Body line length under 75 characters (`CLAUDE.md`: under 80). Source Sans 3 body line height 1.5.
- Headings line height 1.2 (H1 to H3).
- Button and label text is sentence case. `TextTransform` is `none` (no all-caps labels).
- No single-word emphasis inside a headline. Emphasis comes from weight and layout, not from one coloured word.

---

## 5. Imagery

**Photo style:**
- Real people from the community, shot in daylight, candid moments during classes, training and events.
- Subjects are shown as active participants, not as recipients of pity. Crop at chest or waist for group shots, keep faces in frame.
- No stock photos of poverty or distress. No crowds of anonymous children.
- Colour grading stays natural. No heavy filters that push the greens or blues.

**LGPD and consent (beneficiary images, `CLAUDE.md § Constitutional Constraints`):**
1. A beneficiary's photo is personal data. Publish it only with a **separate, written image-use consent** (*termo de uso de imagem*). This is distinct from the signup consent.
2. Minors (under 18): consent is given by a legal guardian.
3. Consent is recorded with the date, the scope (website, social media, print) and the person's signature or electronic acceptance.
4. The person (or guardian) can withdraw consent at any time. The NGO removes the image from public pages within a set period (proposed: 5 business days; NGO to confirm).
5. Photos used for signup or admin purposes are stored in the private store, never in public endpoints or logs.
6. Every image has alt text in pt-BR that describes the scene, not the person's condition. Example: *Turma de dança ensaia no pátio do centro comunitário.*

**Technical:** 16:9 for heroes, 4:3 for project cards. Export WebP with a JPEG fallback. Max 300 KB per image on the public site (proposed).

---

## 6. Layout and spacing

**Spacing scale (4 px base):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px. Use only these values.

**Grid:**
- Desktop: 12 columns, 24 px gutters, maximum content width 1200 px.
- Tablet: 8 columns, 16 px gutters.
- Mobile: 4 columns, 16 px gutters, 16 px side margins.
- Breakpoints: MudBlazor defaults (xs, sm, md, lg, xl). Do not add custom breakpoints.

**Alignment:** left-aligned text by default. Centred text only in the hero. Justified text is not used.

**Shape (radius):**

| Element | Radius |
|---------|--------|
| Input, small badge | 4 px |
| Button | 8 px |
| Card, dialog | 16 px |
| Chip | full pill (999 px) |

One radius on everything is not allowed. The hierarchy is in the radius.

**Elevation:** flat by default. Separate cards with the `surfaceContainer` tone and a 1 px `linesDefault` border, not with shadows. Shadows only on floating menus and dialogs.

**Motion:** one page-load sequence at most. Motion answers a user action (opening, confirming). Respect the reduced-motion setting.

**Focus:** a visible 2 px outline in `primaryText` (`#166E00` light, `#67BF4D` dark), offset 2 px.

---

## 7. Application examples

The brand board (`identity/manual.html`) shows the tokens in one page. The examples below describe the intended composition.

**Home hero:** one image (16:9), H1 in Fraunces, one primary CTA (*Inscreva-se*), one secondary CTA in accent (*Quero colaborar*). The header bar is primary green with black text.

**Project card:** `surfaceContainer` background, 16 px radius, H4 title, caption with the date (*Inscrições abertas até 15/12*), one accent chip (*Esportes*), one lime badge (*Novo*) with dark ink.

**Form field with error:** outline border turns `error`, the error text sits under the field, icon plus words (*Informe seu telefone com DDD.*).

**Edital download:** primary text link (*Baixar edital, PDF, 2 MB*), with the file size and the SHA-256 shown on the detail page (`CLAUDE.md § Constitutional Constraints`).

### 7.1 Do and don't

| Do | Don't |
|----|-------|
| Use the primary green for the one main action. | Use the accent for the main action. |
| Pair every colour state with an icon or words. | Use colour alone to signal an error. |
| Use Fraunces for H1 to H4 and quotes. | Set body copy in Fraunces. |
| Use lime with dark ink on a fill. | Use lime text on a light background. |
| Use sentence case for buttons. | Use ALL CAPS labels or middle-dot meta lines. |
| Keep one accent group per screen. | Mix primary, accent and lime in one small card. |
| Keep the 4 px spacing scale. | Invent values such as 13 px or 22 px. |

---

## 8. MudTheme mapping

The mapping uses the property names in MudBlazor 9.14.0 (`Directory.Packages.props`), verified in the package's XML documentation: `MudTheme.PaletteLight`, `MudTheme.PaletteDark` (`Palette` base members), `MudTheme.Typography` with `H1Typography`…`H6Typography`, `Subtitle1Typography`, `Body1Typography`, `ButtonTypography`, `CaptionTypography`, `OverlineTypography`, `DefaultTypography` (`BaseTypography.FontFamily`, `TextTransform`).

| MudBlazor property | Light | Dark |
|--------------------|-------|------|
| `Primary` | `#3E9528` | `#67BF4D` |
| `PrimaryContrastText` | `#000000` | `#000000` |
| `Secondary` | `#A8CF45` | `#A8CF45` |
| `SecondaryContrastText` | `#151F00` | `#151F00` |
| `Tertiary` | `#3755C5` | `#B8C4FF` |
| `TertiaryContrastText` | `#FFFFFF` | `#000000` |
| `Info` | `#3755C5` | `#B8C4FF` |
| `InfoContrastText` | `#FFFFFF` | `#000000` |
| `Success` | `#0E5300` | `#81DC66` |
| `SuccessContrastText` | `#FFFFFF` | `#000000` |
| `Warning` | `#865300` | `#FFB960` |
| `WarningContrastText` | `#FFFFFF` | `#000000` |
| `Error` | `#BA1A1A` | `#FFB4AB` |
| `ErrorContrastText` | `#FFFFFF` | `#000000` |
| `Background` | `#FAFAF3` | `#121410` |
| `Surface` | `#EEEEE8` | `#1E201C` |
| `TextPrimary` | `#1A1C18` | `#E2E3DC` |
| `TextSecondary` | `#43483F` | `#C3C8BC` |
| `TextDisabled` | `#73796E` | `#8D9387` |
| `AppbarBackground` | `#3E9528` | `#1E201C` |
| `AppbarText` | `#000000` | `#E2E3DC` |
| `DrawerBackground` | `#FAFAF3` | `#121410` |
| `DrawerText` | `#1A1C18` | `#E2E3DC` |
| `LinesDefault` | `#C3C8BC` | `#43483F` |
| `LinesInputs` | `#73796E` | `#8D9387` |

**Typography mapping:**

| MudBlazor type | Font family | Weight | Text transform |
|----------------|-------------|--------|----------------|
| `DefaultTypography` | Source Sans 3, Segoe UI, Roboto, sans-serif | 400 | none |
| `H1Typography` … `H4Typography` | Fraunces, Georgia, serif | 600 | none |
| `H5Typography`, `H6Typography`, `Subtitle1Typography` | Source Sans 3 | 600 / 400 | none |
| `ButtonTypography` | Source Sans 3 | 600 | **none** (MudBlazor default is uppercase; override) |
| `OverlineTypography` | Source Sans 3 | 600 | **none** (override the default uppercase) |
| `CaptionTypography` | Source Sans 3 | 400 | none |

**Code (documentation of the mapping, to be applied in `ProameTheme.cs` after approval):**

```csharp
PaletteLight = new PaletteLight
{
    Primary = "#3E9528", PrimaryContrastText = "#000000",
    Secondary = "#A8CF45", SecondaryContrastText = "#151F00",
    Tertiary = "#3755C5", TertiaryContrastText = "#FFFFFF",
    Info = "#3755C5", InfoContrastText = "#FFFFFF",
    Success = "#0E5300", SuccessContrastText = "#FFFFFF",
    Warning = "#865300", WarningContrastText = "#FFFFFF",
    Error = "#BA1A1A", ErrorContrastText = "#FFFFFF",
    Background = "#FAFAF3", Surface = "#EEEEE8",
    TextPrimary = "#1A1C18", TextSecondary = "#43483F", TextDisabled = "#73796E",
    AppbarBackground = "#3E9528", AppbarText = "#000000",
    DrawerBackground = "#FAFAF3", DrawerText = "#1A1C18",
    LinesDefault = "#C3C8BC", LinesInputs = "#73796E",
},
```

> **Note:** the current `src/Proame.UI/Theme/ProameTheme.cs` still holds the v1 palette (`#4C6707`, etc.). Applying this mapping is a separate governed-theme task (`constraints-registry.md § UI`, D11 sequential-only file). It is not part of this manual.

---

## 9. Accessibility checklist

- All text pairs meet AA (table 3.5). 0 failing pairs.
- Colour is never the only signal. Errors, success and warning use an icon and words.
- Focus outline is visible in both modes (section 6).
- Touch targets at least 44 × 44 CSS px.
- Alt text in pt-BR on every meaningful image (section 5).
- Reduced motion respected.
- The brand board page passes axe-core with 0 serious or critical violations (validation in `identity/manual.html`).

---

## 10. Validation and next steps

1. Helder confirms or overrides Option B (`findings.md`, *Helder's choice*).
2. Run `design:design-critique` on prototype v3 built on this manual.
3. Apply the MudTheme mapping through a governed-theme task.
4. Replace the v1 palette in `ProameTheme.cs` after Helder approval.

---

## 11. Open items

| # | Item | Owner | Blocking |
|---|------|-------|----------|
| 1 | Accent choice (A / B / C) | Helder | No (B is provisional) |
| 2 | Clear space and minimum sizes measured on master artwork | Design | No |
| 3 | CMYK values proofed with the printer's profile | Design + printer | Before print |
| 4 | pt-BR glyph coverage of Fraunces and Source Sans 3 confirmed in the prototype | Design | No |
| 5 | Image consent retention period (proposed 5 business days) | NGO | Before public photos |
| 6 | Final mission wording | NGO | No |

---

## 12. Sources and method

- Accent generation and contrast method: `Docs/Management/cross-cutting/visual-identity-manual-brand-guidelines/accent-options/gen-accent-options.mjs`.
- Token generation: `Docs/Benchmark/prototype/tools/` with `@material/material-color-utilities` 0.3.0.
- Logo files: `Docs/Benchmark/prototype/assets/logo/`.
- MudBlazor 9.14.0 property names: NuGet package XML documentation (`MudBlazor.xml`).
- Fonts: Google Fonts (Fraunces, Source Sans 3), both under SIL OFL 1.1.
- Method sources: `findings.md § Sources`.
