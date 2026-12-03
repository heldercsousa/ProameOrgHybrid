# Task log — prototype v3 home design critique

## T1 — Design critique of prototype v3 — To Review (2026-12-02)

### Checkpoint
- Step: findings written; next: backlog status, commit.
- Context manifest: `visual-identity-manual-brand-guidelines/manual.md`, `.../changes/2026-12-02-deep-review-decisions/README.md`, `prototype-v3-deep-review/findings/W1-visual-identity.md`, `W6-layout-critique.md`, `Docs/Benchmark/prototype/v3/index.html`, `findings.md` (this folder).

### Method and environment
Live build https://heldercsousa.github.io/ProameOrgHybrid/v3/index.html via Playwright (a local server was not allowed). Home at 1366 px; all 8 routes at 390 px in light and dark. Detail in `findings.md`.

### Result
Critical 0 · Major 1 · Minor 7 (8 findings: 4 new, 2 known, 2 need Helder). Measured contrast, overflow, body size and heading structure all pass. Two points await Helder's decision (HC-04 wording, HC-05 hero CTA).

### Changed files
- `Docs/Management/cross-cutting/prototype-v3-home-design-critique/README.md` (generated)
- `.../tasks.md`, `.../task-log.md`, `.../findings.md`
- `Docs/Management/BACKLOG.md` (generated), `Proame.sln`

### Not covered
768 px captures, accessibility-tree snapshots, screen-reader and real-device runs, admin screens beyond overflow/contrast, keyboard-only pass.

### Tests
No production code changed and no acceptance criteria, so no AC matrix and no tests (Level C, documentation).

### Follow-up (2026-12-02): v3 changes applied
HC-02, HC-06, HC-08 applied to `Docs/Benchmark/prototype/v3/{pages-public.js,app.js,styles.css}`; see `findings.md § Applied`. Re-measure on the live site after the push.

### Follow-up (2026-12-03): workaround review applied
Second pass over the v3 code; 15 items applied, 9 recorded as not applied with reasons (`findings.md § Applied (second pass)`). Verification: `node --check` on app.js, router.js, forms.js, pages-public.js. Live re-check after the Pages deploy.

### Follow-up (2026-12-03, later): R3, R5, R18 applied
Changed files: `Docs/Benchmark/prototype/v3/{pages-public.js,router.js,styles.css}`, `findings.md`. R3: card status requires `signupOpen` and a not-finished date situation. R5: router ignores a non-`#/` fragment after first render. R18: each remaining `!important` carries a rationale comment. Verification: `node --check` passes; deployed build (commit 3753ff8) served the new `router.js`/`pages-public.js`; `#contato` on `#/projetos` kept the "O que temos" page; project cards read "Inscrições abertas" for the three current projects. The success-panel `aria-labelledby` fix (`done-title`) is present in the deployed `pages-public.js`.
Live check of the success panel (fresh load, valid collaborator form submitted): `#form-area` is labelled by `done-title`, which resolves to "Obrigado por querer colaborar". The closed Protótipo `<dialog>` had a static `aria-labelledby="proto-title"` with no target until opened; fixed in `app.js` (`protoPanelOpen` sets it together with the content). Live check after deploy: closed state has 0 dangling references; open state labelled by `proto-title`, 0 dangling.

