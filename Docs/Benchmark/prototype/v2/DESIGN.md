# PROAME v2 — alternative design sample

Design trial to compare with the MD3 prototype (v1). Covers every v1 route: public Persuade pages and the Operate admin area (see the route map below). Critique of the first three pages: section "Critique 2026-11-27".

## Aesthetic direction: "Quadro de avisos" (community notice board)

The NGO works in Gama, a neighbourhood city. Its visitors read printed notices, calendars on the wall, and handwritten signs at a community centre. v2 takes that register: warm paper ground, large confident grotesque headlines, dates shown as calendar tiles, and information ordered like a notice board rather than a card grid. Not Material: no elevation shadows, no rounded surface cards, no tonal stacking of containers.

The one memorable element is the **date tile** (a bordered day-and-month block) used for every project date. Everything else stays quiet so the tile carries the identity.

Avoided on purpose (from the v1 review, and the generic AI-design tells): tracked ALL-CAPS eyebrows, middle-dot meta strings, arrows in button text, one-word accents in headlines, numbered steps where the content is not a sequence, grey-blur shadows, gradient washes, monospace labels.

## Type

| Role | Family | Notes |
|---|---|---|
| Display (headlines, date tile numbers) | **Bricolage Grotesque** (variable, opsz/wdth/wght) | Condensed, warm, slightly irregular. Fits a hand-made civic feel. |
| Body, labels, tables, forms | **Atkinson Hyperlegible** | Designed for low-vision legibility. Suits a readership that includes older adults. |

Fallback: `system-ui`. Both come from Google Fonts; the page still works offline with the fallback.

Scale (fluid, `clamp()`):

| Token | Size | Use |
|---|---|---|
| `--t-display` | `clamp(2.6rem, 1.4rem + 4.8vw, 5.6rem)` | Home hero (Persuade only) |
| `--t-h1` | `clamp(2rem, 1.4rem + 2.4vw, 3.2rem)` | Page titles |
| `--t-h2` | `clamp(1.4rem, 1.1rem + 1vw, 1.9rem)` | Sections |
| `--t-body` | `clamp(1.0625rem, 1rem + 0.25vw, 1.2rem)` | Body (Persuade) |
| `--t-ui` | `0.9375rem` | Operate: tables, labels, chips |

Weights: 700 for headlines, 400 body, 700 labels. Line length kept under 70 characters (`max-inline-size: 66ch`). Body line-height 1.6; headlines 1.05 to 1.15.

