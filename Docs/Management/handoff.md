# Session Handoff — PROAME — 2026-12-19

Read this file first. Open other files only when the task needs them.

## Gates
- **No feature coding until the stakeholder fully approves the prototype** (Helder, 2026-11-26).
- **Production launch** is blocked until backlog item `mandatory-before-production-launch-lawyer-review-of-consent-and-legal-texts` is ✅.
- **No real PROAME info or media in commits** (Helder, 2026-12-10, said for round 2): sample texts, fictional contacts and no photo of a real person. Sample photos are AI-generated edits of PROAME photos with every subject replaced (Helder, 2026-12-17); the originals stay in `Docs/References-local/` (git-ignored, never commit). The repo and its site are public.
- **Material Design 3 (Helder, 2026-12-12):** guidance, followed only where it makes sense; rule in the v5 `design.md` §3.

## Current state
- Active item: Prototype v5 (🟡). Round 2 is built, published and merged into `main`; its task-log entries await Helder's review.
- `develop` is ahead of `main` only by settings and docs commits.
- Public pages rework (2026-12-17, branch `task/public-pages-rework`): Contato now lives at the end of Quem somos (fixed `contato` block, `#/contato` scrolls to it), menu has no Contato, footer has no links (hidden on mobile), new Início layout, Serviços with photos. Store ROUND 4 re-seeds saved page edits. Checks run with `playwright-cli` (preferred over the MCP). Known unrelated failures: pair2 `data2` and `signup`.
- Forms and Colaborar rework (2026-12-18, branch `task/forms-icons-colaborar-multi`): every text field carries a leading icon via `adorned()` (default by input type, `defaultIcon` in `ui.js`; rule + mapping in catalog "Campo de texto" and "Ícones dos campos"; form-builder option rows are the only exception). Colaborar offers are multi-pick (`typeIds`); at most 4 types show as toggle cards, 5+ as a checkbox dropdown with chips; a single always-on "Outro / observações" field replaces the removed note textarea; submit needs at least one type or an Outro text. The Pix guideline is not fixed: admins edit it, and a blank text hides it (kept as sample text).
- **Order of work (Helder, 2026-12-18):** first the Claude Code guidelines group (`claude-code-guidelines-tasks.md`), then the catalog usage gate, and only then prototype work (`v5-ui-patterns-issues.md`).
- Guidelines group (2026-12-19, branch `task/claude-code-guidelines`): project runs on `opus` in plan mode; `.claude/scripts/design-gate.py` blocks edits to prototype/catalog HTML-CSS-JS and `Proame.UI` razor/css/theme until the `ui-visual` order is logged for the session (state in git-ignored `.claude/session-state/`); `ui-verifier` uses the `playwright-cli` skill; MudBlazor MCP pinned to 9.14.0. Verdicts on commands, tools and third-party candidates: `claude-code-guidelines-evaluation.md`. Follow-up (2026-12-19, branch `task/claude-code-guidelines-2`): gate confirmed live (an Edit was denied; `ui-visual` was logged through the Skill tool); `superpowers` and `ux` plugins disabled in the project; Impeccable tried and dropped (evaluation §4.1; everything removed); `reviewer` now `model: inherit` (same model as the session that built the change). Free-hand vs gated planning run done (evaluation §7: the gate adds no planning cost; keep it). The two phone-helper plans are in `~/.claude/plans/` (`plan-how-to-fix-unified-hopcroft-*` = gated, `plan-how-to-fix-declarative-yao-*` = free-hand); use the free-hand one's coverage (all four phone fields) when §2 is built. Done.
- Catalog usage gate (2026-12-19, branch `task/catalog-usage-gate`): each catalog component block has a `data-pattern` name; v5 elements get the same name from `js/patterns.js` (selector → name, MutationObserver) or `openDialog({ pattern })`; `design-gate.py` denies an edit that adds a name the catalog lacks; `checks/catalog-checks.js` (`?checks=catalog`) fails on unknown names and reports untagged inputs, buttons and dialogs. Generic dialogs and `message-copy` (not built in v5) are still unnamed. Next: UI patterns round; each item names its elements and adds its section to `catalog-checks.js`.
- **Start here (2026-12-19):** UI patterns round, one item per fresh session. Order, per-item steps, and the §2 build plan: `v5-ui-patterns-issues.md`. First: §2 Telefone (already decided; build only).
- §2 Telefone DONE (2026-12-19, branch `task/ui-patterns-telefone`): catalog `field-helper` rule, one `PHONE_HINT` helper and no placeholder on all four phone fields, check `catalog-checks.js?checks=phone`. Next: §4 field labels (options to Helder first).
- §4 field labels DONE (2026-12-20, branch `task/ui-patterns-labels`): catalog `field-label` (only optional fields get a lighter "(opcional)" `opt-tag`; required inputs carry `aria-required`) and new `group-note`; "Ex.:" placeholders on free text only; check `catalog-checks.js?checks=labels`. Check runs need `&reset=1` in the URL. Next: §3 Colaborar error state (options to Helder first), then §5 Home.
- §3 Colaborar error state DONE (2026-12-20, branch `task/ui-patterns-colaborar-error`): catalog `group-error` (option A, chosen by Claude without asking; B/C on request, see issues doc §3). Colaborar type group and Inscrição choice questions; "Outro" + empty "Qual?" marks only that input. Check `catalog-checks.js?checks=grouperr`. Next: §5 Home.
- §5 Home DONE (2026-12-20, branch `task/ui-patterns-home`): catalog `item-card`, `see-all`, `page-section`; Início in alternating bands with one filled action (hero) and a closing outlined band; moments belong to a project (required, hidden when the project is unpublished or deleted, admin list flags them); new seed project "Clube de leitura"; round-5 data upgrade. Check `catalog-checks.js?checks=home`. Follow-ups in the issues doc §5 (project types/settings, page-content review). Next: step 7, untagged inputs, buttons and dialogs fail in `catalog-checks.js`.
- Step 7 DONE (2026-12-20, branch `task/ui-patterns-untagged-fail`): `catalog` section fails on any untagged input, button or dialog; new catalog patterns `radio-list`, `switch`, `tabs`, `accordion`, `question-card` with live demos. UI patterns round complete. Next: Helder picks (open follow-ups: project types/settings, page-content review, accessibility evaluation).
- Live: https://heldercsousa.github.io/ProameOrgHybrid/ (opens v5; version 1 is `v1.html`). A push to `develop` publishes it. The live site was not checked after round 2.

