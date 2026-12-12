# PROAME Visual Identity Manual

> **Superseded (2026-12-12):** the UI source of truth is now `Docs/Benchmark/prototype/identity/catalog.html`. This manual is kept as history; its `manual.html`, `identity/index.html` and generator script were removed.

> **Status:** v1.1 · 2026-11-28 · accent **unconfirmed**: Options A, B and C are offered equally; B is only the default shown. **Only Helder confirms the accent** (`findings.md`).
> **Supersedes:** v1.0 (shipped 2026-11-28). The review is recorded in `changes/2026-11-28-identity-review/README.md`.
> **Sources:** `findings.md`, `accent-options/tokens.json` (generated tokens, the single source for every colour value below), `accent-options/gen-accent-options.mjs` (generator and contrast check), `accent-options/measure-logo-colours.mjs` (logo measurement), `Docs/Benchmark/prototype/assets/logo/`, MudBlazor 9.14.0 (`Directory.Packages.props`).
> **Language:** structure in English; sample UI copy in pt-BR (`CLAUDE.md § Constitutional Constraints`).
> **Brand board:** `Docs/Benchmark/prototype/identity/manual.html` (one page, same tokens as this manual) and `identity/index.html` (accent options).

---

## 0. Change log v1.0 → v1.1

| # | Verdict | Change in v1.1 | Section |
|---|---------|----------------|---------|
| 1 | Primary failed AA as text in MudBlazor | `Primary` is `#166E00` (MCU tone 40) with **white** ink. `#3E9528` becomes the `brand` decoration token. Deep logo green `#035C2B` recorded as `brandDeep`. | 3.1, 3.3, 8 |
| 2 | Lime `#A8CF45` was the v1 seed | Re-measured from the logo: `#9ABC26` (light fill), `#9FBA4B` (dark fill). Role kept: fill only, dark ink. `Color.Secondary` forbidden in Text and Outlined variants. | 3.1, 3.7 |
| 3 | Options shown as seeds | Each option lists its real light fill, dark fill and container. | 3.3 |
| 4 | Option C was olive | Rebuilt with harmonize off at hue 60°, contrast-checked (`#D87900`, black ink, 6.65:1). | 3.3 |
| 5 | Option A drifted to pink | Raw hue pinned at 300° (`#6B47BB`). | 3.3 |
| 6 | Wrong hue distance | B is 135° from the brand green (hue 141° vs 276.2°). | 3.3 |
| 7 | B chosen autonomously | B is "provisional, unconfirmed". A, B and C offered equally. | status, 3.3, 11 |
| 8 | Info reused the accent | Info has its own azure; Warning is ochre, decoupled from C; Success is teal (distinct from the brand greens). | 3.3 |
| 9 | Google CDN fonts | Latin-subset woff2 self-hosted, `font-display: swap`, Source Sans 3 preloaded. Heading font A/B (Fraunces vs Source Serif 4) for Helder. pt-BR glyph render done: open item closed. | 4 |
| 10 | MudBlazor mapping incomplete | Full `PaletteLight`, `PaletteDark`, `Typography` and `LayoutProperties` code; rem typography with `clamp()`; `Body2` and `Subtitle2` mapped; `DefaultBorderRadius` note; surface glossary. | 8 |
| 11 | Copy and consistency | Error copy "Confira os campos marcados"; plain-language rule (explain *edital*); §7 card uses one colour group; chip rule made consistent; reversed-logo-on-green rule explicit. | 1, 2.3, 3.8, 7 |
| 12 | Missing sections | Brand-name usage, iconography, state tokens, single-colour and print logo, templates, co-branding, governance and versioning. Imagery: strip EXIF/GPS, images ≤ 150 KB, never show documents or CadÚnico. | 2.4-2.6, 3.6, 5, 6, 7.2, 13 |
| 13 | Needs evidence | Listed as **Open, needs Helder**; not decided here. | 11 |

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

**Plain-language rule:** write for a reader with limited reading practice. Short sentences, one idea each. Never leave a technical word unexplained the first time it appears on a page. *Edital* is explained as *o documento com as regras e as vagas do projeto*; the same applies to *termo de uso de imagem*, *CadÚnico* and any acronym. Prefer the everyday word (*inscrição*, not *cadastro de beneficiário*).

| Situation | Sample copy (pt-BR) |
|-----------|---------------------|
| Primary CTA | Inscreva-se |
| Secondary CTA | Quero colaborar |
| Form error (summary) | Não conseguimos enviar sua inscrição. Confira os campos marcados e tente de novo. |
| Form error (field) | Informe seu telefone com DDD. (shown with an error icon, never colour alone) |
| Empty state | Nenhuma inscrição ainda. Quando alguém se inscrever, a inscrição aparece aqui. |
| Success | Inscrição enviada. Entraremos em contato pelo telefone informado. |
| Consent note | Usamos seus dados só para organizar a inscrição. Você pode pedir a remoção a qualquer momento. |
| Edital download | Baixar edital (PDF, 2 MB) |
| Edital explainer | Edital é o documento com as regras e as vagas do projeto. |

Avoid: *clique aqui*, *Enviar* as the only label on a form, exclamation marks in errors, ALL CAPS labels, and any message that points to a colour (*campos em vermelho*) as the only cue.

---

## 2. Logo

Source files: `Docs/Benchmark/prototype/assets/logo/`.

**Measured colours** (`accent-options/measure-logo-colours.mjs`, sharp pixel sampling of `Logo-PROAME-2-original.png`, near-white and low-chroma pixels dropped, split by HCT hue and tone, per-channel median per cluster):

| Cluster | Share of coloured pixels | Median | Token |
|---------|--------------------------|--------|-------|
| Mid green | 64% | `#448D2A` (theme-builder score pick `#41972A`) | `brand` `#3E9528` (kept as the v1 value; within 4 units per channel) |
| Deep green | 28% | `#035C2B` | `brandDeep` |
| Lime | 8% | `#9ABC26` | `lime` |

### 2.1 Versions

