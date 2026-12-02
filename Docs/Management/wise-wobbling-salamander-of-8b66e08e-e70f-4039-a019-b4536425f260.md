# Plan: deep review of prototype v3 (multi-wave, tool-locked)

## Context
Rounds 1–4 of prototype v3 were fixed and enhanced without plan mode. The process gaps this left (tool order not always followed, verifier skipped, stale task-log checkpoints, round-4 closure stopped half-way) may explain some of the failures.

Helder asked for a systematic, deep review of v3 split into waves. Visual identity comes first, because everything else builds on it. Missing process steps are re-evaluated too.

Helder's constraints:
- **Use only the tools already used for v3**, to avoid conflicting verdicts.
- One fresh-context subagent per wave.
- Full autonomy: no pauses for authorisation.
- Never do anything destructive.
- Never touch `.claude/settings.json`, `critique-admin-390-before.png` or `src/**`.
- Never force-push.

## Tool registry (locked: the tools used for v3, no others)
| Key | Tool | Earlier v3 use |
|---|---|---|
| VD | `ux:visual-design` (SKILL.md + `color.md`, `typography.md`) | identity (manual §12) |
| DS | `design:design-system` | token audit, MudTheme mapping |
| AX | `design:accessibility-review` + axe-core 4.10.2 (`S/axe/axe.min.js`) + Playwright a11y snapshot | contrast, axe, a11y tree |
| IA | `ux:information-architecture` | DESIGN §2 IA |
| IX | `ux:interaction-design` + Nielsen pass | DESIGN §3 Flows, §4 Parity |
| FD | `frontend-design:frontend-design` | layout direction |
| CR | `design:design-critique` | screenshots 390/768/1280 |
| CP | `design:ux-copy` (pt-BR) | copy |
| HO | `design:design-handoff` | `v3/HANDOFF.md` |
| MCP | Playwright MCP and Python Playwright (`S/pwvenv`); MudBlazor MCP (component mapping at the manifest version) | QA, mapping |
| Scripts | `accent-options/gen-accent-options.mjs`, `measure-logo-colours.mjs`, `tokens.json`; harnesses `rules_test`, t3a–t5, `acs.py`, `acs4.py`, `matrix.py`, `foot_m.py`, `shots4.py` | measurement |

Excluded because v3 never used them: ux research, strategy and orchestration; Impeccable, Figma, Stitch.

Conflict rule:
- The brand manual v1.1 and its W1 verdicts outrank later waves.
- If a later tool contradicts the manual, the finding is filed as a **conflict for Helder**. It is never applied.

## Wave 0: baseline and closure of the stopped round 4
Round 4 must merge first: the worktree hook only creates fix worktrees from `develop`.
1. Update the stale round-4 task-log (the one on `develop`):
   - `### Checkpoint`;
   - `### Changed files`;
   - AC traceability matrix AC-R4-1a…G.
2. Rewrite `acs4.py`, adding the interval error-summary focus check. Then run:
   - `rules_test` (141), t3a/t3b/t4a/t4b/t5;
   - `acs.py` 31/31;
   - `matrix.py`: 22 pages × 390/768/1280 × light/dark, with no overflow, 0 console errors and axe 0 serious/critical.
3. Run the `verifier` subagent on branch `task/prototype-v3-round4`.
4. Merge: fast-forward or no-ff into `develop`, then `develop` into `main`. Push, then set backlog ✅ with `backlog_gen.py status`.
5. Set up the review artefacts:
   - Run `backlog_gen.py register` for the item "Prototype v3 deep review".
   - Create the folder `Docs/Management/cross-cutting/prototype-v3-deep-review/` with:
     - `README.md` (generated frontmatter);
     - `design.md`, holding this scope, the tool registry, the findings template and the conflict rule;
     - `task-log.md`;
     - `findings/`.
   - Register everything in `.sln` with `sln_nest.py`, and commit on `develop`.
6. Capture the baseline screenshots once with the `shots4.py` pattern, into `S/review/shots/`:
   - all 22 routes;
   - 390/768/1280 × light/dark;
   - accent A/B/C on the 6 public pages.

   Every wave reuses this set.

## Review waves (sequential; one fresh subagent each; reports only)
Each brief is at most one page and contains:
- the tool keys to invoke, by name;
- inputs as explicit paths and line slices (never a glob of `Docs/`);
- server `http://127.0.0.1:8766/v3/`;
- the screenshot set and harness paths;
- the output file `findings/Wn-<slug>.md`;
- the index of prior findings, so the subagent does not repeat or contradict them.

The subagent returns a summary of at most 15 lines. The orchestrator reads only that summary and the severity table.

Review subagents run on **sonnet**: the work is judgment-heavy, and haiku is only the default. Fix subagents run on haiku. This deviation is logged in `.claude/exception-registry.md` before W1.

Findings template (one row per finding):
- ID `Wn-NN`;
- area;
- **measured evidence**: a screenshot path, a measurement or a `file:line`; nothing from memory;
- the rule source: manual §, skill ref file and line, or WCAG criterion;
- severity: Critical, Major or Minor;
- the proposed fix;
- route: fix wave / Helder decision / conflict.