## Spacing scale

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 112` px, tokens `--s-1` to `--s-9`. Page gutter `clamp(1rem, 4vw, 2.5rem)`. Persuade sections use `--s-8` vertical rhythm; Operate uses `--s-3` and `--s-4`.

## Shape

- Persuade: square corners (`--r-0: 0`) for the hero band and date tiles; `--r-2: 10px` only on form controls and buttons. The hero band has one diagonal cut at the bottom edge (`clip-path`), the only non-rectilinear shape in the system.
- Operate: `--r-1: 4px` everywhere. Chips are pills (`--r-pill`).
- Borders are 1px `--line` (ink mixed 18% into paper). Date tiles use a 2px ink border.

## Colour (oklch, seeded from the logo green #A8CF45)

The brand green is a **fill only**. Text on a light surface uses the deep green token; ink on brand fills is the dark token.

| Token | Light | Dark |
|---|---|---|
| `--paper` (page) | `oklch(0.977 0.012 118)` | `oklch(0.2 0.03 135)` |
| `--surface` (inputs, table) | `oklch(0.995 0.005 118)` | `oklch(0.25 0.03 135)` |
| `--ink` (text) | `oklch(0.25 0.035 135)` | `oklch(0.95 0.02 118)` |
| `--ink-soft` (secondary text) | `oklch(0.42 0.04 132)` | `oklch(0.8 0.03 125)` |
| `--brand` (fill, seed #A8CF45) | `oklch(0.79 0.18 129)` | same |
| `--brand-ink` (ink on brand) | `oklch(0.24 0.06 135)` | same |
| `--brand-text` (green text/links) | `oklch(0.38 0.1 136)` | `oklch(0.88 0.16 128)` |
| `--ocre` (warm accent, fill) | `oklch(0.84 0.12 78)` | `oklch(0.5 0.1 75)` |
| `--danger` | `oklch(0.45 0.16 27)` | `oklch(0.85 0.1 27)` |

Derived by `color-mix(in oklch, …)`: `--line`, hover tints, zebra rows, chip backgrounds. Contrast targets: body text and secondary text at least 4.5:1 on paper and surface; verified with axe in the Playwright pass.

The seed hex is an approximation of #A8CF45 in oklch; the exact fill is checked visually against `assets/logo`.

## Modes

- **Persuade** (public pages): expressive. Large display type, brand hero band, calendar tiles, generous spacing, one page-load moment (hero headline rises once).
- **Operate** (admin): dense and scannable. `--t-ui` size, 8px row padding, sticky table header, zebra rows through `color-mix`, status chips with text (never colour alone), tabular figures.

Mode is set by a body class (`mode-persuade` / `mode-operate`) from the router.

## Motion

- One entrance: hero headline rises 12px and fades in, 700ms, once on load. Nothing else is animated on load.
- Responses to action only: tooltip opens with a 150ms opacity change; dialog uses native open.
- `prefers-reduced-motion: reduce` removes all animation and transition durations.

## Constraint: reproducible in MudBlazor

Every visual above maps to a MudTheme token or a MudBlazor component plus a small CSS override. No custom component is needed. The table below is the migration map.

## v2 element → MudBlazor mapping

| v2 element | Mode | MudBlazor component | Override / note |
|---|---|---|---|
| Utility strip (v1 link, theme switch) | both | `MudAppBar` (dense) + `MudIconButton` | Strip is a plain row above the app bar; `MudToggleIconButton` for theme |
| Brand + nav | Persuade | `MudAppBar` + `MudLink` + `MudNavMenu` (mobile drawer) | Logo via `MudImage` |
| Admin nav | Operate | `MudAppBar` + `MudTabs` (variant `Text`) | Dense `MudTabs` |
| Hero band (brand fill, diagonal cut) | Persuade | `MudContainer` + `MudPaper` (square, `Square="true"`) | `clip-path` override in CSS; `Typo.h1` for title |
| Hero CTA | Persuade | `MudButton` (`Variant.Filled`, `Color.Primary`) | Dark ink on brand from theme `OnPrimary` |
| Project row with date tile | Persuade | `MudGrid` + `MudPaper` (`Elevation="0"`, `Outlined="true"`) | Date tile is a `MudPaper` with 2px border; numbers `Typo.h3` |
| Project type tag | Persuade | `MudChip` (`Size.Small`, `Variant.Outlined`) | Text, not colour alone |
| How-to-help list | Persuade | `MudList` (`Dense`) + `MudDivider` | Dashed divider via CSS override |
| Projeto header and info | Persuade | `MudText` (`Typo.h1`, `Typo.body1`) | Max width via `MudContainer MaxWidth.Medium` |
| Inscrição form fields | Persuade | `MudTextField`, `MudSelect`, `MudCheckBox`, `MudDatePicker` | `HelperText` = visible short helper; `Adornment` with `MudIconButton` (info) |
| Info-icon tooltip (tap) | Persuade | `MudTooltip` (on tap, `Delay` 0) or `MudPopover` | Use `MudPopover` if tooltip must open on touch, `MudTooltip` is hover-first |
| Consent checkbox | Persuade | `MudCheckBox` + `MudText` (`Typo.caption`) | Required validation via `Required` |
| Turnstile placeholder | Persuade | `MudPaper` (`Outlined`) | Replaced by the Turnstile widget in production |
| "?" help button | Persuade | `MudIconButton` (`Icons.Material.Filled.HelpOutline`) → `MudDialog` | Dialogs only via `MudDialog` (CLAUDE.md) |
| Admin filter row | Operate | `MudStack` (row) + `MudSelect` + `MudTextField` (`Adornment.Start`) | `Dense="true"` |
| Signups table | Operate | `MudTable` (`Dense`, `Hover`, `Striped`, `FixedHeader`) | Sticky header via `FixedHeader`; zebra via `Striped` |
| Status chip | Operate | `MudChip` (`Size.Small`, `Color` per status) | Text + colour; never colour alone |
| Row status change | Operate | `MudSelect` (`Dense`) inside `MudTd` | Confirms via `MudMessageBox` if needed |
| Result count | Operate | `MudText` (`Typo.body2`) | Count in pt-BR |
| Toast feedback | both | `MudSnackbar` | Role status |
| Footer | both | `MudContainer` + `MudGrid` | Plain text links |
| Ruled list (services, releases, editais, help) | both | `MudList` (`Dense`) + `MudDivider` per item | Top rule on the list, hairline between items; no card per item |
| Filter chips (Projetos, type/date/photo) | Persuade | `MudChip` (`Variant.Outlined`, `Selected`) inside a `MudChipSet` (`Filter="true"`) | `aria-pressed` maps to `Selected`; text stays visible |
| Stacked admin list (< 640 px) | Operate | `MudTable` (`Breakpoint` set to `Breakpoint.Sm`) + `MudTd DataLabel` | Small-device mode shows each cell with its label; wide screens keep the table |
| Admin stat tiles (Painel) | Operate | `MudPaper` (`Square="true"`, `Elevation="0"`) + `MudText` (`Typo.h3`) | Top border only; no shadow |
| Project builder field list | Operate | `MudList` + `MudIconButton` (move up, move down, remove) | Base fields show a "Fixo" label instead of actions |
| Project preview | Operate | `MudForm` disabled, or `MudPaper` with the same field components as Persuade | Dashed border; shows the public signup as it will render |
| Confirmations (restore, delete edital, make Root, large PDF) | both | `MudMessageBox` for yes/no; `MudDialog` when a field is needed (promote Root) | Never native `alert`/`confirm` |
| Login two steps | Operate | `MudTextField` (`InputType.Password`) then `MudTextField` for the code; `MudButton` for recovery toggle | Prototype accepts any input |
| Help button (?) on each page | both | `MudIconButton` (`Icons.Material.Filled.HelpOutline`) → `MudDialog` | Text from the help table per route |

Dialog and tooltip behaviour in the prototype is native `<dialog>` and a button-driven tooltip. Both map to the MudBlazor components above; the prototype does not implement MudBlazor.

## Route map (v1 parity)

| v1 route | v2 route | Mode | Notes |
|---|---|---|---|
| `#/home` | `#/home` | Persuade | Hero, missão, serviços (ruled list), próximos projetos (date tiles), CTA band |
| `#/quem-somos` | `#/quem-somos` | Persuade | Body text + contact facts |
| `#/servicos` | `#/servicos` | Persuade | Ruled list of active services |
| `#/projetos` | `#/projetos` | Persuade | Type, date, photo filters (`aria-pressed`, focus kept) |
| `#/projeto/:id` | `#/projeto/:id` | Persuade | Facts, photo placeholders, signup form (dynamic fields incl. datetime range), consent, help |
| `#/colaborar` | `#/colaborar` | Persuade | Collaboration form, consent, thank-you panel |
| `#/transparencia` | `#/transparencia` | Persuade | Published editais; download is a text placeholder |
| not found | not found | Persuade | Back-to-home link |
| `#/admin/login` | `#/admin/login` | Operate | Password step, then code step (recovery code toggle) |
| `#/admin` | `#/admin` | Operate | Painel: counts, recent signups and offers, restore sample data |
| `#/admin/paginas` | same | Operate | Hero, mission, quem somos, contact; "Testar" per link (simulated) |
| `#/admin/projetos` | same | Operate | Table: title, type, start, status, signup count |
| `#/admin/projeto/:id` | same (`novo`) | Operate | Dados, fotos (1 MB cap), builder with move/remove/add, live-style preview |
| `#/admin/inscricoes` | same | Operate | Search, status, project filter; CadÚnico masked; CSV export (full data) |
| `#/admin/ofertas` | same | Operate | Status per row |
| `#/admin/editais` | same | Operate | Upload (PDF), publish/archive, delete with confirm, 2 MB confirm |
| `#/admin/administradores` | same | Operate | Toggle active (blocks last Root), temporary Root with end date |
| `#/admin/configuracoes` | same | Operate | Root only: SMTP, LGPD term versions, notification toggles |
| `#/admin/auditoria` | same | Operate | Read-only log |
| `#/admin/ajuda` | same | Operate | FAQ details |
| `#/admin/novidades` | same | Operate | Release notes |