| Version | File(s) | Use on | Do not use on |
|---------|---------|--------|---------------|
| Full colour (symbol + wordmark *PROAME.org*) | `logo-full@1x/2x/3x.png` | Light surfaces (`surface` `#FAFAF3`, white) | Dark surfaces, any green or lime fill, busy photos |
| Reversed (white, for dark and for green) | `logo-light@1x/2x/3x.png` | Dark surfaces (`surface` `#121410`, `surfaceContainer` `#1E201C`), the primary green header bar (`#166E00`), `brandDeep` | Light surfaces, lime fill |
| Symbol only | `logo-symbol@1x/2x/3x.png` | Avatars, favicons, spaces narrower than 120 px | Anywhere the full name is needed for first contact |
| App and web icons | `favicon-32/48.png`, `icon-192/512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `store-512/1024.png`, `og-image.png` | Installed apps, browser tab, link previews | Pages or cards (too small for detail) |

**Reversed logo on green (explicit rule):** on the primary header bar (`#166E00`, light mode) the logo is always the **reversed white** version (white on `#166E00` is 6.43:1). The full-colour logo is never placed on `primary`, `brand`, `brandDeep` or `lime`: its green wordmark disappears. In dark mode the header bar is `surfaceContainer` and the reversed logo is used as well.

### 2.2 Clear space and minimum size

- **Clear space:** keep a margin of at least **x** on every side, where **x** is the height of the capital *P* in the wordmark. No text, image edge or control may enter this margin.
- **Minimum size (proposed, unverified):** full logo 120 px wide on screen, 30 mm wide in print; symbol 24 px on screen (32 px preferred for icons).
- x and the minimum sizes are proposals. They must be confirmed on the master artwork and on a real phone (open item, section 11).

### 2.3 Misuse (never)

1. Stretch, squash, rotate or skew the logo.
2. Recolour it outside the palette (for example the accent colour, or grey).
3. Place the full-colour logo on the primary green, the brand fill (`#3E9528`), `brandDeep` or the lime fill. Use the reversed version on green and dark surfaces.
4. Add shadows, outlines, gradients, glows or effects.
5. Retype the wordmark in another font or recreate the symbol.
6. Put any version on a photo without a solid or very low-detail area behind it.
7. Lock up with partner logos without written approval from the NGO (section 2.6).

### 2.4 Single-colour and print logo

Single-colour versions exist for one-colour print, stamps, embroidery, fax-quality copies and watermarks.

| Version | Colour | Use on |
|---------|--------|--------|
| One colour, deep | `brandDeep` `#035C2B` (white on `#035C2B`: 8.17:1) | Light paper and light surfaces |
| One colour, black | `#000000` | Photocopies, newsprint, stamps |
| One colour, white | `#FFFFFF` | Dark and green backgrounds, photos with a dark area |

The single-colour files are **not yet produced**: they must be cut from the master artwork, not recoloured from the PNGs (open item, section 11). Print needs a vector master and a printer-profile proof.

### 2.5 Brand-name usage

- In running text and on screen: **PROAME** (all caps), the way it is spelt on the logo and on `proame.org`. Do not write *Proame*, *ProAme* or *Pro-Ame* in UI copy.
- Web address and e-mail: lowercase (`proame.org`).
- The legal name and CNPJ appear in the footer and on documents; the NGO supplies the exact wording.
- First reference on a page: *PROAME, ONG de Gama (DF)*, then *PROAME*. Never *a Proame* with an article that contradicts the all-caps form; write *a PROAME*.
- Code identifiers (`Proame.Domain` and so on) are an engineering convention and never show in the UI.

### 2.6 Co-branding

- Partner logos sit beside the PROAME logo, separated by at least **2x** and a thin vertical rule, never overlapping, never inside the clear space.
- Equal optical height; the PROAME logo is not smaller than the partner's.
- Label the relationship in text: *Realização* (PROAME) and *Apoio* (partner).
- Each partner's own misuse rules apply to its logo. Written approval from the NGO is required before any lock-up is published.

---

## 3. Colour

All hex values come from `accent-options/tokens.json`, produced by `accent-options/gen-accent-options.mjs` (Material Color Utilities 0.3.0). Contrast is checked by the same script: **30 pairs × 3 options × 2 modes = 180 checks, 0 failing.**

### 3.1 Roles

| Role | Token (MudBlazor slot) | Light | Dark | Use | Do not use for |
|------|------------------------|-------|------|-----|----------------|
| **Primary** (brand action green) | `Primary` | `#166E00`, ink `#FFFFFF` | `#67BF4D`, ink `#000000` | Primary button, links, text buttons, tabs, header bar, selected navigation, focus ring | Nothing is restricted: `Primary` passes AA as text and as fill |
| **Brand** (logo green) | none (decoration token, `--proame-brand`) | `#3E9528` | `#3E9528` | Logo, illustrations, large fills and hero bands (non-text only) | Text, small icons, anything that needs 4.5:1 (it is 3.62:1 on the page) |
| **Brand deep** | none (`--proame-brand-deep`) | `#035C2B` | `#035C2B` | Single-colour logo, deep bands with white ink (8.17:1) | Body text on dark surfaces |
| **Lime** | `Secondary` | `#9ABC26`, ink `#161E00` | `#9FBA4B`, ink `#161E00` | Highlight badges (*Novo*), small highlight fills, illustrations | Any text, any outline, `Variant.Text` or `Variant.Outlined` (lime on the page is 2.09:1) |
| **Accent** (Option A, B or C) | `Tertiary` | see 3.3 | see 3.3 | Secondary CTA, selected filter chips, one info highlight | Links, primary CTA, errors, success |
| **Neutral** | `Background`, `Surface`, `TextPrimary`, `TextSecondary`, `LinesDefault`, `LinesInputs` | see 3.3 | see 3.3 | Page, cards, text, borders | Brand moments |
| **Semantic** | `Success` (teal), `Warning` (ochre), `Error` (red), `Info` (azure) | see 3.3 | see 3.3 | Feedback messages and states, always with an icon and words | Decoration |

**Accent rule:** the accent appears on at most one element group per screen (one secondary CTA, or one chip row, or one info highlight). It is never the primary action.

