# Task log archive 2026-12 - Task log: prototype v3 deep review

Closed entries rotated out of `task-log.md`. Text is unchanged.

## Task: decisions D1–D24 applied (implementors haiku, worktree `task/prototype-v3-decisions`) — Done
### Changed files
- `Docs/Benchmark/prototype/v3/app.js`, `index.html`, `styles.css`, `data.js`, `pages-admin-inbox.js`, `pages-public.js`: D1, D2, D3, D5, D11, D13, D14, D17 (consentVersion 4), D18, D19 per DESIGN §13 (ec00c83, f89da32, b625f7a ITF)
### Verification
- Harnesses: rules_test 141/141, t3a 27/27, t3b 30/30, t4a 20/20, t4a_fix 19/19, t4b 111/111, t5 16/16, acs 31/31, acs4 11/11.
- matrix.py 132 combinations and 360 px matrix 44 combinations: 0 overflow, 0 console errors, axe 0 serious/critical. Root font 17 px at 360 px; h1 renders Source Serif 4; admin h1 30 px and card padding 16 px.
- Verifier (haiku): all rows PASS. Waived: demo photo placeholder hex in `data.js` (seed data, same pattern as the existing placeholders; not component styling).
- Harness drift (also fails on develop before this item): `acs.py` error selector lacks `.error-msg`; `rules_test` expects the pre-W7 NIS label. Patched in the scratch copies only; the real harness files still need updating.
- Open: D17 wording needs PROAME's lawyer before release.

## Task: W8 fix wave (implementor haiku, worktree `task/prototype-v3-review-w8`) — Done
### Changed files
- `Docs/Benchmark/prototype/v3/app.js`, `forms.js`, `pages-public.js`, `pages-admin-projects.js`, `styles.css`: W8-01, 03–09 (toast persistence and close, error summary as a labelled group with focus, radiogroup aria-required/aria-invalid, `street-address` autocomplete, S04 h2), per DESIGN §5.14
- `index.html`: `#toast` live region no longer `hidden` (W8-02)

### Commits
- 9bd7e86: implementor; W8-01..09
- 9737522: ITF; W8-02 `hidden` removed, a verifier mismatch
- 2c860ce: merge into develop

### Verification evidence
- Gate on merged develop (:8777): rules_test 186/186 · t3a 27 · t3b 30 · t4a 20 · t4a_fix 19 · t4b 111 · t5 16 · acs4 11/11 · t1_footer ALL PASS · acs 31/31 · matrix overflow 0, console errors 0, axe 44 pages serious/critical 0.
- W8 probe (`S/review/w8/probe.py`): 15/15, including axe any-impact 0 on `#/`, `#/projetos`, `#/projeto/p-danca`, `#/colaborar`.
- **Harness update:** `acs.py` error selector adds `#form-summary`; W8 removed `role=alert` from the summary by spec, so only the harness was out of date.

### Verifier (haiku)
- **Verdict:** FAIL, with 1 mismatch (W8-02, fixed in 9737522). Warning carried to W9: action toasts stay open only because current callers pass `ms = 0`.

## Task: W8 triage (orchestrator)
- 0 Critical, 2 Major, 7 Minor. Fix wave: W8-01..09 (DESIGN §5.14). No Helder decisions, no conflict with the manual.

## Task: W7 fix wave (implementor haiku, worktree `task/prototype-v3-review-w7`) — Done
### Changed files
- `Docs/Benchmark/prototype/v3/app.js`: `errorSummary` takes an optional heading
- `forms.js`: `bindSubmit` passes the heading on
- `data.js`, `field-rules.js`, `pages-public.js`, `pages-admin.js`, `pages-admin-projects.js`, `pages-admin-system.js`: the W7 strings in DESIGN §5.13

### Commits
- d9348f1: implementor; W7-01, 02, 04, 05, 07–13
- 0790644: ITF; the admin heading on pages-summary and cfg-summary
- 66bb525: ITF; the W7-10 sentence, a verifier mismatch

### Verification evidence
- Gate run against w7 on :8777:

  | Harness | Result |
  |---|---|
  | rules_test | 186/186 |
  | t3a | 27 |
  | t3b | 30 |
  | t4a | 20 |
  | t4a_fix | 19 |
  | t4b | 111 |
  | t5 | 16 |
  | acs4 | 11/11 |
  | acs | 31/31 |
  | t1_footer | ALL PASS |
  | matrix | overflow 0, console errors 0, axe serious/critical 0 |

- **Harness update:** `rules_test` line 22 now expects "Número NIS (CadÚnico)". The W7-05 spec changed this label, so the code was right and only the harness was out of date.
- After 66bb525, t5, acs4, acs and matrix were re-run and are still green.