Not ported (deliberate): the A/B/C palette switch and the phone/desktop frame toggle from v1. The v2 direction fixes one palette (oklch tokens seeded from the logo), and viewports are checked at 390, 768, and 1280 px instead of a frame.

Prototype limits: no real authentication (any login is accepted); editais store name and size only (SHA-256 is part of the real build, not this sample); photos are colour placeholders.

## Principles (summary)

## Critique 2026-11-27

Review of the three v2 pages (Home, Projeto + inscrição, Admin › Inscrições) against Nielsen's 10 heuristics and this document. Measured in Playwright at 390 px before the fixes.

| Heuristic | Finding | Fix |
|---|---|---|
| 6 Recognition over recall, 7 Flexibility | At 390 px the signups table is 784 px wide inside a 341 px wrapper. The phone column sits off-screen and is only reachable by sideways scroll. | Below 640 px each row becomes a stacked card. Every cell carries `data-label`, and the header row is visually hidden. No sideways scroll remains. MudTable maps this to `Breakpoint` + `MudTd DataLabel`. |
| 1 Visibility of system status | The admin opens straight into the signups table with no overview of what needs attention. | Painel added: four counts (published projects, new signups, new offers, published editais), each linking to its list. |
| 5 Error prevention | Restore sample data and delete edital were one-click actions. | Destructive actions open a confirmation dialog (`MudMessageBox`). Restore, delete edital, and "make Root" all confirm first. A PDF over 2 MB asks before saving. |
| 9 Help with errors | The signup and collaboration forms list errors, but the admin project builder had no inline error. | Form-level error text with focus moved to it; field-level errors stay in place. |
| 10 Help and documentation | Help existed only on the signup form. | `?` button on every page, with help text from the v1 `pageHelp` table. |
| 8 Aesthetic and minimalist design | Left accent bars on the help cards are a generic card-kit tell. | Replaced by ruled lists (top rule, hairline between items). The date tile stays the only memorable element. |
| 4 Consistency | Public nav used scroll buttons for "Projetos" and "Como ajudar" while the other items were real routes. | All nav items are real routes. Scroll buttons removed. |