**Colour group rule:** a card or small component uses **one** colour group beyond neutrals and the primary link: either the accent, or lime. Never primary + accent + lime together.

**Links:** body links use `Primary` (`#166E00` light, `#67BF4D` dark), underlined, so the cue is not colour alone. Two link colours would confuse the reader.

### 3.2 Proportions (60-30-10)

| Share | Colour family | Typical screen |
|-------|---------------|----------------|
| ~60% | Neutrals (page and cards) | Background, cards, body text |
| ~30% | Primary and brand green | Header bar, primary buttons, logo, bands |
| ~10% | Lime and accent together (accent alone at most ~5%) | Highlight badges, one secondary CTA, chips |

> The 60-30-10 split is a rule of thumb. No authoritative source was found (`findings.md`). **Open, needs Helder:** measure it on the real v3 screens before it becomes a rule (section 11).

### 3.3 Token tables

Generated per option. Neutrals, primary, brand, lime and semantic tokens are identical in A, B and C; only the accent differs. Unless a token is listed as differing, every row applies to all three options.

**Shared tokens (A, B, C)**

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `surface` | `#FAFAF3` | `#121410` | Page background (MudBlazor `Background`) |
| `surfaceContainer` | `#EEEEE8` | `#1E201C` | Cards, panels (MudBlazor `Surface`) |
| `onSurface` | `#1A1C18` | `#E2E3DC` | Body text |
| `onSurfaceVariant` | `#43483F` | `#C3C8BC` | Secondary text |
| `outline` | `#73796E` | `#8D9387` | Input borders (non-text) |
| `lines` | `#C3C8BC` | `#43483F` | Dividers, mandatory 1 px card border |
| `primary` | `#166E00` | `#67BF4D` | Action green fill and text |
| `onPrimary` | `#FFFFFF` | `#000000` | Ink on primary |
| `primaryContainer` | `#9CF97F` | `#0E5300` | Tonal button, selected item |
| `onPrimaryContainer` | `#032100` | `#9CF97F` | Ink on primaryContainer |
| `primaryHover` | `#297A14` | `#5FB047` | Primary fill with the 8% hover layer |
| `primaryPressed` | `#2D7D1A` | `#5DAC45` | Primary fill with the 10% pressed layer |
| `brand` | `#3E9528` | `#3E9528` | Decoration only |
| `brandDeep` | `#035C2B` | `#035C2B` | Decoration, single-colour logo |
| `lime` | `#9ABC26` | `#9FBA4B` | Lime fill (dark mode slightly desaturated) |
| `onLime` | `#161E00` | `#161E00` | Dark ink on lime |
| `error` | `#CC2925` | `#FFB4AB` | Error text, icon and fill |
| `errorFill` | `#BA1A1A` | `#FFB4AB` | Destructive button fill (white ink, 6.46:1) |
| `onErrorFill` | `#FFFFFF` | `#000000` | Ink on errorFill |
| `errorContainer` / `onErrorContainer` | `#FFDAD6` / `#410002` | `#93000A` / `#FFDAD6` | Error alert |
| `success` (teal, hue 178°) | `#2A7766` | `#8BD5C0` | Success text and icon |
| `successContainer` / `onSuccessContainer` | `#A6F1DC` / `#002019` | `#005143` / `#A6F1DC` | Success alert |
| `warning` (ochre, hue 92°) | `#826700` | `#EAC248` | Warning text and icon |
| `warningContainer` / `onWarningContainer` | `#FFE08A` / `#241A00` | `#574400` / `#FFE08A` | Warning alert |
| `info` (azure, hue 245°) | `#2C709E` | `#91CDFF` | Info text and icon |
| `infoContainer` / `onInfoContainer` | `#CCE5FF` / `#001E31` | `#004B72` / `#CCE5FF` | Info alert |

Semantic decisions: Info has its own azure and no longer reuses the accent. Warning is ochre and no longer shares a hue with Option C. Success is teal because the earlier dark green (`#0E5300`) was too close to the brand greens; teal was evaluated and adopted.

**Accent tokens per option (the real light fill, dark fill and container, not seeds)**

| Option | Hue (HCT) | Light `accent` / `onAccent` | Light container / on-container | Dark `accent` / `onAccent` | Dark container / on-container |
|--------|-----------|------------------------------|--------------------------------|-----------------------------|--------------------------------|
| **A** Complementary purple | 300° (raw hue pinned) | `#6B47BB` / `#FFFFFF` | `#E9DDFF` / `#23005C` | `#D0BCFF` / `#000000` | `#522CA2` / `#E9DDFF` |
| **B** Split-complementary blue-violet (135° from brand) | 276.2° | `#3755C5` / `#FFFFFF` | `#DDE1FF` / `#001454` | `#B8C4FF` / `#000000` | `#173AAC` / `#DDE1FF` |
| **C** Warm amber (harmonize off) | 60° | `#D87900` / `#000000` | `#FFDCC1` / `#2E1500` | `#FFB779` / `#000000` | `#6C3A00` / `#FFDCC1` |

**Option C caveat:** the amber fill is `#D87900` with **black** ink (6.65:1). `#D87900` on the page is 3.01:1, so it is a fill and a non-text colour only. With Option C, `Color.Tertiary` in `Variant.Text` or `Variant.Outlined` is forbidden in light mode (same rule as lime). Options A and B pass as text (6.18 and 6.13).

**Accent state layers (hover and pressed fills for the accent) are not generated yet.** `tokens.json` has them for primary only (open item, section 11).

### 3.4 HEX, RGB and CMYK

| Colour | HEX | RGB | CMYK (naive) |
|--------|-----|-----|--------------|
| Primary (light) | `#166E00` | 22, 110, 0 | 80, 0, 100, 57 |
| Brand green | `#3E9528` | 62, 149, 40 | 58, 0, 73, 42 |
| Brand deep | `#035C2B` | 3, 92, 43 | 97, 0, 53, 64 |
| Lime (light fill) | `#9ABC26` | 154, 188, 38 | 18, 0, 80, 26 |
| Accent A (light fill) | `#6B47BB` | 107, 71, 187 | 43, 62, 0, 27 |
| Accent B (light fill) | `#3755C5` | 55, 85, 197 | 72, 57, 0, 23 |
| Accent C (light fill) | `#D87900` | 216, 121, 0 | 0, 44, 100, 15 |
| Error (fill) | `#BA1A1A` | 186, 26, 26 | 0, 86, 86, 27 |
| Surface (light) | `#FAFAF3` | 250, 250, 243 | 0, 0, 3, 2 |
| Ink | `#000000` | 0, 0, 0 | 0, 0, 0, 100 |

