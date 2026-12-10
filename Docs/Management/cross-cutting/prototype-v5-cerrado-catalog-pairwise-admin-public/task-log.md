# Task log: prototype v5 (Cerrado catalog, pairwise admin → public)

Closed entries are in the `task-log-archive-YYYY-MM.md` files beside this log.

## Pair 7, Task 2: mobile-first audit and bottom bar evaluation (2026-12-10)

Evaluation only. No prototype file changed. Accessibility and colour tasks deferred by Helder.

### Changed files
- `task-log.md`, `plan-pair-7-evaluation.md`

### CSS posture
- Desktop-first overall. Desktop default undone for mobile: `.today` (210), `.detail-grid` (508), `.ed-grid` (604, 960 px), main mobile block (607), gray-set table rows (673). Genuine small-screen tweak: `.colab .tiles` (587, 420 px). Mobile base widened with `min-width`: page content `.pg` (581).
- Per page: public content pages and the one-question signup read as designed for phones; admin lists and editors are shrunk from desktop.

### Measurements
| Check | Result |
|-------|--------|
| Horizontal scroll, 360 and 390 | none |
| Horizontal scroll, 1280 | none |
| Horizontal scroll, 768 | **Major**: admin Projetos +220, Inscrições +108, Ofertas +97, Editais +107 px; row actions off screen |
| Sampled touch targets | none under 48 px |
| Public bottom stack (project, signup, Colaborar) | 145 px: 81 px navigation plus action bar (17% of 844, 23% of 640) |
| Admin editors | **Minor**: 80 px gap under `.ed-bar`, content shows through (CSS assumes a bottom nav admin does not have) |
| `#/admin/ofertas/pagina` | no action bar; Salvar at 2.8 screens down (inconsistent with other editors) |
| Simulated keyboard (390×460), Tab order | fields left behind the fixed bars on signup, Colaborar and project editor |
| Safe-area insets | none (`viewport-fit=cover` and `env()` absent) |

Not done: screenshot set for every size in both themes; real-device keyboard; screen-by-screen thumb-reach review.

### Recommendation (not applied, awaiting Helder)
1. Phone: one bar at the bottom, never two.
   - Browsing pages: the four destinations.
   - Task pages (signup, project detail with open signup, admin editors): only the page actions, back link on top.
   - Colaborar (destination and form): keep destinations, send button at the end of the form.
   - Pages without a main action get no action bar. Destructive and row actions stay in the content.
2. Web at 721 px and wider: no bottom bars.
3. Fix the admin gap, the missing action bar on the Colaborar page editor, and the tablet overflow (cards or side menu collapse up to about 960 px).
4. Final code: hide or offset bars while typing, handle safe areas, author CSS mobile first with MudBlazor breakpoints (`xs` base). Do not rewrite the prototype CSS.
5. Proposed `design.md §7` wording: "Each page is designed and reviewed at 390 px before wider layouts. A phone screen shows at most one fixed bottom bar: destinations on browsing pages, page actions on task pages."

Item 1 changes the approved Pair 1 shell (bottom nav), so it needs a spec update before the prototype.

## One bottom bar: implementation (2026-12-10)

Helder approved the recommendation above. `design.md §7` updated first, then the prototype.

### Changed files
- `design.md`, `task-log.md`
- `v5/index.html`, `v5/js/pages/colaborar.js`, `v5/js/pages/admin-colaborar.js`

### Done
- Phone: signup and open project show only page actions; editors show only Salvar/Publicar (80 px gap gone); Colaborar keeps destinations, send button at end of form.
- Colaborar page editor has the phone action bar. Its inline Salvar was still showing beside it (a more specific `.actions-row` rule); caught on screenshot and fixed.
- Admin lists show labelled cards up to 960 px (was 720 px).

### Verification
- 14 routes at 360, 390, 768, 1024, 1280: horizontal overflow 0, no page errors.
- Screenshots at 390 (project, signup, Colaborar, Colaborar editor) and 768 (Inscrições).
- Colaborar editor computed style: inline Salvar hidden at 360/390, shown at 768; bar the opposite.
- Behaviour checks, pairs 1–6: all 30 sections pass. `publico6` failed once while another run shared the browser; passes alone.
- Colour-set check: 168 audits, no layout or contrast failures. Both runs also logged `ERR_CONNECTION_REFUSED` for a few script files, different each run: the local Python test server, not the prototype.

Left for the real app: bars versus the on-screen keyboard, safe-area insets, mobile-first CSS authoring.
