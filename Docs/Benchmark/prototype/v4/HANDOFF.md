# PROAME prototype v3 - build handoff (MudBlazor)

Source of truth: `DESIGN.md` (rules and pt-BR copy) and `styles.css` (token values). This file maps them to the MudBlazor 9.14.0 build (`Directory.Packages.props:13`) in `Proame.UI`. Component and parameter names were checked with the MudBlazor MCP (MCP served v9.5.0; every name below must be re-confirmed on 9.14.0 at first build, see DESIGN 6.3; D21, decided 2026-12-02: compile-check against 9.14.0 at the first `src/` task). `MudTheme`, `PaletteLight`, `PaletteDark`, `Typography` and `LayoutProperties` are not in the MCP component catalogue, so those property names come from the MudBlazor API and must be confirmed by the first build.

Fixed rules: UI text pt-BR; colours only from the theme (no hex in components); dialogs only `MudDialog` / `MudMessageBox`; brand `#3E9528` and lime are fills/decoration, never text on light surfaces.

## 0. Deep-review rules (2026-12-02)

- Read DESIGN §5.8–§5.14 before porting; they override older §6/§7 text.
- Open decisions D1–D24 live in `Docs/Management/cross-cutting/prototype-v3-deep-review/design.md` §7. Do not port a pending item without Helder's answer. Findings per wave: `.../findings/W1`–`W9`.
- Port-relevant rules: W2 nav (§5.9); W3 flows, incl. restorable photo removal with Desfazer (§5.10); W5 forms (§5.11); W6 layout, rail, density (§5.12); W7 pt-BR copy and the term name (§5.13); W8 (§5.14): toast live region always in the DOM, action toast always persistent with focus on the action and a Fechar button, auto-hide ≥ 5 s paused on hover/focus, error summary `role="group"`, radio `aria-required`/`aria-invalid`, `autocomplete="street-address"`, S04 card titles `h2`, unique rules-section names.
- Prototype-only, do not port: W8-09 scroll-padding, the accent and heading switches, S22.
- Verification harnesses (session scratchpad, not in the repo): Playwright probes, `acs.py`, `acs4.py`, `matrix.py`, axe-core 4.10.2. Real screen readers have not been run; D23 (decided 2026-12-02) makes them a pre-release gate (§7).

## 1. Tokens to MudTheme

Theme file: `src/Proame.UI/Theme/ProameTheme.cs` (sequential-only). Light values come from `:root`, dark from `[data-theme="dark"]` in `styles.css`.

| Prototype token | PaletteLight | PaletteDark | MudTheme property |
|---|---|---|---|
| `--primary` | `#166E00` | `#67BF4D` | `Primary` |
| `--on-primary` | `#FFFFFF` | `#000000` | `PrimaryContrastText` |
| `--primary-hover` | `#297A14` | `#5FB047` | `PrimaryDarken` (light) / `PrimaryLighten` (dark) |
| `--tertiary` / `--on-tertiary` | B: `#3755C5` / `#FFFFFF` | B: `#B8C4FF` / `#000000` | `Tertiary` / `TertiaryContrastText` |
| `--success` / on | `#2A7766` / `#FFFFFF` | `#8BD5C0` / `#000000` | `Success` / `SuccessContrastText` |
| `--warning` / on | `#826700` / `#FFFFFF` | `#EAC248` / `#000000` | `Warning` / `WarningContrastText` |
| `--error` / on | `#CC2925` / `#FFFFFF` | `#FFB4AB` / `#000000` | `Error` / `ErrorContrastText` |
| `--info` | `#2C709E` | `#91CDFF` | `Info` |
| `--bg` | `#FAFAF3` | `#121410` | `Background` |
| `--surface` | `#EEEEE8` | `#1E201C` | `Surface` |
| `--ink` | `#1A1C18` | `#E2E3DC` | `TextPrimary` |
| `--ink-2` | `#43483F` | `#C3C8BC` | `TextSecondary` |
| `--line` | `#C3C8BC` | `#43483F` | `LinesDefault`, `Divider` |
| `--outline` | `#73796E` | `#8D9387` | `LinesInputs` |
| `--appbar` / `--appbar-ink` | `#166E00` / `#FFFFFF` | `#1E201C` / `#E2E3DC` | `AppbarBackground` / `AppbarText` |
| `--scrim` | rgba(26,28,24,.5) | rgba(0,0,0,.6) | `OverlayDark` |
| `--focus` / `--focus-on-appbar` | `#166E00` / `#FFFFFF` | `#67BF4D` / `#E2E3DC` | no slot: CSS variable emitted by the theme |
| `*-container`, `on-*-container`, `--nav-current` | see CSS | see CSS | no MudTheme slot: emit as extra CSS variables from `ProameTheme` (chips, alerts, badges); never hex in components |