## Open, none started
1. Stakeholder feedback on round 2.
2. Delete buttons for moments and projects (offered, undecided). The round 2 design assumes projects can be deleted.
3. `v5/js/pages/termo.js` consent text mentions only signups; the contact form asks consent too. Final wording: PROAME's legal support.
4. Colour set decision (deferred by Helder).
5. Accessibility and colour-blindness evaluation: never run, old plan removed, plan afresh when Helder asks. The mobile-first part was done (see task-log).
6. Before relying on the v3 lawyer-review warning (D17), check v5: a text search for it in `v5/js` found nothing.

## Where things are (v5)
- Code: `Docs/Benchmark/prototype/v5/` (static ES modules, no build; CSS inline in `index.html`; data in localStorage).
- Specs: `Docs/Management/cross-cutting/prototype-v5-cerrado-catalog-pairwise-admin-public/` → `design.md`, `design-stakeholder-round2.md` (§9 = left for later), `task-log.md`.
- Serve: `python -m http.server 8765 --bind 127.0.0.1` from `Docs/Benchmark/prototype`.
- Checks: `v5/checks/*.js`, run by the `ui-verifier` agent with `browser_run_code_unsafe`. Open `v5/index.html?checks=<section>&hoje=2026-12-05&reset=1`, then evaluate the check file's function (drop its `//` lines) with `page`; it returns `{section, failures}`.
- Browsers with older saved data keep old content: use `reset=1` or a private window.

## Housekeeping
- Claude Code setup was slimmed on 2026-12-11 (short `CLAUDE.md`, `rules/dotnet.md`, agents `reviewer` and `ui-verifier`, plain backlog). Committed 2026-12-13.

## After prototype approval (carried from the 2026-12-02 handoff, not re-checked)
1. ER-model session with Helder before any data spec (`er-model-unified-person-record-and-confidential-data-readers`): unified person record; who reads CadÚnico, address, phone.
2. Security patterns discussion before planning `admin-auth` / `api-foundation` (`cross-cutting/security-management-patterns/`).
3. Spec `content-domain-model`, `ui-shell-components`, `app-branding`, the business features; add `privacy-policy-page-and-link`.
4. First `src/` UI task: compile-check MudBlazor APIs against the manifest version (D21); add the screen-reader release gate (D23); MudBlazor needs an interactive render mode before the first admin page.
5. Specable any time: `api-foundation`, `integration-test-foundation`, `web-interactive-render`, `logging-observability`, `file-storage-foundation`, `ci-build-test`.
6. Open: e-mail/push providers (`notifications-foundation`); `azure-environment` near first deploy; scaffold follow-ups in its task-log.