**CMYK caveat:** the values are a naive RGB-to-CMYK conversion, not ICC-based. Proof against the printer's profile before any print run. Lime, the purple and the amber may shift in CMYK.

### 3.5 Contrast table

WCAG 2.x thresholds: text 4.5:1, non-text UI 3:1. Ratios from `gen-accent-options.mjs` (30 pairs × 2 modes × 3 options). Option-independent pairs once; accent pairs per option.

| Pair (fg / bg) | Use | Light | Dark | Result |
|----------------|-----|-------|------|--------|
| `onPrimary` / `primary` | Primary button | 6.43 | 9.14 | AA |
| `onPrimary` / `primaryHover` | Button, hover | 5.40 | 7.79 | AA |
| `onPrimary` / `primaryPressed` | Button, pressed | 5.17 | 7.45 | AA |
| `primary` / `surface` | Link, text button, tab | 6.14 | 8.06 | AA |
| `primary` / `surfaceContainer` | Link on card | 5.52 | 7.15 | AA |
| `onPrimaryContainer` / `primaryContainer` | Tonal button | 13.32 | 7.21 | AAA |
| `onSurface` / `surface` | Body text | 16.38 | 14.34 | AAA |
| `onSurface` / `surfaceContainer` | Card text | 14.74 | 12.71 | AAA |
| `onSurfaceVariant` / `surface` | Caption on page | 8.95 | 10.86 | AAA |
| `onSurfaceVariant` / `surfaceContainer` | Caption on card | 8.06 | 9.63 | AAA |
| `onLime` / `lime` | Lime badge | 7.87 | 7.87 | AAA |
| `error` / `surface` | Error text | 5.12 | 10.91 | AA |
| `onErrorFill` / `errorFill` | Destructive button | 6.46 | 12.37 | AA |
| `onErrorContainer` / `errorContainer` | Error alert | 13.26 | 7.24 | AAA |
| `success` / `surface` | Success text | 5.10 | 10.92 | AA |
| `onSuccessContainer` / `successContainer` | Success alert | 13.30 | 7.19 | AAA |
| `warning` / `surface` | Warning text | 5.15 | 10.86 | AA |
| `onWarningContainer` / `warningContainer` | Warning alert | 13.32 | 7.29 | AAA |
| `info` / `surface` | Info text | 5.11 | 10.92 | AA |
| `onInfoContainer` / `infoContainer` | Info alert | 13.19 | 7.21 | AAA |
| `outline` / `surface` | Input border (non-text, 3:1) | 4.27 | 5.87 | pass |
| `outline` / `surfaceContainer` | Input border on card (non-text) | 3.85 | 5.21 | pass |
| `onAccent` / `accent` | Accent button: A / B / C | 6.47 / 6.43 / 6.65 | 12.32 / 12.38 / 12.30 | AA |
| `onAccentContainer` / `accentContainer` | Chip: A / B / C | 13.26 / 13.26 / 13.29 | 7.25 / 7.28 / 7.25 | AAA |
| `accent` / `surface` | Accent fill vs page (non-text, 3:1): A / B / C | 6.18 / 6.13 / 3.01 | 10.87 / 10.92 / 10.85 | pass (C: not for text) |

Outside the table: white on `brand` is 3.79:1 and `brand` on the page is 3.62:1 (non-text only); lime on the page is 2.09:1 (fill with dark ink only).

**Not allowed:** white text on `brand` (3.79:1), `brand` or lime as text, lime in text or outlined variants, and Option C's accent as text on a light surface.

**Disabled states** are exempt from WCAG contrast. Use `onSurface` at 38% opacity.

**Result:** 180 checks, 0 failing.

### 3.6 State tokens

State layers follow Material 3: a layer of the content colour over the container.

| State | Rule | Light example (primary button) | Dark example |
|-------|------|--------------------------------|--------------|
| Default | the token itself | `#166E00` | `#67BF4D` |
| Hover | 8% layer | `primaryHover` `#297A14` | `#5FB047` |
| Pressed | 10% layer | `primaryPressed` `#2D7D1A` | `#5DAC45` |
| Focus | visible ring, 2 px `primary`, offset 2 px; 10% layer on the control | ring `#166E00` (6.14:1 on the page) | ring `#67BF4D` |
| Selected | `primaryContainer` fill with `onPrimaryContainer` ink | `#9CF97F` / `#032100` | `#0E5300` / `#9CF97F` |
| Disabled | content at 38% opacity, container at 12% | exempt from contrast | exempt |
| Error | `error` outline and icon, message below the field | `#CC2925` | `#FFB4AB` |

Hover and pressed values exist for the primary fill only. The accent, lime and error fills reuse the same 8% and 10% rule until their values are generated.

### 3.7 Lime and MudBlazor

`Color.Secondary` maps to lime. MudBlazor uses the slot as text colour in `Variant.Text` and as text and border colour in `Variant.Outlined`; lime fails there (2.09:1). **Rule:** `Color.Secondary` only in `Variant.Filled` (ink `SecondaryContrastText`), as badges and highlight fills. A code review checks this until a lint rule exists.

### 3.8 Chips

One consistent rule in the manual and in v3: **category and status chips are neutral** (`surfaceContainer` fill, 1 px `outline` border, `onSurfaceVariant` text). The accent (`accentContainer` fill, `onAccentContainer` text) is used only for the **selected** filter chip, once per screen. This keeps the accent to one element group. Chip shape: full pill (999 px).

---

## 4. Typography

