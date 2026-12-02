# Task log: prototype v3 deep review

### Checkpoint
- **Step:** W2 review done and triaged (W2-ia-navigation.md, DESIGN §2.4 + §5.9, D10). Next: W2 fix wave as three ITFs in worktree `task/prototype-v3-review-w2` (styles.css W2-01, admin-shell.js W2-04, app.js W2-05), then gate, verifier, merge; then W3.
- **Context manifest:**
  - `design.md` (this folder)
  - `findings/INDEX.md`, `findings/W2-ia-navigation.md`
  - `Docs/Benchmark/prototype/v3/DESIGN.md` (§2.4, §5.9)
  - `Docs/Benchmark/prototype/v3/styles.css` (rail, FAB)
  - `Docs/Benchmark/prototype/v3/admin-shell.js` (rail items)
  - `Docs/Benchmark/prototype/v3/app.js` (syncTitle)
- **Updated:** 2026-12-02

## Task: W2 triage (orchestrator)
Checked in source:
- W2-07 is a false positive: `index.html:54`, `styles.css:202-203`.
- W2-04: the S18 page already gates editing (`pages-admin-system.js:623`), so only the label changes.
- W2-03: the F4 gate stores `returnTo` (`app.js:533`) and S09 returns to it (`pages-admin.js:110`), so this is closed.

## Task: W1 fix wave (implementor haiku, worktree `task/prototype-v3-review-w1`)
### Changed files
- `Docs/Benchmark/prototype/v3/styles.css`: W1-01 footer logo-light in dark, W1-05/06/07/08/09/14/15/16/17/18 per DESIGN §5.8 (8316e18); `.lead` 60ch and `.col-read` 65ch restored (ITF 9010e86)
- `Docs/Benchmark/prototype/v3/app.js`: footer renders both logo variants (W1-01)
- `Docs/Benchmark/prototype/v3/pages-public.js`: "Sua oferta" h2 gets `sub-heading` (W1-09)

### Deviations (accepted)
- Extra z tokens `--z-badge`, `--z-menu`, `--z-skip`: literal z-index values existed outside the §5.8 list, and the rule's intent is no literal z-index.
- Global `p { max-width: 70ch }`, as well as `.prose`, `.edital-row > div` and `.col-read`: a cap only. The implementor widened `.lead`/`.col-read` and ITF 9010e86 reverted that.
- The `.copy-btn` `::before` 48 px hack and its −8 px margin are removed, because the button itself is now 48×48 (W1-15).

ITF: W1-05 — Docs/Benchmark/prototype/v3/styles.css — root cause: `.sim-banner p` and `.sim-icon` kept literal font-sizes (verifier FAIL) — expected 2 line(s).

### Verification evidence
Worktree served on :8777, harness copies in `S/review/w1gate/`.

| Harness | Result |
|---|---|
| rules_test | 141/141 |
| t3a / t3b | 27/27 · 30/30 |
| t4a / t4a_fix / t4b | 20/20 · 19/19 · 111/111 |
| t5 | 16/16 |
| acs4 / acs | 11/11 · 31/31 |
| t1_footer | ALL PASS. Check 1b was updated to W1-15 (48×48 button, 24 px icon, no `::before`) in `S/r4/t1_footer.py`; the old round-1 rule (40 px + `::before` 48) is superseded by DESIGN §5.8. |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |
| chip contrast (W1-06) | `--ink-2` on `--surface`: 8.06 light, 9.63 dark. No colour token changed, so the generator was not re-run. |
| matrix.py after ITF fb2f5bf | 132 combos: overflow 0, errors 0, axe serious/critical 0 |

Verifier on `task/prototype-v3-review-w1`: **FAIL**, with one blocker. W1-05: `.sim-banner p` (0.875rem) and `.sim-icon` (0.8125rem) still had literal font-sizes. Everything else passed:
- W1-01, 06–09 and 14–19;
- no literal z-index;
- `.chip-accent` removed;
- the 60ch and 65ch measures;
- no files outside v3.

ITF fb2f5bf changed both to `var(--fs-caption)`. A grep afterwards found no literal type values after the token block. Merge a14fdec (no-ff).

## Task: W0 baseline and round-4 closure (orchestrator)
### Changed files
- `cross-cutting/prototype-v3-round-4-footer-and-field-types/task-log.md`: T6 closure entry and T5 SHA (commits 261bd1c, db18865)
- `Docs/Management/BACKLOG.md`, `backlog-archive/BACKLOG-ARCHIVE-2026-12.md`, round-4 `README.md`: round 4 set to ✅ Done (6f1351b)
- this folder: `README.md`, `design.md`, `task-log.md`, `findings/INDEX.md`; `Proame.sln`

### Verification evidence
Regression run on c83b07f:

| Harness | Result |
|---|---|
| rules_test | 141/141 |
| t3a | 27/27 |
| t3b | 30/30 |
| t4a | 20/20 |
| t4a_fix | 19/19 |
| t4b | 111/111 |
| t5 | 16/16 |
| t1_footer | ALL PASS |
| acs4 (rewritten) | 11/11 |
| acs | 31/31 |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |

Verifier on `task/prototype-v3-round4`: **PASS**, with 3 Low notes:
- the T5 SHA was missing (fixed in db18865);
- the T6 Changed files list only the ITFs (the earlier tasks list the rest, so the log is valid);
- the nowrap deviation (already recorded in design.md:42).

Merge 53859f9 (no-ff). The task-log conflict was resolved in favour of the branch version. main was then fast-forwarded to develop.

### Notes carried to W9 (process audit)
- `python .claude/scripts/sln_nest.py --dry-run` raises "Docs entry set changed". The cause is not new: HEAD fails the same way (145 → 146). `misplaced()` lists 19 `Docs\Benchmark\prototype\v3\*` entries, and re-placing them would create a duplicate. This review's new files are registered correctly by the hook.
- The exception-registry row for sonnet review subagents was added on 2026-12-02.
- The W1 reviewer skipped the locked skills because `ux:*` was not in its skill list. Fix: from now on, briefs give the on-disk `SKILL.md` path (design.md §2) and require one line per skill saying it was "invoked/read".
- The W2 reviewer said it skimmed `references/examples.md` and parts of the other IA references. From W3 on, briefs require a full read of each listed reference file, plus one "read:" line per file in the findings.

ITF: W2-01 — Docs/Benchmark/prototype/v3/styles.css — root cause: `.rail-inner` has no bottom padding, so the fixed Protótipo button covers the Ajuda and Novidades rail links at 1280×800 — expected 1 line(s).
ITF: W2-04 — Docs/Benchmark/prototype/v3/admin-shell.js — root cause: rail label "Configurações (Root)" differs from the S18 h1 and implies non-Root admins have no access — expected 1 line(s).
ITF: W2-05 — Docs/Benchmark/prototype/v3/app.js — root cause: syncTitle gives admin routes no area cue — expected 2 line(s).
ITF: W2-01b — Docs/Benchmark/prototype/v3/styles.css — root cause: the 100vh rail starts below the 64 px app bar, so 964b4fc's padding left Novidades under the Protótipo button (probe: link bottom 768, button top 736) — expected 1 line(s).