Verified after the fixes: no document overflow at 390, 768, or 1280 px; axe-core wcag2a/aa/21aa reports 0 serious or critical violations on all 23 routes in both themes.

Open items from the critique, not fixed here: the public nav wraps to two lines at 390 px (a `MudNavMenu` drawer is the planned replacement); the brand green on the hero band is a fill with dark ink (checked by axe, not by a colour-picker measurement).

## Principles (summary)

1. One memorable thing per page (the date tile in Persuade; the chip column in Operate). Everything else is quiet.
2. Structure encodes information: dates are tiles because they are dates; lists are lists because they are lists. No decorative numbering.
3. Brand green is a fill with dark ink. Never text on paper.
4. Old and low-vision readers come first: Atkinson Hyperlegible, 1.6 line height, 44px touch targets on controls, visible focus rings (3px ink).
5. Pt-BR text only in the UI; copy is plain verbs and sentence case. Buttons say what they do ("Enviar inscrição").

## Design-plugin review 2026-11-28

One review pass with the design plugin skills, run in order: `design:design-critique`, `design:accessibility-review`, `design:ux-copy`. Measured in Playwright (Chromium) at 390 and 1280 px, light and dark, with axe-core 4 (wcag2a, wcag2aa, wcag21aa). Fixes were limited to the reproducible items below. No CSS or JS changed in this pass.