Typography (`MudTheme.Typography`): `Fraunces` for H1-H6, `Source Sans 3` for Default, Body, Button, Caption. Sizes in the prototype are fluid (`clamp`); MudBlazor takes fixed sizes, so set the desktop size and add a CSS override for the 390 px size (see `styles.css` type scale). The heading-font option B (Source Serif 4) is prototype-only.

LayoutProperties: `DefaultBorderRadius` 8 px (buttons); cards and dialogs 16 px, inputs and badges 4 px, chips 999 px via CSS classes; `AppbarHeight` 64; `DrawerWidthLeft` 256 (admin rail); content max width 1200 px; minimum interactive target 48 px (`--target`) for buttons, chips, icon buttons and nav items.

Motion: 150 ms fast, 250 ms base, `cubic-bezier(0.2, 0, 0, 1)`; all disabled under `prefers-reduced-motion`.

## 2. Accents A / B / C

Only the tertiary set changes. B is the default.

| Option | Light tertiary / on / container | Dark tertiary / on / container |
|---|---|---|
| A purple | `#6B47BB` / `#FFFFFF` / `#E9DDFF` | `#D0BCFF` / `#000000` / see CSS line 114 |
| B blue (default) | `#3755C5` / `#FFFFFF` / `#DDE1FF` | `#B8C4FF` / `#000000` / `#173AAC` |
| C orange | `#D87900` / `#000000` / `#FFDCC1` | `#FFB779` / `#000000` / see CSS line 115 |

Build: ship one option as a fixed `Tertiary` palette value; runtime switching is a prototype option. Tertiary is for the secondary CTA, chips and selected filters, never the primary action. All pairs were checked at AA in the prototype.

## 3. Component map

States: D default, H hover, F focus, X disabled, E error, L loading, M empty.

