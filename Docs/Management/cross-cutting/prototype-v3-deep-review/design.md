# Design: prototype v3 deep review

> Approved plan (Helder, 2026-12-02): `Docs/Management/wise-wobbling-salamander-of-8b66e08e-e70f-4039-a019-b4536425f260.md`. This file is the working spec. The plan is the authority for its scope.

## 1. Intent
Rounds 1–4 of prototype v3 were fixed and extended without plan mode. The tool order was not always run, the verifier was skipped, task-log checkpoints went stale, and round 4 stopped half-way.

This review goes through v3 systematically, one wave at a time:
- Visual identity comes first, because every later wave builds on it.
- The process steps skipped in earlier rounds are re-evaluated.

**Non-goals**
- No new features.
- No `src/**` code.
- Helder's decisions are never made for him. The A/B/C accent switch and the heading A/B switch stay in the prototype.

**Never touch**
- `.claude/settings.json`
- `critique-admin-390-before.png`
- `src/**`

No force-push and no destructive git.

## 2. Tool registry (locked: only the tools already used for v3)
| Key | Tool |
|---|---|
| VD | `ux:visual-design` (SKILL.md + `color.md`, `typography.md`) |
| DS | `design:design-system` |
| AX | `design:accessibility-review` + axe-core 4.10.2 + Playwright a11y snapshot |
| IA | `ux:information-architecture` |
| IX | `ux:interaction-design` + Nielsen heuristics pass |
| FD | `frontend-design:frontend-design` |
| CR | `design:design-critique` |
| CP | `design:ux-copy` (pt-BR) |
| HO | `design:design-handoff` |
| MCP | Playwright MCP / Python Playwright; MudBlazor MCP (manifest version) |
| Scripts | `accent-options/gen-accent-options.mjs`, `measure-logo-colours.mjs`, `tokens.json`; harnesses `rules_test`, t3a–t5, `acs.py`, `acs4.py`, `matrix.py`, `foot_m.py`, `shots4.py` |

Excluded, because v3 never used them:
- ux research, strategy and orchestration
- Impeccable, Figma and Stitch

## 3. Waves
| Wave | Focus | Tools |
|---|---|---|
| W1 | Visual identity (foundation) | VD, DS, AX, Scripts |
| W2 | IA and navigation | IA |
| W3 | Flows and interaction | IX |
| W4 | Parity (DESIGN §4) | IX |
| W5 | Forms and field-type logic | IX + harnesses |
| W6 | Layout and visual critique | FD, CR |
| W7 | Copy (pt-BR) | CP |
| W8 | Accessibility (WCAG 2.2 AA) | AX |
| W9 | Specs and process | HO, MudBlazor MCP |

The detailed check list for each wave is in the approved plan.

**How each wave runs**
- One fresh **sonnet** subagent per review wave, reporting only. This is logged in `.claude/exception-registry.md`.
- Its output goes to `findings/Wn-<slug>.md`.
- It returns a summary of at most 15 lines.

## 4. Findings template
Each wave file starts with a severity count table, followed by one row per finding:

| ID | Area | Measured evidence | Rule source | Severity | Proposed fix | Route |
|---|---|---|---|---|---|---|
| Wn-NN | … | screenshot path / measurement / `file:line` (never from memory) | manual §, skill ref file:line, or WCAG SC | Critical / Major / Minor | … | fix wave / Helder decision / conflict |

## 5. Conflict rule
- The brand manual v1.1 (`cross-cutting/visual-identity-manual-brand-guidelines/manual.md`) and the W1 verdicts outrank every later wave.
- When a later wave contradicts the manual, its finding goes on the list in § 7 for Helder as a **conflict**. It is never applied.

## 6. Fix loop
1. **Triage**
   - Critical and Major findings go to the next fix wave.
   - Minor findings are batched into a fix wave.
   - Decisions and conflicts go to § 7.
2. **Spec first.** Update DESIGN.md. The manual is shipped, so any change to it goes in its `changes/YYYY-MM-DD-<slug>/` folder.
3. **Fix**
   - One haiku `implementor` per fix wave, in worktree `task/prototype-v3-review-wN` (created from `develop`), followed by the `verifier`.
   - Fixes of 1 file and at most 5 lines go through `/pro-itf` instead.
4. **Merge** each fix wave into `develop` before the next review wave starts. W1 fixes land before W2.
5. **Gate for every fix wave**
   - `rules_test` and t3a–t5 green
   - `acs.py` 31/31 and `acs4.py` green
   - `matrix.py`: no overflow, 0 console errors, axe 0 serious/critical
   - the contrast script re-run after any token change
   - verifier PASS

## 7. Decisions for Helder
Running list. Each entry shows its ID, the question, the options, the reviewer's recommendation and the source finding.

_(empty)_