### design:design-critique

| Finding | Severity | Decision |
|---|---|---|
| Public nav wraps to three rows at 390 px (Início / Quem somos / O que realizamos / O que temos / Como posso colaborar / Transparência). It takes about a third of the first screen. | Moderate | Deferred. Same open item as the 2026-11-27 critique. The planned fix is the `MudNavMenu` drawer (see mapping table), which is a structural change, not a CSS override. |
| Hero band, diagonal cut, and date tiles give one clear reading order (headline, then CTA, then the date tile list). | Works | Kept. |
| Brand fill with dark ink is used for the collaboration CTA band. Text never sits on paper in brand green. | Works | Kept. |

### design:accessibility-review

| Check | Result |
|---|---|
| axe wcag2a/aa/21aa, Home light, all impacts | 0 violations |
| axe, 21 hash routes, light and dark, at 390 and 1280 px (serious and critical) | 0 |
| axe with the tooltip open on `#/colaborar` | 0 violations |
| axe with the help dialog open on `#/colaborar` | 0 violations |
| Focus indicator | `:focus-visible` outline `var(--focus)` with 3 px offset, present in `styles.css` |
| Inline text links below 24 px tall (about 20 to 27 px) | Inline text links are exempt from WCAG 2.5.8 (AA, 24 px minimum). Not a WCAG failure. |
| Admin tab controls at 40 px tall | Above the 24 px WCAG 2.5.8 minimum, but below the 44 px target stated in principle 4 of this document. |

Deferred, needs Helder's decision: the 44 px target in principle 4 conflicts with the Operate density rule (`--t-ui`, 8 px row padding). Options: (A) keep 40 px for Operate and restate principle 4 as "44 px for Persuade controls, 40 px minimum for Operate"; (B) raise admin tabs to 44 px at coarse pointers only. Recommendation: A, because it matches the dense admin intent and still passes WCAG 2.5.8 AA.

### design:ux-copy

- Scanned the prototype JS for untranslated UI strings (common English button and status words). No English UI text found.
- Aria labels are pt-BR (for example `Ajuda sobre …`, `Pular para o conteúdo`).
- No copy change made in this pass. Copy findings are not reproducible failures, so they are not fixed here.

### Fixes applied

None. Every candidate finding above is either a structural change (nav drawer) or a spec decision (touch target versus Operate density), and both are deferred.

### Verification

- Horizontal overflow: 0 px on every route at 390 and 1280 px, in both themes.
- Console errors: 0.
- axe serious or critical: 0 on all routes in both themes at both widths, plus 0 with the tooltip and the dialog open.

## UX fixes 2026-11-28

Reviewer findings from Helder, fixed in version 0.3.0 (footer label in `data.js` releases). Plain HTML/CSS/JS only; no hard-coded hex outside the token blocks.

| # | Finding | Change |
|---|---|---|
| 1 | Footer contacts were plain text. | Global footer lists all six channels (telefone, WhatsApp, e-mail, Instagram, YouTube, endereço). Each row is a link (`tel:+55…`, `https://wa.me/55…`, `mailto:`, Instagram and YouTube URLs from `data.js`, endereço to Google Maps) and a 44 px copy button labelled pt-BR ("Copiar telefone" and so on). Copy shows "Copiado: telefone" in the existing `#toast` (`role="status"`, `aria-live="polite"`). Clipboard API with an `execCommand` fallback. |
| 2 | Quem somos repeated the contact list. | The body keeps the address, a "Como chegar" link to Google Maps (new tab, announced), and one line pointing to the footer ("Ir para os contatos" scrolls to `#contato` and focuses the footer). The footer is the only contact list. The address still appears in the footer, as the brief requires. |
| 3 | Admin body had no side margins. | `.admin-page` uses the public `.wrap` rule (`min(100% - 2 * gutter, 74rem)`, auto margins). `.admin-page.narrow` keeps the 50rem column. |
| 4 | Nav wrapped onto several rows (public and admin). | Adaptive nav. Inline links when they fit on one line; a menu button opens a modal drawer otherwise. The switch is measured, not a breakpoint (see mapping below). |
| 5 | Admin nav items were 40 px. | 44 px, as decided by Helder. This also resolves the open 44 px vs Operate density question in the 2026-11-28 review: the decision is 44 px everywhere. |