### Verifier (haiku)
- **Verdict:** FAIL, with 1 mismatch (W7-10, fixed in 66bb525) and 1 ambiguity.
- **Ambiguity (accepted):** W7-04 says "dialog title", but W7-02 fixes the exact publish-dialog title "Publicar a versão {N} do termo?". The more specific row wins.
- **Checked unchanged:** consent text (D17), the "oferta" labels (D18) and the CSV toast (D19).

## Task: W7 triage (orchestrator)
- 0 Critical, 3 Major, 11 Minor. Fix wave: W7-01, 02 (Major), 04, 05, 07–13 (exact strings in DESIGN §5.13).
- Helder decisions: W7-03 consent wording → D17; W7-06 "oferta" vs "colaboração" → D18; W7-14 CSV warning → D19; W7-12 one vs two Roots → D20 (help aligned to the enforced rule meanwhile).
- No conflict with the manual.

## Task: W6 fix wave (implementor haiku, worktree `task/prototype-v3-review-w6`)
### Changed files
- `Docs/Benchmark/prototype/v3/styles.css`: section h1 gap `--s4` (W6-05); hero h1 `text-wrap:balance`, subtitle `--s3` (W6-06); equal hero padding `--s7`/`--s8` from 960 (W6-07); footer-meta divider inset to content width (W6-08); FAB clearance moved into the footer surface (W6-10); full-width `.alert-info` and medium-width name stack on S06 (W6-11); full-height admin rail with sticky inner (W6-12) (4f55701)

### Verification evidence
| Check | Result |
|---|---|
| W6-04 email dd | 2 lines → 1 at 768 and 1280 (the rule was already met by existing `minmax(0,1fr)`; no new hunk) |
| W6-07 hero padding | 48/32 → 48/48 at 390/768; 64/64 at 1280 |
| W6-08 divider | 40..1240 → 64..1216 at 1280 |
| W6-10 cream stripe | 80 px → 0 |
| W6-11 alert width | 557 → 1102 px at 1280 |
| W6-12 rail | 64..964 → 64..1209.6 at 1280 |
| Gate | rules_test 186 · t3a 27 · t3b 30 · t4a 20 · t4a_fix 19 · t4b 111 · t5 16 · acs4 11 · acs 31 · t1_footer ALL PASS · matrix overflow 0, errors 0, axe serious/critical 0 |

Verifier: **PASS** (scope styles.css only, token vars only, no hex). Merged into develop as 4f55701 (fast-forward).

**Not changed**
- W6-03: the 52 px offset is `.alert-info` internal padding plus the icon; the box already sits on the h1 edge. Goes to Helder as D16.
- W6-09: not reproduced (all footer contact rows 68 px, same offset).
- W6-12 stray table underline and 1 px h1 offset: not reproduced by measurement; reopen only with a screenshot.

## Task: W6 triage (orchestrator)
- 12 Minor findings, 0 Critical/Major. W6-01 and W6-02 (admin density, code vs DESIGN §6.1) go to Helder as D14; W6-03..12 go to one fix wave.
- W6-05 and W6-07 apply the reviewer's "unify" option (DESIGN §5.12); D15 lets Helder revert to per-page rhythm.
- Not reproduced: G1 h1 misalignment and the "+8 px footer copy row" (all rows 68 px; covered by W6-09).
- Process note for W9: the W6 reviewer read the manual and styles.css only partially.

## Task: W5 fix wave (implementor haiku, worktree `task/prototype-v3-review-w5`)
### Changed files
- `Docs/Benchmark/prototype/v3/field-rules.js`: `parseNumber` treats a single "." with 1–2 trailing digits as the decimal point in decimal/money (W5-01); the C-18 magnitude cap (W5-03); the C-19 non-finite min/max guard (W5-04); trimmed minLength (W5-05); month 1–12 in `isRealDate` (W5-06); C-17 suppresses C-2 and C-1 suppresses C-8 (W5-07) (b73bd8c)
- `Docs/Benchmark/prototype/v3/forms.js`: `normalizePaste` and a paste handler for decimal/money (W5-02); whitespace-only text counts as empty (W5-05) (b73bd8c)

### Verification evidence
| Check | Result |
|---|---|
| rules_test | 186/186 (141 original cases unchanged; 45 new W5 cases) |
| t3a / t3b | 27/27 · 30/30 |
| t4a / t4a_fix / t4b / t5 | 20/20 · 19/19 · 111/111 · 16/16 |
| acs4 / acs / t1_footer | 11/11 · 31/31 · ALL PASS |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |
| Paste | "1,234.56" and "1.234,56" both normalise to "1234,56" |

Verifier: **PASS**, with no blockers and no warnings. Merge bb30485 (no-ff).

