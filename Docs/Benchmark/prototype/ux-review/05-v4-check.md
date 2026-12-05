# v4 check (2026-12-04)

Scope: `Docs/Benchmark/prototype/v4/` only. v3 is untouched (`git diff --stat Docs/Benchmark/prototype/v3` is empty).
Method: local static server on the prototype root (`python -m http.server`, port 8765, stopped after), driven by Playwright MCP. Viewports 1280 × 900 and 390 × 844.

## Evidence

| Check | Result | Evidence |
|-------|--------|----------|
| Horizontal overflow, 22 routes, 1280 px | Pass | `scrollWidth` equals `clientWidth` on every route (public and admin, admin with the session set) |
| Horizontal overflow, 22 routes, 390 px | Pass | Same test; no element extends past the viewport in `main` |
| Blue accent | Pass with note | No brand-blue element. Only `alert-info` semantic notices (`--info`) on `#/colaborar`, `#/acessibilidade`, `#/admin/configuracoes` |
| Reviewer chrome without `?revisao=1` | Pass | After clearing `proame-v4-revisao`: no `#proto-fab`, no "Protótipo" text |
| Dialog closes on hash change | Pass | Burger drawer open at 390 px; after `location.hash` changes to `#/colaborar`, no open dialog remains |
| Blur validation, Telefone | Pass | Blur on `61 9` sets `aria-invalid="true"` and shows "Erro: Telefone incompleto. Use (DDD) e o número."; typing a valid number clears both |
| 44 px targets | Fixed, one open item | Footer contact links were 26 px tall; now 51 px (`.footer-meta a`). Consent checkbox is 24 px inside a label that is the full target |
| Hero band | Pass | Fill `rgb(22,110,0)` = `#166E00`; white ink, about 6.4:1 (AA); h1 in Source Serif 4, font loaded |
| Edital form | Pass | Already one `section.card` with a single form (`pages-admin-system.js`) |
| Copy pass | Done | "Impressão digital (SHA-256)" → "Código de verificação (SHA-256)"; "Avançado" in place |
| Docs | Done | DESIGN.md §14, HANDOFF.md §10, BUILD-TASKS.md §5g appended |

## Fixes made in this step
- Footer contact links to 44 px minimum (`styles.css`, `.footer-meta a`).
- Hero band (`.hero-band`) with `--primary` fill and the Source Serif 4 heading.
- Admin SHA-256 label copy.

## Open items (for Helder)
1. Semantic info notices use `--info` (blue). Keep as semantic colour, or switch to a neutral notice style so the screen has no blue at all?
2. The admin label "Status" is kept. Confirm, or change to "Situação" where it is a state.
3. Admin checks ran with a session written to sessionStorage (`proame-v4-session`), not through the login form. The login form itself was not exercised in this pass.
4. Screenshot evidence was not captured (the MCP output directory restricts paths). Visual review of the hero band still needs a human look at 1280 and 390.
5. Keyboard-only walk of the segmented picker and the guided steps (D, C) was not re-run in this step.

## Round 2 (2026-12-04)

Scope: `v4/` only. Item: `prototype-v4-v3-identity-v2-strengths-guided-forms`. v2 was compared on Projetos at 1280 and 390 and reviewed from the v2 pros in `01-v2-review.md` and `03-opus-review.md § 5, § 6`.

### Visibly different from v3 (after round 2)
| Where | v3 | v4 round 2 |
|-------|----|------------|
| Quem somos, O que realizamos, O que temos, Projeto, Como posso colaborar, Transparência | Plain H1 on the page background | Full-width green band (`.page-band`, `--primary` fill, `--on-primary` ink, Source Serif 4 H1), same treatment as the Home hero band |
| Project cards (Home and O que temos) | Text-only date line | Ink-outlined day and short-month tile (`.date-tile`) at the top of each card; text dates kept |
| Project page title | H1 inside the article column | H1 in the band above the back link |
| Colaborar header | H1 next to the help button | H1 in the band; help button moves to the section head |
| LGPD | none | `HANDOFF.md § 11` and `DESIGN.md § 14` carry the "A revisar com o stakeholder e advogado" notice (docs only, not visible in the prototype) |

Band colour follows the theme tokens: light `#166E00` with white ink, dark `#67BF4D` with black ink (AA). Lime is not used for any text.

### Checked
- Overflow at 1280 and 390: 0 px on every route tested (21 hash routes: 9 public incl. three project pages, 11 admin with a session set in `sessionStorage`, plus the 390 check). The brief named 22 routes; the one not listed here is the admin login, which the guard redirects to when no session is set.
- Admin tables (Projetos, Editais, Inscrições, Ofertas, Administradores): no row shows the same status label as a second interactive control. Editais keeps only the Situação select. Projetos and Inscrições/Ofertas show a read-only chip with no row control. Administradores shows an "Ativo"/"Inativo" chip next to a "Desativar"/"Reativar" button. The labels differ, so it was left as is (Open item for Helder).
- v3 folder: unchanged by this round (`git diff -- Docs/Benchmark/prototype/v3` empty).

### Open items (Round 2)
1. Administradores: chip "Ativo" next to "Desativar". Keep, or drop the chip and let the button carry the state?
2. Band text on dark is black ink on `#67BF4D`. Confirm that the lighter dark-theme green is the intended band fill, or use `#166E00` in dark too.