| Role | Family | Licence | Why |
|------|--------|---------|-----|
| Headings | **Fraunces** (current) or **Source Serif 4** (candidate), weight 600 | SIL OFL 1.1 | A serif for display gives the NGO an editorial, warm voice. **The heading font is an open A/B for Helder** (below). |
| Body, UI, forms, buttons | **Source Sans 3** (variable, weight 200-900) | SIL OFL 1.1 | Neutral, very legible at small sizes, full latin glyph set for pt-BR. |

Two families, clearly distinct. No third family.

**Heading font A/B (open, needs Helder):**

| | Fraunces 600 | Source Serif 4 600 |
|---|--------------|--------------------|
| Character | Soft, high-contrast display serif, recognisable | Sober, text-oriented transitional serif |
| Risk | Common in current AI-generated designs (`frontend-design` `SKILL.md:39`); legibility for low-literacy readers is unverified | Less distinctive |
| Files | `Fraunces-600-latin.woff2` | `SourceSerif4-600-latin.woff2` |

Both are self-hosted and ready, so v3 can switch between them. The decision is Helder's.

**Self-hosting (LGPD and offline use):** no request goes to Google Fonts, so no visitor IP leaves the site. Files live in `Docs/Benchmark/prototype/assets/fonts/` (latin subset only, one weight per heading font, OFL texts included). `@font-face` uses `font-display: swap`; Source Sans 3 is preloaded (`<link rel="preload" as="font" type="font/woff2" crossorigin>`). **pt-BR glyph coverage** (ã, ç, õ, é, ê, à, ü, º, ª) was confirmed with one render of both candidates and Source Sans 3: open item closed.

### 4.1 Scale (major third, 1.25 ratio, base 16 px)

Sizes are rem (`1rem = 16px`) so the user's browser font setting scales them. Mobile steps down with CSS `clamp()` because MudBlazor typography has no breakpoints.

| Level | Font | Desktop size / line height | Mobile size (360 px) | Weight |
|-------|------|----------------------------|----------------------|--------|
| H1 | Heading font | 2.75rem (44 px) / 1.2 | 2.25rem (36 px) | 600 |
| H2 | Heading font | 2.25rem (36 px) / 1.2 | 1.875rem (30 px) | 600 |
| H3 | Heading font | 1.875rem (30 px) / 1.2 | 1.5625rem (25 px) | 600 |
| H4 | Heading font | 1.5rem (24 px) / 1.3 | 1.25rem (20 px) | 600 |
| H5 | Source Sans 3 | 1.25rem (20 px) / 1.4 | same | 600 |
| H6 | Source Sans 3 | 1rem (16 px) / 1.5 | same | 600 |
| Subtitle1 | Source Sans 3 | 1.25rem (20 px) / 1.4 | same | 400 |
| Subtitle2 | Source Sans 3 | 1rem (16 px) / 1.5 | same | 500 |
| Body1 | Source Sans 3 | 1rem (16 px) / 1.5 | same | 400 |
| Body2 | Source Sans 3 | 1rem (16 px) / 1.5 | same | 400 |
| Caption | Source Sans 3 | 0.875rem (14 px) / 1.43 | same | 400 |
| Button | Source Sans 3 | 1rem (16 px) / 1.5 | same | 600 |
| Overline | Source Sans 3 | 0.875rem (14 px) / 1.43 | same | 600 |

**Rules:**
- **Measure:** body lines run **66 characters** ideally, **75 at most** (`CLAUDE.md`: under 80). Constrain article and form containers to `max-width: 66ch` to `75ch`.
- Body line height 1.5 at least. Headings 1.2 (H1 to H3), 1.3 (H4).
- Button and label text is sentence case. `TextTransform` is `none` (no all-caps labels).
- `Body2` equals `Body1` (16 px): MudBlazor uses `Body2` for lists, tables and menus, which the community reads at length. Only `Caption` is 14 px.
- Dark surfaces are never pure black (`#121410`); body text is never pure white (`#E2E3DC`).
- No single-word emphasis inside a headline. Emphasis comes from weight and layout, not from one coloured word.
- Body 17 px on phones (root 106.25% below 600 px) is **open, needs Helder** (section 11); everything is in rem so it is one root change.

---

## 5. Imagery

**Photo style:**
- Real people from the community, shot in daylight, candid moments during classes, training and events.
- Subjects are shown as active participants, not as recipients of pity. Crop at chest or waist for group shots, keep faces in frame.
- No stock photos of poverty or distress. No crowds of anonymous children.
- **Never show documents, forms, ID cards, signup sheets, screens with personal data or the CadÚnico card**, even blurred or in the background.
- Colour grading stays natural. No heavy filters that push the greens or blues.