| Prototype | MudBlazor | Key parameters | States |
|---|---|---|---|
| Header / admin bar | `MudAppBar`, `MudLayout` | `Fixed`, `Elevation="0"`, `Color.Primary` | D, F (ring `--focus-on-appbar`) |
| Public nav (>= 960) | `MudButton Variant.Text` row or `MudNavLink` | `Match`, `aria-current="page"` on current | D, H, F, current |
| Mobile menu (< 960) | `MudDrawer` | `Variant="DrawerVariant.Temporary"`, `Anchor="Anchor.Start"`, `Breakpoint="Breakpoint.Md"`, `OverlayAutoClose` | open/closed, F inside, Esc closes |
| Admin rail (>= 960) | `MudDrawer` | `Variant="DrawerVariant.Persistent"`, `Width="256px"`, `Open="true"` | D, H, F, current |
| Buttons | `MudButton` | `Variant.Filled` primary, `Variant.Outlined` secondary, `Color.Tertiary` CTA, `Color.Error` danger, `Disabled` | D, H, F, X, L (`MudProgressCircular` inside, `Disabled`) |
| Theme toggle | `MudIconButton` (or `MudToggleIconButton`) | `aria-label`, `aria-pressed` | D, H, F |
| Text, email, tel | `MudTextField<string>` | `Label`, `Required`, `HelperText`, `InputType`, `Error`, `ErrorText`, `Mask` | D, F, E, X |
| Textarea | `MudTextField<string>` | `Lines`, `AutoGrow`, `MaxLines` | D, F, E |
| Select | `MudSelect<T>` | `Label`, `Required`, `Error`, `HelperText` | D, F, E |
| Date and time | `MudDatePicker` + `MudTimePicker` (or `MudTextField` with `InputType.DateTimeLocal`) | `Label`, `Required` | D, F, E |
| Checkbox, consent | `MudCheckBox<bool>` | `Required`, `Label`/`ChildContent` with term link | D, F, E, X |
| Single choice (radio) | `MudRadioGroup<T>` + `MudRadio<T>` | No `Required`/`Error` parameters (MCP 9.5.0): the shared `FieldRenderer` wraps the group with `role="radiogroup"`, `aria-required`, `aria-invalid`, `aria-describedby` and renders the error text itself (W8-05, W9-03); re-check on 9.14.0 | D, F, E |
| Switch | `MudSwitch<bool>` | `Label` | D, F, X |
| File input (edital, photo) | `MudFileUpload<IBrowserFile>` | `Accept`, `OnFilesChanged`, size checked in handler | D, F, E (over cap), L |
| Filters | `MudChipSet<T>` + `MudChip<T>` | `SelectedColor="Color.Tertiary"` when selected | D, H, F, selected |
| Cards | `MudCard` / `MudPaper` | `Outlined`, 16 px radius class | D, H (link card), F |
| Status badge | `MudChip` (read-only) | `Size.Small`; text always names the status | D |
| Lists, tables | shared list base component over `MudTable<T>` (desktop) and card list (390) | `Loading`, `NoRecordsContent` | L (skeleton), M, E |
| Pagination | `MudPagination` | `Count`, `SelectedChanged` | D, H, F, X |
| Alerts, error summary | `MudAlert` (alerts); shared `ErrorSummary` (summary) | `Severity`; summary: `role="group"`, `aria-labelledby` = heading id (W8-04). `MudAlert` renders `role=alert` by default (confirm on 9.14.0), so the summary overrides it or does not use `MudAlert` | E |
| Toast | `ISnackbar` | `Severity`, polite live region | D |
| Skeleton | `MudSkeleton` | animation off for reduced motion | L |
| Breadcrumbs | `MudBreadcrumbs` | `Items` | D, F |
| Dialogs | `MudDialog` via `IDialogService`; `MudMessageBox` for confirms | see 6 | open, F, closed |
| Field-builder row | `MudStack` + `MudIconButton` (Subir, Descer, Remover) | `aria-label` includes the field name | D, F, X (first up, last down) |

## 4. Breakpoints and layout

MudBlazor: Xs < 600, Sm 600, Md 960, Lg 1280. The prototype uses 600, 900 and 960. Map 600 to `Breakpoint.Sm` and 960 to `Breakpoint.Md`. The 900 px step (4-column tiles, hero 2 columns, `.two-col`, project 2 columns) is assumed to fold into 960; this 60 px shift was not tested in the prototype.

| Width | Public | Admin |
|---|---|---|
| 390 (< 600) | one column; side padding `--s4`; header = logo + menu button + theme toggle; drawer nav; cards 1 col; footer 1 col; fields stacked | top bar + temporary drawer; tables become card lists; builder preview below the form; dialogs near full width |
| 768 (600-959) | cards 2 col; date and time side by side; footer 2 col; padding `--s5`; nav still a drawer | as 390, 2-col forms where `.fb-grid` applies |
| 1280 (>= 960) | inline nav, content max 1200 centred, project page 2 columns (info + signup form), cards 3-4 col, footer 3 col | persistent rail 256 + content max 1200; editor 2 col (form + live preview) |

No horizontal scroll at any width: tables scroll inside their wrapper (visually hidden caption). Respect safe areas on the MAUI head.

## 5. Forms and validation