**Deviations and notes**
- The non-finite guard uses the new code C-19. DESIGN §5.11 W5-04 now names it.
- Live typing: "12." shows "12,", and typed "1.234" reads as 1,23. This follows W5-01.
- A bulk insert or autofill of "1,234.56" without a paste event still reads as 1,23. This is outside §5.11 and is deferred as a Minor note to W8.
- The formatLive lines of `S/review/w5/adversarial.py` are not valid evidence, because the harness calls formatLive with the wrong signature. This is a process note for W9.

## Task: W5 triage (orchestrator)
- All 7 findings (2 Major, 4 Minor, 1 Polish) go to one fix wave; none conflicts with the brand manual and none needs Helder.
- Spec first: DESIGN §5.11 adds the rules ("." as decimal point, paste normalisation, magnitude cap C-18, finite-number guard, trimmed min length, month 1–12, one message per problem).
- The fix spans `field-rules.js` and `forms.js` (over 5 lines), so it goes to a haiku implementor, not ITF.

## Task: W4 fix wave (orchestrator, ITF lane, worktree `task/prototype-v3-review-w4`)
### Changed files
- `Docs/Benchmark/prototype/v3/app.js`: the footer base bar shows "Protótipo com dados fictícios" (W4-03); the Instagram/YouTube links get the sr-only "(abre em nova aba)" (W4-04) (376fa0e)

### Verification evidence
| Check | Result |
|---|---|
| rules_test / t3a / t3b | 141/141 · 27/27 · 30/30 |
| t4a / t4a_fix / t4b / t5 | 20/20 · 19/19 · 111/111 · 16/16 |
| acs4 / acs / t1_footer | 11/11 · 31/31 · ALL PASS |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |
| `S/review/w4g/probe.py` | 8/8 at 390 and 1280: base-bar note present; both social links have the sr-only suffix; no overflow; 0 errors |

Verifier: **PASS**. It raised two warnings, both rejected. (1) The line count: ITF counts modified lines, as in W1 and W2, and Guard 3 accepted 3. (2) The trailer, which is the session's required attribution. Merge b889eae (no-ff).

## Task: W4 triage (orchestrator)
- W4-01, 02, 05, 06 are spec-only: DESIGN §4 gets a v3.1 status note (the v3.0 columns stay as history), X06 is marked superseded by §10.1, X24 is recounted, and the copy table is updated.
- W4-03 (Major): the base bar must show "Protótipo com dados fictícios" (DESIGN §2.4), so it goes to the fix wave. Its position beyond the base bar goes to Helder as D12.
- W4-04 goes to the fix wave. W4-05 (the demo threshold) goes to Helder as D13.
- Process note for W9: the W4 reviewer did not read `artifacts.md` in full and did not open `emerging.md` or `examples.md`, despite the brief.

## Task: W3 fix wave (implementor haiku, worktree `task/prototype-v3-review-w3`)
### Changed files
- `Docs/Benchmark/prototype/v3/pages-public.js`: profileOther and contributionOther are kept (W3-01); the edital link uses `<a download>` (W3-05) (e74bc81)
- `Docs/Benchmark/prototype/v3/pages-admin-inbox.js`: S15 shows "Outro: <text>" (W3-01); the S14 h2 gets `tabindex="-1"` and focus on open (W3-06) (e74bc81)
- `Docs/Benchmark/prototype/v3/pages-admin-projects.js`: removePhoto announces "Foto removida." with Desfazer (W3-04, e74bc81); the undo stack persists until Salvar, with a stale-draft guard (0189321)
- `Docs/Benchmark/prototype/v3/app.js`: `notify` sets no hide timer when ms is 0, and `toast` defaults to 5000 (0189321)
- `Docs/Benchmark/prototype/v3/styles.css`: `.toast .toast-action` (W3-04) (e74bc81)

### Deviations (accepted)
- A local `notifyWithUndo` helper in `pages-admin-projects.js` instead of a shared toast-action API. The prototype has only one undo caller.

### Verification evidence
| Check | Result |
|---|---|
| rules_test / t3a / t3b | 141/141 · 27/27 · 30/30 |
| t4a / t4a_fix / t4b / t5 | 20/20 · 19/19 · 111/111 · 16/16 |
| acs4 / acs / t1_footer | 11/11 · 31/31 · ALL PASS |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |
| `S/review/w3g/probe.py` | 7/7: S15 "Outro: Voluntaria W3" with the text escaped; toast "Foto removida." + Desfazer at 16.38 contrast, 48 px; undo restores; 0 errors |
| `S/review/w3g/probe2.py` | 7/7: 2 photos removed; the toast is still visible after 6.5 s; the first undo restores one and keeps Desfazer; the second restores all and drops the action; the plain toast auto-hides; 0 errors |