**LGPD and consent (beneficiary images, `CLAUDE.md § Constitutional Constraints`):**
1. A beneficiary's photo is personal data. Publish it only with a **separate, written image-use consent** (*termo de uso de imagem*). This is distinct from the signup consent.
2. Minors (under 18): consent is given by a legal guardian.
3. Consent is recorded with the date, the scope (website, social media, print) and the person's signature or electronic acceptance.
4. The person (or guardian) can withdraw consent at any time. The NGO removes the image from public pages within a set period (proposed: 5 business days; NGO to confirm).
5. Photos used for signup or admin purposes are stored in the private store, never in public endpoints or logs.
6. Every image has alt text in pt-BR that describes the scene, not the person's condition. Example: *Turma de dança ensaia no pátio do centro comunitário.*
7. **Strip all EXIF and GPS metadata** before publishing (location of a beneficiary's home or of the class is personal data). The upload pipeline does it; nobody relies on the camera setting.

**Technical:** 16:9 for heroes, 4:3 for project cards. Export WebP with a JPEG fallback. **Maximum 150 KB per image** on the public site (reduced from 300 KB: low-end phones and mobile data in the target community).

---

## 6. Layout, spacing and iconography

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

One radius on everything is not allowed. The hierarchy is in the radius. (MudBlazor has a single `DefaultBorderRadius`; section 8 says how the hierarchy is kept.)

**Elevation:** flat by default. Separate cards from the page with the `surfaceContainer` tone **and a mandatory 1 px `lines` border** (the tone difference alone is below 3:1), not with shadows. Shadows only on floating menus and dialogs.

**Motion (proposal):** 150 ms for hover and focus, 250 ms for enter and exit, easing `cubic-bezier(0.2, 0, 0, 1)`. At most one page-load sequence. Motion answers a user action (opening, confirming). `prefers-reduced-motion: reduce` turns transitions off.

**Focus:** a visible 2 px outline in `primary` (`#166E00` light, `#67BF4D` dark), offset 2 px, on every interactive element.

**Touch targets:** at least 48 × 48 dp (WCAG 2.5.5 asks 44 px; 48 dp is the Material and Android guideline).

### 6.1 Iconography

- One set: the MudBlazor Material icons (`Icons.Material.Outlined`). No second icon library, no emoji as icons.
- Size 24 px (20 px dense, 32 px feature). Colour `currentColor`, taken from the text token beside it.
- An icon that carries meaning always has text or an `aria-label` in pt-BR. Status (error, success, warning, info) is always icon **and** words.
- Decorative icons are `aria-hidden`.

---

## 7. Application examples

The brand board (`identity/manual.html`) shows the tokens in one page. The examples below describe the intended composition.

**Home hero:** one image (16:9), H1 in the heading font, one primary CTA (*Inscreva-se*), one secondary CTA in accent (*Quero colaborar*). The header bar is primary green (`#166E00`) with white text and the reversed logo.

**Project card:** `surfaceContainer` background with the 1 px `lines` border, 16 px radius, H4 title, caption with the date (*Inscrições abertas até 15/12*), one **neutral** category chip (*Esportes*). The card's single colour group is **either** a lime *Novo* badge (dark ink) **or** nothing; the accent never appears on a card. The primary green appears only in the card link.

**Form field with error:** outline border turns `error`, the error icon and text sit under the field (*Informe seu telefone com DDD.*), and the form summary says *Confira os campos marcados* with links to each field.

**Edital download:** primary text link (*Baixar edital (PDF, 2 MB)*), the explainer *Edital é o documento com as regras e as vagas do projeto.*, and the file size and SHA-256 shown on the detail page (`CLAUDE.md § Constitutional Constraints`).

### 7.1 Do and don't

| Do | Don't |
|----|-------|
| Use the primary green for the one main action. | Use the accent for the main action. |
| Pair every colour state with an icon or words. | Use colour alone to signal an error, or say *campos em vermelho*. |
| Use the heading font for H1 to H4 and quotes. | Set body copy in the heading font. |
| Use lime with dark ink on a fill. | Use lime text or an outlined lime control. |
| Use sentence case for buttons. | Use ALL CAPS labels or middle-dot meta lines. |
| Keep one colour group per small component. | Mix primary, accent and lime in one card. |
| Use neutral chips; accent only for the selected filter. | Fill every chip with the accent. |
| Use the reversed logo on the green header. | Put the full-colour logo on any green fill. |
| Explain *edital* and other technical words. | Assume the reader knows the jargon. |
| Keep the 4 px spacing scale. | Invent values such as 13 px or 22 px. |

### 7.2 Templates

The rules below define what a template contains. The master files are not produced yet (open item, section 11).

| Template | Format | Rules |
|----------|--------|-------|
| Social post | 1080 × 1080 and 1080 × 1350 | `surface` or `brandDeep` background; heading font for the headline (max 7 words); one photo; reversed or full logo per section 2.1 in the bottom-left clear space; one colour group; alt text in the caption. |
| WhatsApp message and share card | text + 1200 × 630 `og-image` | Plain text first (no image-only messages); use *você*, one next step, link to `proame.org`; never include personal data of a beneficiary. |
| Edital PDF | A4, portrait | Cover: logo (full colour on white), title in the heading font, edital number and date; body in Source Sans 3 at 11 pt, one column; page numbers; a footer with the SHA-256 and *Edital é o documento…* explainer on the first page. Tagged PDF with a title and language `pt-BR`. |
| Certificate | A4, landscape | White or `surface` background; heading font for the name; the logo at the top centre; two signature lines; a verification code; one-colour (`brandDeep`) print must remain legible. No photo of the participant. |

---

## 8. MudTheme mapping

The mapping uses the property names in MudBlazor **9.14.0** (`Directory.Packages.props`): `MudTheme.PaletteLight`, `MudTheme.PaletteDark`, `MudTheme.Typography`, `MudTheme.LayoutProperties`, `MudTheme.PseudoCss`. Verified against the package's `MudBlazor.xml` and Context7. **Verification note:** the MudBlazor MCP server in this environment serves v9.5.0 and does not document `Palette`, `Typography` or `LayoutProperties`, so it was **not** the source; this mismatch is reported to Helder. Names must be re-checked in the governed theme task against the compiler.

### 8.1 Glossary: manual token ↔ MudBlazor slot

| Manual token | MudBlazor slot | Note |
|--------------|----------------|------|
| `surface` | `Background` | Page background. **Names are swapped on purpose; do not "fix" them.** |
| `surfaceContainer` | `Surface` | Cards (`MudPaper`, `MudCard`), app bar in dark mode |
| `onSurface` | `TextPrimary` | |
| `onSurfaceVariant` | `TextSecondary`, `ActionDefault`, `DrawerIcon` | |
| `outline` | `LinesInputs` | Input borders |
| `lines` | `LinesDefault`, `Divider`, `TableLines` | |
| `primary` / `onPrimary` | `Primary` / `PrimaryContrastText` | |
| `primaryHover` | `PrimaryDarken` | MudBlazor uses the `*Darken` slot as the filled-button hover fill; in PROAME it is lighter because the layer is white. |
| `lime` / `onLime` | `Secondary` / `SecondaryContrastText` | Filled variant only (3.7) |
| `accent` / `onAccent` | `Tertiary` / `TertiaryContrastText` | Option-dependent |
| `error`, `success`, `warning`, `info` | `Error`, `Success`, `Warning`, `Info` (+ `*ContrastText`) | |
| `brand`, `brandDeep`, every `*Container` | **no slot** | Emitted as CSS custom properties `--proame-brand`, `--proame-brand-deep`, `--proame-*-container`. How they are emitted (theme `PseudoCss` or a theme-owned stylesheet) is for the governed theme task to decide. |

### 8.2 Palette

Applied through `ProameTheme.cs` in a later governed task. This code documents the mapping; it has **not** been compiled. Tertiary shows Option B (default); A and C values are in the comments.

```csharp
PaletteLight = new PaletteLight
{
    Primary = "#166E00", PrimaryContrastText = "#FFFFFF",
    PrimaryDarken = "#297A14",                       // hover fill (primaryHover)
    Secondary = "#9ABC26", SecondaryContrastText = "#161E00",   // Filled variant only
    Tertiary = "#3755C5", TertiaryContrastText = "#FFFFFF",     // A "#6B47BB"/#FFFFFF, C "#D87900"/#000000
    Info = "#2C709E", InfoContrastText = "#FFFFFF",
    Success = "#2A7766", SuccessContrastText = "#FFFFFF",
    Warning = "#826700", WarningContrastText = "#FFFFFF",
    Error = "#CC2925", ErrorContrastText = "#FFFFFF",
    ErrorDarken = "#BA1A1A",                         // destructive hover / errorFill
    Background = "#FAFAF3", Surface = "#EEEEE8",     // surface, surfaceContainer
    TextPrimary = "#1A1C18", TextSecondary = "#43483F", TextDisabled = "#1A1C1861",
    ActionDefault = "#43483F", ActionDisabled = "#1A1C1861", ActionDisabledBackground = "#1A1C181F",
    AppbarBackground = "#166E00", AppbarText = "#FFFFFF",
    DrawerBackground = "#FAFAF3", DrawerText = "#1A1C18", DrawerIcon = "#43483F",
    LinesDefault = "#C3C8BC", LinesInputs = "#73796E",
    Divider = "#C3C8BC", DividerLight = "#C3C8BC", TableLines = "#C3C8BC",
    HoverOpacity = 0.08, RippleOpacity = 0.10,       // state layers (3.6)
},
PaletteDark = new PaletteDark
{
    Primary = "#67BF4D", PrimaryContrastText = "#000000",
    PrimaryDarken = "#5FB047",
    Secondary = "#9FBA4B", SecondaryContrastText = "#161E00",
    Tertiary = "#B8C4FF", TertiaryContrastText = "#000000",     // A "#D0BCFF", C "#FFB779"
    Info = "#91CDFF", InfoContrastText = "#000000",
    Success = "#8BD5C0", SuccessContrastText = "#000000",
    Warning = "#EAC248", WarningContrastText = "#000000",
    Error = "#FFB4AB", ErrorContrastText = "#000000",
    Background = "#121410", Surface = "#1E201C",
    TextPrimary = "#E2E3DC", TextSecondary = "#C3C8BC", TextDisabled = "#E2E3DC61",
    ActionDefault = "#C3C8BC", ActionDisabled = "#E2E3DC61", ActionDisabledBackground = "#E2E3DC1F",
    AppbarBackground = "#1E201C", AppbarText = "#E2E3DC",
    DrawerBackground = "#121410", DrawerText = "#E2E3DC", DrawerIcon = "#C3C8BC",
    LinesDefault = "#43483F", LinesInputs = "#8D9387",
    Divider = "#43483F", DividerLight = "#43483F", TableLines = "#43483F",
    HoverOpacity = 0.08, RippleOpacity = 0.10,
},
```

> <!-- impl decision: Error slot is #CC2925 (white ink 5.37:1) so it passes as text and as fill; errorFill #BA1A1A is the hover/destructive variant via ErrorDarken. Pressed uses RippleOpacity because MudBlazor has no pressed slot. -->

### 8.3 Typography

`FontFamily` is a `string[]`; size, weight, line height and letter spacing are strings. `TextTransform = "none"` overrides MudBlazor's uppercase default for `Button` and `Overline`.

```csharp
Typography = new Typography
{
    Default  = new DefaultTypography  { FontFamily = ["Source Sans 3", "Segoe UI", "Roboto", "sans-serif"], FontSize = "1rem", FontWeight = "400", LineHeight = "1.5", LetterSpacing = "0", TextTransform = "none" },
    H1       = new H1Typography       { FontFamily = Heading, FontSize = "clamp(2.25rem, 2.036rem + 0.952vw, 2.75rem)",    FontWeight = "600", LineHeight = "1.2", LetterSpacing = "0" },
    H2       = new H2Typography       { FontFamily = Heading, FontSize = "clamp(1.875rem, 1.714rem + 0.714vw, 2.25rem)",   FontWeight = "600", LineHeight = "1.2", LetterSpacing = "0" },
    H3       = new H3Typography       { FontFamily = Heading, FontSize = "clamp(1.5625rem, 1.429rem + 0.595vw, 1.875rem)", FontWeight = "600", LineHeight = "1.2", LetterSpacing = "0" },
    H4       = new H4Typography       { FontFamily = Heading, FontSize = "clamp(1.25rem, 1.143rem + 0.476vw, 1.5rem)",     FontWeight = "600", LineHeight = "1.3", LetterSpacing = "0" },
    H5       = new H5Typography       { FontSize = "1.25rem",  FontWeight = "600", LineHeight = "1.4",  LetterSpacing = "0" },
    H6       = new H6Typography       { FontSize = "1rem",     FontWeight = "600", LineHeight = "1.5",  LetterSpacing = "0" },
    Subtitle1 = new Subtitle1Typography { FontSize = "1.25rem", FontWeight = "400", LineHeight = "1.4", LetterSpacing = "0" },
    Subtitle2 = new Subtitle2Typography { FontSize = "1rem",    FontWeight = "500", LineHeight = "1.5", LetterSpacing = "0" },
    Body1    = new Body1Typography    { FontSize = "1rem",     FontWeight = "400", LineHeight = "1.5",  LetterSpacing = "0" },
    Body2    = new Body2Typography    { FontSize = "1rem",     FontWeight = "400", LineHeight = "1.5",  LetterSpacing = "0" },
    Caption  = new CaptionTypography  { FontSize = "0.875rem", FontWeight = "400", LineHeight = "1.43", LetterSpacing = "0" },
    Button   = new ButtonTypography   { FontSize = "1rem",     FontWeight = "600", LineHeight = "1.5",  LetterSpacing = "0", TextTransform = "none" },
    Overline = new OverlineTypography { FontSize = "0.875rem", FontWeight = "600", LineHeight = "1.43", LetterSpacing = "0", TextTransform = "none" },
},
```

`Heading` is `["Fraunces", "Georgia", "serif"]` or `["Source Serif 4", "Georgia", "serif"]` according to the font decision. The `clamp()` values interpolate linearly between a 360 px viewport (mobile size) and a 1200 px viewport (desktop size); they must be checked at 200% zoom.

### 8.4 Layout and shape

```csharp
LayoutProperties = new LayoutProperties { DefaultBorderRadius = "8px" },
```

`DefaultBorderRadius` is a string (default `"4px"`) and is the **single** radius MudBlazor applies to buttons, papers, cards and inputs. PROAME's hierarchy (4 / 8 / 16 / 999 px, section 6) therefore sets the default to **8 px (buttons)** and overrides the others with theme-owned CSS classes: inputs 4 px, cards and dialogs 16 px, chips 999 px. Those overrides live in the theme's stylesheet, not in components (no hard-coded values in `Proame.UI` components).

> **Note:** the current `src/Proame.UI/Theme/ProameTheme.cs` still holds the v1 palette (`#4C6707`, etc.). Applying this mapping is a separate governed-theme task (`constraints-registry.md § UI`, D11 sequential-only file). It is not part of this manual.

---

## 9. Accessibility checklist

- All text pairs meet AA (section 3.5): 180 checks, 0 failing.
- Colour is never the only signal. Errors, success, warning and info use an icon and words; links are underlined.
- Focus outline is visible in both modes (sections 3.6 and 6).
- Touch targets at least 48 × 48 dp.
- Alt text in pt-BR on every meaningful image (section 5).
- Reduced motion respected.
- Body measure 66 to 75 characters; text scales with the user's font setting (rem).
- Both brand-board pages pass axe-core with 0 violations (`identity/index.html`, `identity/manual.html`), run after the fonts were self-hosted.

---

## 10. Validation and next steps

1. **Helder confirms the accent** (A, B or C) and the heading font (Fraunces or Source Serif 4). Until then B and Fraunces are only the defaults shown.
2. Prototype v3 demonstrates A, B and C with a token swap (`prototype-v3-redesign-parity-tool-guided` plan, Phase 2).
3. Run `design:design-critique` on prototype v3 built on this manual; measure 60-30-10 and test logo sizes on a real phone.
4. Apply the MudTheme mapping through a governed-theme task (section 8) after Helder approves the accent.

---

## 11. Open items

| # | Item | Owner | Blocking |
|---|------|-------|----------|
| 1 | **Accent choice (A / B / C): unconfirmed.** Only Helder confirms. | Helder | Theme task |
| 2 | **Heading font: Fraunces vs Source Serif 4** (A/B in v3) | Helder | Theme task |
| 3 | **Open, needs Helder:** 60-30-10 proportions, measured on v3 screens | Helder + Design | No |
| 4 | **Open, needs Helder:** logo minimum sizes (120 px full, 24 px symbol are proposals), tested on a real phone | Helder + Design | No |
| 5 | **Open, needs Helder:** a warm accent (C) against the political reading of the green and yellow Brazil-flag colours | Helder | Only if C |
| 6 | **Open, needs Helder:** Fraunces legibility for low-literacy readers | Helder + NGO | Font decision |
| 7 | **Open, needs Helder:** body 17 px on phones (root 106.25% below 600 px) | Helder | No |
| 8 | Master artwork: x measured, single-colour and print logo files produced | Design | Before print |
| 9 | CMYK proofed with the printer's profile | Design + printer | Before print |
| 10 | Generator gaps: no tokens for spacing, shape, motion or focus ring; no accent hover and pressed values | Design | Theme task |
| 11 | Template master files (social, WhatsApp, edital PDF, certificate) | Design | No |
| 12 | Image consent retention period (proposed 5 business days) | NGO | Before public photos |
| 13 | Final mission wording, legal name, CNPJ | NGO | No |
| 14 | MudBlazor MCP serves v9.5.0 (project uses 9.14.0): property names re-checked against the compiler in the theme task | Implementor | Theme task |

Closed in v1.1: pt-BR glyph coverage (one render, section 4).

---

## 12. Sources and method

- Accent generation and contrast method: `accent-options/gen-accent-options.mjs`; tokens: `accent-options/tokens.json`; logo measurement: `accent-options/measure-logo-colours.mjs`.
- Token generation library: `@material/material-color-utilities` 0.3.0 (`Docs/Benchmark/prototype/tools/`).
- Logo files: `Docs/Benchmark/prototype/assets/logo/`.
- MudBlazor 9.14.0 property names: NuGet package XML documentation (`MudBlazor.xml`) and Context7.
- Fonts: Fraunces, Source Sans 3, Source Serif 4 (SIL OFL 1.1), self-hosted from `Docs/Benchmark/prototype/assets/fonts/`.
- Tool passes (findings in `findings.md`): `design:design-system` token audit, `ux/visual-design` skill with `color.md` and `typography.md`, `design:accessibility-review` with axe.
- Method sources: `findings.md § Sources`.

---

## 13. Governance and versioning

- **Owner:** Helder (architect and technical auditor). The NGO approves wording and imagery policy.
- **Versioning:** `MAJOR.MINOR`. A change to the logo, the primary colour, the accent or the heading font is a **major** change. Added sections, corrected values or new tokens are **minor**.
- **Single source of truth:** colours live in `accent-options/tokens.json`, generated by `gen-accent-options.mjs`. The manual, the brand board and `ProameTheme.cs` copy from it; they never diverge by hand edits.
- **Change process:** a shipped version is immutable. Changes go in `changes/YYYY-MM-DD-<slug>/README.md` beside the manual, then a new version of `manual.md` is cut (`CLAUDE.md § Development Methodology`).
- **Review:** re-run the contrast check after any token change (0 failures required) and axe on the brand board.
- **Amendments to the theme** go through a governed theme task, never inside a feature task.