- Required fields: visible `*` plus `Required`; legend "Campos com * são obrigatórios".
- Validate on submit: an error summary (shared `ErrorSummary` component: `role="group"` + `aria-labelledby` to its heading, no `role=alert`, focus moves to it so it is announced once) links each error to its field; each field also shows its own message and `aria-invalid`.
- Error copy is pt-BR from DESIGN section 7; each message says what is wrong and how to fix it.
- Signup form is rendered from the project's admin-defined fields (label + type); field types are the builder's types in DESIGN.
- LGPD consent checkbox is required, links to the term dialog, and records the term version.
- Photos (admin project editor): up to 6 per project (prototype assumption; DESIGN gave no number, final cap is Helder's decision), each <= 1 MB, alt text required. Messages: "Este projeto já tem 6 fotos, que é o máximo. Remova uma foto para adicionar outra." and the 1 MB message in DESIGN. The server must re-check both limits.
- Edital PDF: size cap is configurable in Configurações and enforced server-side; over-cap opens a `MudMessageBox`; the stored file is byte-identical, SHA-256 recorded.
- Captcha is a placeholder in the prototype; use the real challenge in the build.
- CadÚnico is masked in lists; reveal is admin-only and audited (LGPD).

## 6. Dialogs

`MudDialog` (`IDialogService.ShowAsync`) and `MudMessageBox` only. The prototype uses native `<dialog>.showModal()` as a stand-in.

| Dialog | Type | Notes |
|---|---|---|
| Term of data use, help | `MudDialog` | scrollable body, close button |
| Remove field (S13), deactivate/reactivate admin (S17), publish/unpublish, delete | `MudMessageBox` | `Title`, `MarkupMessage`/`Message`, `YesText`, `CancelText`; destructive yes button uses `Color.Error`; safe action first |
| Over-cap edital (S16) | `MudMessageBox` | shows file name, size and cap |
| Temporary Root (S17), Novo tipo (S13) | `MudDialog` | form inside |

Options: `CloseOnEscapeKey = true`, `FullWidth = true`, `MaxWidth = MaxWidth.Small`, `BackdropClick` off for destructive confirms. Radius 16, scrim from the theme. Verified in the prototype for S13 remove-field and S17 deactivate / temporary Root: Tab and Shift+Tab stay inside, Esc closes, focus returns to the trigger. Re-verify in `MudDialog` with a screen reader.

Lawyer warning: render the copy-table 'Lawyer warning' text (MudAlert Severity.Warning) on the consent block, term dialog, admin term editor, CSV export and privacy policy link until item `lawyer-review-consent-legal-texts` is ✅; production launch is blocked until then.

## 7. Accessibility requirements (WCAG 2.1 AA)

- Contrast 4.5:1 for text, 3:1 for large text and UI, in light, dark and all accents (axe 4.10.2: 0 violations on the audited pages and widths).
- Targets >= 48 px.
- Visible 2 px focus ring in `--focus` (`--focus-on-appbar` on the app bar); never removed; logical order; skip link "Ir para o conteúdo" first.
- One `header`, labelled `nav`, `main`, `footer`; one `h1` per page, no skipped levels; `<html lang="pt-BR">`.
- Every control has an accessible name (icon buttons need `aria-label`); status is text, never colour alone; `aria-current="page"`; `aria-pressed` on toggles.
- Errors announced and linked to fields (`aria-describedby`, `aria-invalid`); result counts in a polite live region.
- Photos use the admin caption as alt text.
- Reflow at 390 px and 200 % zoom without horizontal scroll; honour `prefers-reduced-motion` and `prefers-color-scheme` (a stored choice wins).
- Tables have captions and `scope` on headers.
- Not tested: real screen readers (NVDA, VoiceOver, TalkBack). Pre-release gate (D23, decided by Helder 2026-12-02; blocks release of the public forms and the admin inbox): NVDA + Firefox/Chrome, VoiceOver Safari/iOS, TalkBack on the MAUI build, for W8-01/02/04/05. Test focus return and labels in `MudDialog`, `MudSelect`, `MudDatePicker`, and live regions in `MudAlert` and `ISnackbar`.

## 8. Prototype-only (do not build)

- S22 accessibility test page and its simulators.
- X17 phone-frame preview and its footer checkbox.
- Prototype options: accent switcher A/B/C, heading-font option B, the "Protótipo" floating button and its panel (round 2, section 9).
- Demo data and "Restaurar dados de exemplo", localStorage/sessionStorage persistence, the fake login and recovery codes, the captcha placeholder, native `<dialog>` stand-ins, the skeleton delay, and the fixed photo cap of 6.

## 9. Round 2 (Helder review a-n, 2026-12-01)

What changed, where (all in `v3/`):
- Theme: icon button in the header with a Automatico / Claro / Escuro menu (`app.js`, `styles.css`); choice stored only when picked (`localStorage`). Admin header uses the same control.
- Prototype options moved from the footer to a floating "Protótipo" button and dialog (`app.js`); footer shows only final content and "Versão" from `releases[0]`.
- Contact rows: leading decorative icon, copy icon button (48 px) with polite snackbar (`app.js`).
- O que temos: Foto filter removed, Data replaced by Situação; filter bar threshold N is an admin setting (`pages-public.js`, `pages-admin-system.js`).
- Page margins: shared container edges; 65 ch measure only on running text (`styles.css`).
- Como posso colaborar: choice cards (radio group) including Outro; Outro switches the text label and makes it required (`pages-public.js`, `forms.js`).
- Empty states for every listing and admin list, with "Limpar filtros" where filtered (`pages-public.js`, `pages-admin*.js`).
- Screen-reader clean-up: duplicate names removed, decorative glyphs hidden (`app.js`, `pages-a11y.js`).
- Input masks: phone, CEP, NIS (CadUnico) with `inputmode`; CEP and NIS field types in the builder (`forms.js`, `pages-admin-projects.js`).
- Copy form fields from another project (dialog, replace needs confirmation) (`pages-admin-projects.js`).
- Admin project editor: datetime pair wraps inside narrow cards (`styles.css`).
- Organisation data (name, contacts, address) read from `S.org` / `S.contact` in `data.js` only; see DESIGN.md 10.7 for the two allowed raw hex groups.

Open item for Helder: the "Protótipo" pill overlaps content while scrolling. R2-B3 placement is kept as specified (bottom-left, 16 px from the edges); decide whether to hide it on scroll or move it.

## 10. v4 deltas (2026-12-04)
- **Tokens:** `--tertiary` is green-derived (`#4A7A1A`, white ink). The blue accent is gone. `--info` remains only for semantic info notices.
- **Hero band:** `.hero-band` fills with `--primary` and uses `--on-primary` ink. Its h1 is Source Serif 4 (`font-family` set directly, not through `--font-head`). Lime is a fill with `--on-lime` ink only.
- **Picker:** segmented single-choice control. Arrow keys move the selection, Tab leaves the group.
- **Signup:** guided steps with Anterior / Próximo. Consent is the last step. Blur validation shows the error at once and clears it when the value becomes valid.
- **Reviewer chrome:** gated by `?revisao=1` (sessionStorage `proame-v4-revisao`). Never ship it in the build.
- **Storage keys:** every prototype key uses the `proame-v4-` prefix.
- **Dialogs:** a dialog or drawer closes on hash change (regression check from the Opus review).
- **Targets:** 44 px minimum, including footer contact links.

## 11. LGPD review note (2026-12-04)

> **A revisar com o stakeholder e advogado.** The items below are placeholders. Consent bodies, the CadÚnico collection rule, retention periods and all legal texts must be defined by Helder (stakeholder) and the PROAME lawyer before any build. The prototype does not change consent wording.

- **Consent bodies:** the project signup and the collaborator offer each show a consent text. Their final wording and version are open. The v4 prototype keeps the existing texts unchanged.
- **CadÚnico collection vs Colaborar consent:** CadÚnico is collected only on the project signup (beneficiary data). The Colaborar offer must not collect CadÚnico or home address. Whether that split is sufficient is for the lawyer to confirm.
- **Retention:** how long signups, offers and audit entries are kept, and how they are deleted on request, is not defined. Placeholder only.
- **Term texts:** the Transparência, privacy and terms pages carry placeholder copy. Final texts come from the lawyer.