### Adaptive nav: behaviour

- `.site-header` carries `data-nav="inline"` or `data-nav="menu"`. A `ResizeObserver` on the header row runs `fitNav()`.
- Inline → menu when the natural width of the links exceeds the room left beside the logo and the toggle.
- Menu → inline only when the links fit with 24 px to spare (hysteresis, so the layout does not flicker at the boundary).
- The toggle keeps its space in inline mode (`visibility: hidden`, not removed), so the measured room does not change between modes.
- Drawer: `role="dialog"`, `aria-modal="true"`, labelled by its heading. The toggle has `aria-expanded` and `aria-controls="site-drawer"`. The page behind is `inert`. Tab cycles inside the drawer. Escape and the scrim close it. Focus returns to the toggle. A link in the drawer closes it and moves focus to `#main`. The current page has `aria-current="page"`.
- The drawer lives in `#drawer-root`, outside `#app`, so `#app` can be made inert.

### MudBlazor mapping

| Prototype | Real app (Proame.UI) |
|---|---|
| `header.site-header` with the brand and links | `MudAppBar` with `MudText` brand and `MudIconButton` toggle |
| `nav.nav` inline links | `MudNavMenu` in `MudAppBar` in horizontal layout (`MudNavLink`), visible when the measured mode is inline |
| `aside#site-drawer` modal drawer | `MudDrawer` with `Variant="DrawerVariant.Temporary"` and `MudNavMenu` inside. Temporary is modal: scrim, focus trap and Escape come from MudBlazor |
| `fitNav()` / `ResizeObserver` | A small JS-interop measuring helper (not in the prototype). It reports the header row width and the links' natural width to C#, which sets the mode. The real app needs this helper because Blazor has no built-in overflow measurement. |
| `.contact-list` / `.copy-btn` | `MudList` with `MudListItem` links and `MudIconButton` copy actions. Copy goes through a clipboard helper. The "Copiado" message uses `MudSnackbar`. |
| `.admin-page` gutters | The shared page container (`MudContainer MaxWidth="Large"`) used by every admin route |

### Verification (Playwright, Chromium, axe-core 4, wcag2a/aa/21aa)

- Widths: 390, 768, 1000 (menu), 1280. Themes: light and dark. Routes: six public, eight admin (including login).
- Horizontal overflow: 0 px on every route at every width.
- Nav height: 44 px in every inline state, so the nav never wraps. Public nav is inline at 1280 and menu at 1000 and 768 and 390. Admin nav is menu at 1280.
- Console errors: 0.
- Axe serious or critical: 0 on every route at every width in both themes. Drawer open at 390: 0.
- Keyboard: Tab stays inside the open drawer, Escape closes it and returns focus to the toggle, scrim click closes it.
- Copy: 44 px button, toast "Copiado: telefone" after click.
- An early axe run on `#/home` reported `color-contrast` on the hero heading. That was the hero's `rise` entrance animation still running (opacity below 1). After a 1.1 s wait the same route is clean.

### Deferred

- Admin nav at 1280 collapses to the menu (13 items do not fit). This is the expected behaviour of the measured switch, not a bug; it is noted for the reviewer.
- Address appears in both Quem somos (body) and the footer, as the brief asks for both.
- The footer and drawer screenshots in `screens/` were taken in dark theme (the theme left set during testing). Light-theme screenshots are not in the set.

## Tool-guided review 2026-11-28

Method: Playwright screenshots of seven routes (home, quem-somos, projeto + inscrição, colaborar, transparencia, admin painel, admin inscrições) at 390, 1000 and 1280 px in light and dark, for v1 and v2. Each skill was run in turn; its recommendations are below with the outcome. Measurements are from the browser (axe-core 4.14.1, DOM geometry, contrast computed from the rendered colours).