| Wave | Focus | Tools | Key inputs | Checks |
|---|---|---|---|---|
| **W1 Visual identity** | foundation | VD, DS, AX (contrast), Scripts | `manual.md` v1.1, `tokens.json`, `findings.md`, `styles.css` token block, DESIGN §5 | <ul><li>tokens.json ↔ styles.css parity for light, dark and accents A/B/C</li><li>a full re-run of contrast on every pair</li><li>60-30-10 measured by pixel count per page (manual §10 step 3, still pending)</li><li>brand `#A8CF45` used only as a fill with dark ink</li><li>lime and chip rules</li><li>1.25 type scale, body 17 px, `clamp()`, heading A/B (Fraunces vs Source Serif 4), pt-BR glyphs</li><li>logo minimum size and clear space</li><li>imagery and icon style</li><li>states and motion tokens</li><li>status of manual §11 open items 1–14</li></ul> |
| **W2 IA and navigation** | structure | IA | DESIGN §2 (S01–S22), `router.js`, `admin-shell.js`, `app.js` nav and footer | <ul><li>sitemap ↔ routes</li><li>labels, depth and wayfinding</li><li>admin shell</li><li>growth and multi-NGO readiness</li><li>footer columns</li><li>prototype-only controls (e.g. the Protótipo FAB covering "Área do administrador" at 390 px)</li></ul> |
| **W3 Flows and interaction** | behaviour | IX (+ Nielsen) | DESIGN §3 F1–F11, `pages-*.js` | <ul><li>each flow walked end to end in Playwright</li><li>empty, error, loading and success states</li><li>dialogs, snackbars and undo</li><li>"Copiar de projeto"</li><li>"Outro" collaborate option</li><li>no theme persistence for the public area</li><li>admin autonomy</li></ul> |
| **W4 Parity** | coverage | IX | DESIGN §4 (21 screens, X01–X26), §4.4 | every row Y/N with Playwright evidence; gaps against the WordPress, v1 and v2 inventory |
| **W5 Forms and field-type logic** | correctness | IX + harnesses | `field-rules.js`, `forms.js`, `pages-admin-projects.js`, round 3–4 design ACs | <ul><li>conflict-free validation</li><li>money and number ranges</li><li>date/time masks and intervals</li><li>radio vs select</li><li>min length</li><li>seed `checkConfig`</li><li>adversarial inputs added to `rules_test`</li></ul> |
| **W6 Layout and visual critique** | hierarchy | FD, CR | the screenshot set (public + admin, both modes, three widths) | <ul><li>hierarchy, rhythm and alignment</li><li>consistency</li><li>the known footer copy-row +8 px whitespace</li><li>the round-2 G1 h1 alignment</li></ul> |
| **W7 Copy** | language | CP | every pt-BR string, from a grep of the JS | <ul><li>terminology consistency</li><li>CTAs, errors and empty states</li><li>LGPD consent text</li><li>the confirmation-dialog pattern</li></ul> |
| **W8 Accessibility** | WCAG 2.2 AA | AX | `matrix.py`, a11y snapshots | <ul><li>axe at 0 violations of any impact on key pages</li><li>keyboard and focus order</li><li>focus traps in the drawer and dialogs</li><li>200 % zoom and reflow</li><li>48 dp targets</li><li>no redundant announcements</li></ul> |
| **W9 Specs and process** | consistency | HO, MudBlazor MCP | DESIGN.md, round 1–4 design/plan/task-log, `HANDOFF.md`, `BUILD-TASKS.md`, manual | <ul><li>stale or contradictory spec lines</li><li>MudBlazor mapping verified with the MCP at the manifest version</li><li>HANDOFF refresh</li><li>process audit of rounds 1–4: tool order run, verifier, task-log matrices, backlog status, `.sln` registration</li></ul> |

## Fix loop (after each review wave)
1. The orchestrator triages the wave's findings:
   - **Critical and Major** go to a fix wave.
   - **Minor** findings are batched into the next fix wave.
   - **Helder decisions and conflicts** go to one running list in `design.md § Decisions for Helder`. The prototype keeps its A/B/C and heading switches, and nothing is decided for Helder.
2. Spec first: update DESIGN.md and the brand manual. The manual is shipped, so changes go in its `changes/YYYY-MM-DD-<slug>/` folder.
3. One haiku `implementor` per fix wave, in worktree `task/prototype-v3-review-wN` from `develop`, then the `verifier`. ITF-eligible fixes (1 file, ≤ 5 lines) are done inline with `/pro-itf`.
4. Merge the fix wave into `develop` before the next review wave. **W1 fixes must land before W2 starts**, because identity is the base.
5. Update the task-log checkpoint after every wave.

## Verification
- Every fix wave must pass all of these:
  - `rules_test` and t3a–t5 all green;
  - `acs.py` 31/31 and `acs4.py` green;
  - `matrix.py`: no horizontal overflow, 0 console errors, axe 0 serious/critical across 22 pages × 3 widths × 2 modes;
  - contrast script re-run after any token change (manual §13);
  - a verifier PASS.
- Done when:
  - all Critical and Major findings from W1–W9 are closed with evidence;
  - Minor findings are fixed or logged as deferred;
  - the Helder decision list has been delivered;
  - DESIGN.md and HANDOFF are consistent;
  - `develop` has been merged into `main` and pushed;
  - backlog is ✅;
  - finished worktrees are pruned;
  - the summary report has been sent to Helder.
