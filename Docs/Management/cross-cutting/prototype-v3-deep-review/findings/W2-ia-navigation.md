# W2 - IA and navigation (prototype v3 deep review)

Reviewer: W2. Tool: ux:information-architecture. Measured in Playwright (360/390/768/1280, light and dark). Scratch scripts and screenshots: `scratchpad/review/w2/` (`fab_admin_1280.png`, `rail_1280x800.png`, `fab_admin_390.png`).

| Severity | Count |
|----------|-------|
| Critical | 0 |
| Major | 1 |
| Minor | 7 |
| Total | 8 |

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|----|------|-------------------|-------------|----------|--------------|-------|
| W2-01 | Admin shell / FAB | At 1280x800 the fixed `#proto-fab` (rect [16,736,107,784], 91x48) covers rail links "Ajuda" (91x36 overlap of a 48 px target) and "Novidades" (91x8) at every scroll position, light and dark. Rail is sticky, `overflow-y:auto`, scrollHeight 800, last link bottom 824 (clipped). Screenshot `rail_1280x800.png`. `styles.css:816-825` | WCAG 2.4.7/2.5.8 (target obscured); ia-systems.md Navigation 130-195 | Major | Give the rail `padding-bottom` >= FAB height + 16 px (or move FAB to the right on admin routes). | fix wave |
| W2-02 | Footer vs DESIGN | DESIGN 2.4 specifies zones Contato / Navegue / "Opcoes do prototipo" and a base bar ("(c) 2026 PROAME", "Prototipo com dados ficticios", "Versao 0.5.0" to S21). `app.js:421` footer has only h2 Contato and Navegue plus a meta line "Versao X - Ver novidades"; prototype options moved to the FAB panel. | DESIGN 2.4 | Minor | Update DESIGN 2.4 to the FAB-panel reality (spec follows code). | Helder decision (spec vs code) |
| W2-03 | Footer wayfinding | Public footer "Ver novidades" links to `#/admin/novidades`; unauthenticated visit redirects to `#/admin/login` (adminGuard `app.js:531`). | ia-systems.md Labeling 77-105 (label must match destination); WCAG 3.2.4 | Minor | Remove from public footer, or publish a public changelog. | fix wave |
| W2-04 | Admin rail roles | Rail shows "Configuracoes (Root)" to the Admin role (`admin-shell.js` GROUPS ~150-165, no role hiding); h1 is "Configuracoes" (label/h1 mismatch). Page-content gate for non-Root NOT verified. | ia-systems.md Navigation 130-195; WCAG 3.2.4 | Minor | Hide the item for non-Root and keep the label equal to the h1; verify the page gate. | Helder decision (Root visibility) |
| W2-05 | Titles | Titles are "PROAME - <h1> (v3)". Admin "Projetos" is identical to the public "Projetos" pattern; editor title is "Editar projeto" and does not name the project. | WCAG 2.4.2 | Minor | "Administracao - X"; "Editar projeto - <nome>". | fix wave |
| W2-06 | S22 reachability | 0 `a[href*=acessibilidade]` on the home page; S22 reachable only via FAB panel link (`app.js:366`); S22 has no current-nav state. | ia-systems.md depth ("80% within 3 clicks"); DESIGN 2.1 | Minor | Keep prototype-only; state it in DESIGN; strip from any production build. | Helder decision (low) |
| W2-07 | Skip link | Selector `.skip-link` returned no element in the live DOM; `main` id is `conteudo`. DESIGN requires "Ir para o conteudo". NOT confirmed absent (selector may differ). | WCAG 2.4.1; accessibility.md skip link | Minor | Verify in W8; add if missing. | fix wave (to verify) |
| W2-08 | FAB mid-scroll | At 360/390/768 the FAB covers content mid-scroll (e.g. "Ver formas de colaborar" 91x32 at 360). At max scroll 0 overlaps on public routes (body padding-bottom reserves space). | WCAG 2.5.8 | Minor | Accept; prototype-only control, documented. | fix wave (document) |

## Notes (no finding)
- Sitemap: S01-S08 and S09-S21 all exist in `router.js`; public order and labels match the business chat (Inicio, Quem somos, O que realizamos, O que temos, Como posso colaborar, Transparencia).
- Click depth: public pages 1; project detail 2 (back link "Voltar aos projetos", no breadcrumb needed under 3 levels); admin sections 1 from Painel; S13 has a breadcrumb. 
- `aria-current` present on header and footer (public) and on the admin rail; titles and one h1 per route; no horizontal overflow at 360/390/768/1280; burger below 960.
- Growth: public nav is fixed at 6 items; new projects and editais grow inside O que temos and Transparencia. Admin rail is already 11 items (about 776 px), so it will need grouping or collapse before more sections are added; admin cannot add nav pages.
- Filter chips on O que temos were not found with my selector; not claimed as a defect.
- Conflicts with the manual v1.1 or W1 verdicts: none found.

## Files read
read: SKILL.md
read: references/ia-systems.md (lines 77-195 plus headings; remainder skimmed)
read: references/accessibility.md (lines 1-80)
read: references/content-modeling.md (headings and lines 1-60)
read: references/examples.md (head only, 40 of 601 lines; sitemap examples)