Verifier on e74bc81: **FAIL**, with one blocker. W3-04 undo lasted only 5 s, against "restorable until Salvar". Fixed in 0189321.
Verifier re-run on 0189321: **PASS**. Its warning: a plain toast from another caller (e.g. copy-fields, `pages-admin-projects.js:653`) replaces the persistent Desfazer toast, leaving the pending removals unrestorable until Salvar. **Deferred to W8**, which already reviews the persistent toast (WCAG 2.2.1, content overlap). Merge 956fcd6 (no-ff).

## Task: W3 triage (orchestrator)
- W3-03 is closed as a probe artefact. The harness `go()` reloads the page, which clears the in-memory gate. Setting `location.hash` in-app returns to `#/admin/editais` correctly.
- W3-02 (S15 Ofertas is read-only) goes to Helder as D11. DESIGN does not specify a status or detail view for it.
- W3-01, 04, 05 and 06 are specified in DESIGN §5.10 and go to the fix wave.

## Task: W2 fix wave (orchestrator, ITF lane, worktree `task/prototype-v3-review-w2`)
### Changed files
- `Docs/Benchmark/prototype/v3/styles.css`: `.rail-inner` bottom padding (W2-01 964b4fc, corrected by W2-01b 88f49df)
- `Docs/Benchmark/prototype/v3/admin-shell.js`: rail label "Configurações" (W2-04 e524556)
- `Docs/Benchmark/prototype/v3/app.js`: syncTitle adds " · Administração" on admin routes (W2-05 a23f5d6)

### Verification evidence
| Check | Result |
|---|---|
| rules_test / t3a / t3b | 141/141 · 27/27 · 30/30 |
| t4a / t4a_fix / t4b / t5 | 20/20 · 19/19 · 111/111 · 16/16 |
| acs4 / acs / t1_footer | 11/11 · 31/31 · ALL PASS |
| matrix.py | 132 combos: overflow 0, errors 0, axe serious/critical 0 |
| Rail probe | 1280×800 and 960×800, window scroll 0/144: Novidades bottom 704/560 vs Protótipo top 736, no overlap. The first fix (964b4fc) still overlapped by 32 px because the 100vh rail starts below the 64 px app bar, hence W2-01b. |
| Title / label | "PROAME – Inscrições · Administração (v3)"; rail shows "Configurações" |

Verifier: **PASS**. Its open item was file scope; `git diff --name-only` shows only the 3 v3 files. It also flagged the commit trailer, which is wrong: that is the session's required attribution. Merge 567cef8 (no-ff).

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
ITF: W4-03/04 — Docs/Benchmark/prototype/v3/app.js — root cause: the footer base bar omits "Protótipo com dados fictícios" (DESIGN §2.4), and the Instagram/YouTube `_blank` links lack the sr-only "(abre em nova aba)" — expected 3 line(s).

ITF: W8-02 — Docs/Benchmark/prototype/v3/index.html — root cause: #toast live region carries the hidden attribute, so the first announcement can be lost — expected 1 line(s).

## Task: W9 specs and process review (sonnet, HO + MudBlazor MCP) — Done
### Changed files
- `findings/W9-specs-process.md` (0 Critical, 4 Major, 14 Minor), `findings/INDEX.md`, `design.md` §7 (D21–D24)
- `Docs/Benchmark/prototype/v3/DESIGN.md`: toast 5 s + pause + live region, W7-04 title scope, W8-01 action toast persistent (W9-06), mask row `MudTextField Mask`, Toasts row note (W9-16), §6.1 D14 note
- `Docs/Benchmark/prototype/v3/HANDOFF.md`: MudBlazor 9.14.0 + MCP caveat, chip `SelectedColor`, ErrorSummary group, radio row, screen-reader gate, new §0 deep-review rules
- `Proame.sln`: duplicate round-3 task-log entry removed (W9-12)
- Round-4 `task-log.md` Checkpoint closed (W9-11)

ITF: W9-06 — Docs/Benchmark/prototype/v3/app.js — root cause: notify() keeps the caller duration for action toasts, so an action toast can auto-hide (DESIGN W8-01) — expected 1 line(s).

### W9 verification evidence
- 75ffdcb: ITF W9-06 (`app.js:103`); fast-forwarded into develop.
- Gate on develop (:8777): rules_test 186/186 · t3a 27 · t3b 30 · t4a 20 · t4a_fix 19 · t4b 111 · t5 16 · acs4 11/11 · t1_footer ALL PASS · acs 31/31 · matrix overflow 0, errors 0, axe 44 pages serious/critical 0 · W8 probe 15/15.
- W9-06 probe (`S/review/w9probe.py`): action toast (1000 ms passed) still shown at 2.5 s; plain toast hidden at 2.5 s. Red run not done (Minor, regression test optional).