### 1. design:design-critique

| Finding | Severity | Recommendation | Outcome |
|---------|----------|----------------|---------|
| v2 utility bar ("Voltar ao protótipo v1", "Tema escuro") is the first thing under the brand and competes with the header. | Moderate | Move the v1 link to the footer (it was already there as "Protótipo v1") and reduce the theme control to a 44 px icon in the header corner. | Applied: bar removed; footer link "Voltar ao protótipo v1"; `.theme-btn` (icon, `aria-pressed`). |
| v1 Quem somos repeats the full contact card (address and five channels) that the footer already shows. | Moderate | Keep the page body; point to the footer. | Applied: card removed, one sentence points to the rodapé. v2 already pointed to the footer. |
| v2 Quem somos keeps the address in the body and in the footer. | Minor | Keep one of the two. | Deferred: DESIGN.md (2026-11-27) records the address in both places as a brief requirement. Helder to decide. |
| Footer contacts: v2 has six channels (phone, WhatsApp, e-mail, Instagram, YouTube, address), each with a 44x44 copy button and actionable links. v1 has five channels and copy buttons, without the address line in the list. | OK / Minor | v2 is complete; v1 is acceptable. | No change. |
| v1 floating dock (Tema, A/B/C palette, Celular/Desktop) sits over the footer and the last content at 390 px. | Moderate | Collapse the dock into one control, or move it out of the reading area. | Deferred: a prototype-only developer switcher; the placement is a product decision for Helder. |
| Admin margins. v2 admin headings start at the same edge as public pages (16 px at 390, 41 px at 1280). The v1 admin login card starts at 41 px at 390 (20 px section gutter plus 20 px card padding) against 20 px on public pages. | Minor | Use one gutter for the v1 admin card on narrow screens. | Deferred for v1: a visible but small double gutter in the card pattern; needs a decision on the card. v2 has no issue. |
| Drawer and adaptive nav. v2 switches to the drawer below the inline nav width (measured at 390, 768, 1000). The drawer items are 44 px. | OK | None. | No change. |
| v2 range field (inscrição form) overflowed by 31 px at 1000 px. | Major | Let the two range columns shrink. | Applied: `.range` uses `repeat(2, minmax(0, 1fr))`. Overflow 0 at 1000 px. |

### 2. design:accessibility-review

| Check | Measured before | Recommendation | Outcome |
|-------|-----------------|----------------|---------|
| Contrast, v1 footer contact links | `#3e9528` on `#083401` = 3.68:1 (light palette). Fails 4.5:1. Axe `color-contrast`: 8 nodes on every route in light theme. | Use the footer's light token (`--on-deep`). | Applied: `.footer a` and `.footer .contact-link` use `--on-deep`. Axe `color-contrast`: 0. |
| Accessible name, v1 contact links | Axe `label-content-name-mismatch`: 2 nodes (E-mail, YouTube) in both themes. The aria-label differed from the visible text (case, colon). | Build the name from the visible text. | Applied: aria-label removed; a space separates label and value; the "(abre em nova aba)" cue is in a `.sr-only` span. Axe: 0. |
| Touch targets 44 px | v1 at 390: palette buttons 40 px; footer and inline links 19 to 27 px. v2 footer links 27 px. | 44 px minimum on controls and footer links. | Applied: v1 palette 44 px; v1 footer links and v2 footer links `min-block-size: 44px`. Remaining below 44 px: inline prose links and v2 card title links (see deferred). v1 desktop nav links raised from 40 to 44 px. |
| Focus order and drawer | Not re-tested for focus or Escape in this pass (earlier notes above cover it). | Re-test in a later pass. | Axe with drawer open at 390/768 (v1) and 390/768/1000 (v2): 0 serious or critical. |
| Moderate `region` rule (v1, 1 node) | Not serious or critical. | Put the dock inside a landmark, or defer. | Deferred with the dock (see critique table). |
| Inline prose links below 44 px (v1 19 px, v2 23 to 27 px) | Measured. | WCAG 2.5.8 inline exception covers links inside running text. Card titles would need a stretched target. | Deferred: a card-level link pattern is a component change for a later pass. |
| Logo `alt` | v2 showed alt text "PROAME" in the header and footer. | Investigated: the cause was the local test server rooted at `v2/`, which 404'd `../assets`. | Not a prototype defect. Server restarted at the prototype root; logos load. |

