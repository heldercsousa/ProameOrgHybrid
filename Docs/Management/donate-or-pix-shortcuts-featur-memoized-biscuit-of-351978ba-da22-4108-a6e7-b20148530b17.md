# Plan — v3 footer rework

## Context
Helder's phone test found the v3 footer weak: it lists every menu item again and mixes contact, navigation, prototype notes and the admin door. Review of `app.js:538-567` and `styles.css:312-322, 492-533, 851-853` found one real bug and several design problems. Helder's decisions on my first suggestions: keep Transparência and Como posso colaborar in the header; contact rows stay distinct (phone and WhatsApp are separate admin fields); email and address stay links; Instagram and YouTube become icons; no legal name or CNPJ; privacy is not a concern in the prototype; follow the visual identity manual; a footer primary action only if the manual allows it.

## Findings that shape the plan
- **Bug:** the Telefone and WhatsApp rows both display `c.phone`, and the `tel:` link uses the WhatsApp digits. The admin stores `phone` and `whatsapp` separately (`data.js:189-196`, `pages-admin.js:283-285`), so the footer ignores the distinction.
- **No footer CTA.** Manual §3.2 and §7: the primary CTA is *Inscreva-se*, the accent is one group per screen and never primary. A footer button would add a competing action group. WhatsApp stays the first contact row.
- **Prototype notes do not belong in the footer.** `app.js:439` already states "every prototype option lives here (Protótipo panel), never in the footer". The panel already says "Protótipo com dados fictícios." (`app.js:467`), so the footer copy is redundant. Version and "Ver novidades" are staff items and move into the panel.
- Icons: manual §6.1 says one Material Outlined set, but Material has no Instagram, YouTube or WhatsApp glyphs. Keep the existing glyphs in `CONTACT_ICON` (`app.js:411-418`) and record this as a prototype exception in the task-log.

## Changes (all in `Docs/Benchmark/prototype/v3/`)
1. **Spec first:** update the footer section of `DESIGN.md` (X07–X15, 2.4, 7.2) and record the decisions in a new task-log entry under `Docs/Management/cross-cutting/prototype-v3-home-design-critique/` (`task-log.md`, `findings.md`). Docs land on develop.
2. **`app.js` `footer()`**
   - WhatsApp row: show the WhatsApp number formatted from `c.whatsapp` (digits to `+55 (61) 99161-6494`), link `https://wa.me/<digits>`, copy button copies it. Telefone row: show `c.phone`, link `tel:` built from the digits of `c.phone`, copy button copies `c.phone`. Add one small formatting helper next to `contactRow`.
   - Instagram and YouTube: remove their two contact rows; add one "Redes" row of two icon links (48 px targets, `aria-label` "Instagram do PROAME (abre em nova aba)" and "YouTube …", `target=_blank rel=noopener`, decorative icon `aria-hidden`).
   - Email and address rows unchanged (mailto and maps link, with copy buttons).
   - Navegue block: keep, but render as a compact 2-column list on mobile. Header keeps all six items.
   - Meta strip (decision by Helder: admin area and "Ver novidades" are business items, not prototype content): keep "© 2026 PROAME", "Área do administrador" and "Versão X · Ver novidades" there as the lowest-emphasis row (caption size, muted token colour, separated from contact and nav, wraps cleanly on mobile). Remove only the "Protótipo com dados fictícios" text, which the Protótipo panel already carries.
3. `protoPanelHtml()` is not changed.
4. **`styles.css`:** compact 2-column nav list below 600 px; "Redes" icon row (flex, gap, 48 px buttons, `--primary` colour from tokens, focus ring as `.copy-btn`); footer meta spacing. Colours only from tokens. Re-check the FAB clearance padding (`styles.css:852`).
5. Reuse: `contactRow`, `copyButton`, `esc`, `NAV_PUBLIC`, `CONTACT_ICON`, `S.contact`, `S.releases[0].version`.

## Verification
- `node --check` on `app.js`; `git status` shows only intended files (never stage `.claude/settings.json`).
- After the Pages deploy (cache-busted `?v=` plus `fetch(..., {cache:'reload'})`): Playwright at 390 px and 1366 px, light and dark. Check the WhatsApp and Telefone rows show different numbers after editing the admin Contato page, the Redes links have accessible names and open in a new tab, no horizontal overflow, targets at least 44 px, contrast passes, footer height shorter than before, and the footer no longer shows the prototype or version text.
- Record results in the task-log. Commit, push to develop, merge to main (`git merge --no-edit develop`).

## Execution
One coder subagent (implementor, multi-file task) for steps 2–4, then I verify live and commit. Follows Rule 2 (worktree for code edits) and the exit checklist.

## Out of scope
Admin Contato page review (not yet critiqued), real photos, CNPJ and legal text, privacy page.
