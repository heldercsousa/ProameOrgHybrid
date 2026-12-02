# Task log: prototype v3 deep review

### Checkpoint
- **Step:** W1 review is done (0 Critical, 1 Major, 10 Minor, 2 decisions). Decisions D1–D7 are in design.md §7.
  - The skill-pass subagent was dispatched because the W1 reviewer didn't invoke the VD, DS or AX skills.
  - Next: triage the skill pass, then the W1 fix wave in `task/prototype-v3-review-w1`.
- **Context manifest:**
  - `design.md` (this folder)
  - `findings/INDEX.md`
  - `cross-cutting/visual-identity-manual-brand-guidelines/manual.md`
  - `Docs/Benchmark/prototype/v3/DESIGN.md`
  - `Docs/Benchmark/prototype/v3/styles.css` (token block)
- **Updated:** 2026-12-02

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