### Follow-up (2026-12-03, footer rework after Helder's device test)
Decisions (Helder): header keeps Transparência and Como posso colaborar; phone and WhatsApp stay distinct admin fields; email and address stay links; Instagram and YouTube as icons; no CNPJ or legal name; no footer CTA (manual §3.2, §7); "Área do administrador" and "Versão · Ver novidades" are business items, so they stay in the footer's lowest-emphasis row, not in the Protótipo panel.
Changed files: `Docs/Benchmark/prototype/v3/{app.js,styles.css,DESIGN.md}` (branch commit cc7cb15).
- Bug fixed: WhatsApp and Telefone rows both showed `c.phone`, and `tel:` used the WhatsApp digits. Now each row uses its own field (`formatPhone` helper).
- One "Redes" row with two 48 px icon links (aria-labels name the network and "abre em nova aba").
- Navegue list is two columns below 600 px; "Protótipo com dados fictícios" removed from the footer (the panel carries it).
- Icon exception: Material has no Instagram/YouTube/WhatsApp glyphs, so the existing `CONTACT_ICON` glyphs stay.
Verification: `node --check app.js` passes. Live (390 px, deployed fe9cd9d): rows WhatsApp, Telefone, E-mail, Endereço, Redes; two social links 51 px with accessible names and target _blank; Navegue in 2 columns; meta strip shows only ©, Área do administrador, Versão · Ver novidades; no horizontal overflow. Default data has the same number in both fields, so the rows look equal until the admin edits one.
Live check after editing the admin Contato page (phone `(61) 3333-4444`, WhatsApp `5561988887777`): rows show `+55 (61) 98888-7777` → `wa.me/5561988887777` and `(61) 3333-4444`. The `tel:` link came out as `tel:+6133334444` (no country code); fixed in `app.js` by prefixing 55 when the digits are 11 or fewer (`fix: footer tel link`).
Final live check (deployed 6c281fc, cache-busted): `tel:+556133334444` and `wa.me/5561988887777`. Contrast of footer links, labels and social icons: light 5.52:1 minimum, dark 7.15:1 minimum, at 1366 px. At 390 px dark: no horizontal overflow, no footer link or button under 44 px, social icons 51 px with accessible names, Navegue in 2 columns. The footer is 701 px tall at 1366 px and 1164 px at 390 px (includes the FAB clearance padding; a possible later trim).

### Correction (2026-12-03): menu removed from the footer
Helder's point 1 ("transparência/como colaborar are in the header and must remain there") meant the footer must not repeat the menu; the first rework misread it and kept "Navegue". Fixed: the Navegue block is removed from `footer()` (`app.js`), the footer grid is Marca | Contato (contact rows in two columns from 960 px), `styles.css` and `DESIGN.md` (2.4, R3-10 superseded) updated. The drawer and header keep all menu items.
Spacing fix (Helder): single-line contact values sat in a 48 px centred link box, so they floated away from their label while the two-line Endereço looked tight. Links now keep their natural line height; the 48 px target is an invisible `::after` hit area and the copy button's extra height is absorbed by a negative margin. Measured live (390 px): label-to-value gap 0 px on all five rows, copy button centred on the first line.
Social icons (Helder: "completely invisible"): bare 24 px thin outline glyphs on the dark surface. Now a 48 px round button with a 2 px ring in the primary colour and a 28 px glyph; the contact-row alignment rule no longer applies to them (glyph centred, measured 11.5 px above and below). Same ring/size in light and dark (tokens only).
Social rows (Helder: green ring icons unrecognisable, asked for grey icon + text like the others): the Redes icon row is replaced by two ordinary rows, Instagram and YouTube (grey glyph, label, @handle link in a new tab, copy button). Ring-button CSS removed; DESIGN 2.4 updated.
Mission card: address line removed from the home 'Nossa missão' card (Helder); the address stays in the footer and on Quem somos.
Address row (Helder): Endereço is a full-width row (`contact-row-wide`, `grid-column: 1 / -1`) so the long address never wraps beside another row; leading contact icons raised to 28 px (new `--icon-lg`) to read as large as the copy-button glyph. Verification: `node --check app.js`; live check after deploy.
Order and targets (Helder): Endereço is the first contact row; copy buttons are 48 x 48 and link hit areas get min 48 x 48 (`::after` min-width/min-height `--target`).
Footer like v2 (Helder: v2 is better organised): one-column ruled list, v2 order (Telefone, WhatsApp, E-mail, Instagram, YouTube, Endereço), whole row is the link, bordered 48 px copy button at the right edge; visible new-tab icon hidden in the footer (sr-only note kept). Supersedes the address-first and full-width-address notes above.
Hero alignment (Helder): after the address line left the mission card, the card ended above the left block. `.hero` now uses `align-items: stretch` from 900 px, so the card bottom equals the left block bottom.
Footer meta under the logo (Helder, like v2): "© 2026 PROAME", "Área do administrador" and "Versão · Ver novidades" now stack in the brand column (48 px rows) instead of a strip below the grid; the divider strip CSS is removed.
Footer contact (Helder): the "Contato" title and the rule above the list are removed (the section keeps aria-label "Contato"); Endereço is the first row again, then Telefone, WhatsApp, E-mail, Instagram, YouTube.
Footer spacing (Helder): contact value links had a 48 px centred box, leaving ~13 px between label and value after the v2-style rework; links now use natural line height (hit area stays the whole row via ::after).