Contrast of the light text on the v2 footer, the v2 header toggle, and the v1 palette buttons passed the axe checks in both themes.

### 3. design:ux-copy (pt-BR)

| Element | Before | Recommendation | Outcome |
|---------|--------|----------------|---------|
| v2 header utility link | "Voltar ao protótipo v1" | Keep the words; place the link in the footer. | Applied (footer). |
| v2 header theme control | "Tema escuro" (text button) | Icon-only toggle; the name stays "Tema escuro" for screen readers. | Applied. |
| v2 footer hint | "Versão 0.3.0 do protótipo v2. Os dados são fictícios." | "Protótipo v2, versão 0.4.0. Dados fictícios, para demonstração." | Applied. |
| v1 footer note | "Protótipo navegável: os dados ficam salvos apenas neste navegador." | "Protótipo para testes. Os dados ficam salvos só neste navegador." | Applied. |
| v1 Quem somos pointer | (contact card) | "Fale com a gente pelos canais de contato no rodapé desta página." | Applied. |
| v2 Quem somos link "Ir para os contatos" | Accepted; short and actionable. | Keep. | No change. |
| v1 dock labels ("◐ Tema", "Celular / Desktop", palette hint) | Developer-facing. | Keep out of the public copy review. | Deferred with the dock. |
| Copy buttons | "Copiar telefone" etc., toast confirms. | Keep. | No change. |

### Version

- v2 footer version: 0.4.0 (`data.js` release entry added; footer reads it).

### Verification (this review)

- v1, widths 390, 768, 1000, 1280, 1920; light and dark; seven routes; drawer at 390 and 768: overflow 0; console errors 0; axe serious or critical 0. The admin routes in v1 were tested in the login state (the admin session needs the two-step verification flow).
- v2, the same matrix: overflow 0 (31 px at 1000 before the range fix); console errors 0; axe serious or critical 0 with the drawer open where it is shown (390, 768, 1000).
- Playwright screenshots used as input to the three skills are kept in the review session scratchpad, not in the repository.

### Deferred (summary)

- v1 dock placement and copy (product decision).
- v2 address shown in both Quem somos and the footer (brief requirement).
- v1 admin card gutter at 390 px (20 px extra).
- Inline prose links below 44 px (WCAG 2.5.8 inline exception; card-link pattern later).
- v1 moderate `region` rule (goes with the dock).

## Palettes 2026-11-28

- Three logo-derived palettes, each in light and dark: **A** = original brand seed `#A8CF45` (TonalSpot), **B** = logo top colour `#3e9528` (TonalSpot, default), **C** = same logo seed under SchemeVibrant. Generated by `tools/palette-gen-v2.mjs` into `v2/themes.css` (`[data-palette][data-theme]`), reusing v1's seeds and scheme choices. Run `npm run palette-v2` in `tools/`.
- Mapped onto v2 token names only: paper, surface, ink, ink-soft, brand, brand-ink, brand-text, ocre, ocre-ink, danger, danger-tint. `line`, `zebra`, `ok-tint` stay `color-mix()` in `styles.css` and follow the palette.
- Brand is a fill with dark ink (`brand-ink`), never text on a light surface; `brand-text` is the link and text tone. Gate: 33 text pairs at WCAG AA 4.5:1 across A/B/C × light/dark (generator fails otherwise).
- Switcher: footer, after the v1 link, three 44 px toggles with `aria-pressed` and a visible label "Paleta de cores". Saved in `localStorage` key `proame-v2-palette`; set before first paint.
- Base `styles.css` tokens remain the fallback when no `data-palette` is set.
