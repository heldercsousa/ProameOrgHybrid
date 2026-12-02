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

The `ux:*` skills (VD, IA, IX) don't show up in this session's skill list, but the plugin is installed. Review subagents therefore **Read** them directly:
- `SKILL.md` plus `references/*.md`
- under `~/.claude/plugins/cache/teslasoft-skills/ux/1.0.0/skills/<skill>/`

It is the same source, so this is not a substitute tool. The `design:*` skills are invoked normally.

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

| ID | Question | Options | Recommendation | Source |
|---|---|---|---|---|
| D1 | Which accent ships? | A calm purple · B blue-violet (current default) · C warm, fill only | **B**: it works as both text and fill, and it carries no flag-colour reading. The accent is under 1 % of pixels, so the risk is low. | W1-12, manual §11 #1, #5 |
| D2 | Which heading font? | A Fraunces (warmer) · B Source Serif 4 (sober) | **B**, unless a read-aloud test with NGO readers favours A | W1-13, manual §11 #2, #6 |
| D3 | Minimum logo size | raise to 120 px wide (now 107 px) · lower the manual minimum after a real-phone test | **120 px** | W1-02, manual §11 #4 |
| D4 | 60-30-10 rule (measured about 94 / 5 / 0.2) | restate manual §3.2 as measured guidance · add brand bands or imagery | **Restate**; don't add colour just to hit a ratio | W1-03, manual §11 #3 |
| D5 | Body text on phones | 17 px (`html{font-size:106.25%}` below 600 px) · keep 16 px | **17 px**, with a 360 px overflow re-check | W1-04, manual §11 #7 |
| D6 (conflict, docs) | The manual §4.1 label says "1.25", but its table steps are about 1.2–1.25 | relabel as "rounded steps" · change the table | **Relabel** in a manual `changes/` note. No code change. | W1-10 |
| D7 | What is the source of the non-colour tokens? | extend the generator and `tokens.json` (spacing, shape, motion, focus, accent states) · declare DESIGN.md §5 the source | **DESIGN.md §5** for the prototype; generator scope goes to the real build | W1-11 |

| D8 | Token names mix three naming schemes | document the mapping in DESIGN.md §5 · rename them | **Document**; renaming them is churn with no user gain | W1-19 |
| D9 (conflict, no action) | VD recommends a 1.333 type scale and an OKLCH primitive ramp | — | The manual v1.1 scale, hex values and M3 roles win (§5) | W1-20, W1-21 |
| D10 | S22 "Testar acessibilidade" is reachable only from the Protótipo panel | keep it in the panel · add a footer link | **Keep in the panel**: S22 is a prototype-only tool for the stakeholder, and the panel is where prototype tools live (low impact) | W2-06 |
| D11 | S15 Ofertas is read-only: no status change and no detail view, unlike S14 Inscrições | keep read-only · add status + detail like S14 | **Add status + detail like S14**: CLAUDE.md says the admin reviews offers, and the S14 pattern already exists (medium impact; the prototype stays read-only until decided) | W3-02 |
| D12 | Position of the "dados fictícios" note (X15) | base bar only (DESIGN §2.4, applied in W4) · also a banner on the form pages | **Base bar only**: forms already say "Nada é enviado" in the Protótipo panel, and a banner adds noise; revisit if stakeholders miss it (low impact) | W4-03 |
| D14 (W6-D1) | Admin density: the code uses h1 44 px and card padding 24, while DESIGN §6.1 says h1 at `--fs-h3` and card padding `--s4` (16) | change the code to §6.1 · amend §6.1 to match the code | **Change the code to §6.1**: the "Operate" mode exists so the title doesn't dominate and more fits on screen; the manual is silent (low impact) | W6-01, W6-02 |
| D15 (W6-D2) | Hero gap and padding: per-page rhythm or one token set | keep the unified values applied in W6 (DESIGN §5.12) · revert to per-page rhythm | **Keep unified**: the measured drift (0/12/16/32 px) had no intent behind it (low impact) | W6-05, W6-07 |
| D13 | S04 filters stay hidden with the 3 seed projects because `settings.filterThreshold` defaults to 7 | keep 7 (real behaviour) · lower the demo threshold so Helder sees the filters | **Keep 7, add more seed projects or a Protótipo toggle**: the threshold is the real rule, and the demo should show it working (low impact) | W4-05 |
| D16 | Configurações: the info box text starts 52 px right of the h1 because of the box's inner padding and icon; the box itself is aligned | keep the inset (MudAlert default) · drop the inset so the text aligns with the h1 | **Keep the inset**: the box edge is aligned, and MudAlert renders the same padding and icon (low impact) | W6-03 |
| D17 | Consent checkbox text (legal wording): today it uses legal register, omits CadÚnico and the right to withdraw | keep the current text · use "Concordo que o PROAME use meus dados (nome, endereço, telefone, e-mail e número do CadÚnico) só para organizar a minha inscrição e falar comigo. Posso pedir a remoção a qualquer momento." | **The plain text**, with PROAME's lawyer confirming the final wording (high impact: LGPD consent) | W7-03 |
| D18 | Public collaborator form says "oferta" ("Sua oferta", "Enviar oferta") | keep "oferta" · public side "Como você quer colaborar" / "Enviar minha colaboração" / "Recebemos a sua colaboração.", admin keeps "Ofertas" | **Use "colaboração" publicly**: "oferta" reads as a sale to low-literacy visitors (low impact) | W7-06 |
| D19 | CSV download toast "Arquivo gerado: {nome}" hides the privacy consequence | keep · "Arquivo baixado: {nome}. Ele tem dados pessoais completos. Guarde com cuidado e não compartilhe." | **The warning text** (low impact, LGPD-positive) | W7-14 |
| D20 | Root rule: the system enforces at least one active Root; the old help said two | one Root (help aligned in W7, DESIGN §5.13) · two Roots (change the enforced rule and its message) | **One**, as enforced; two only if PROAME wants a backup Root (low impact) | W7-12 |

| D21 | The MudBlazor MCP serves 9.5.0, but the manifest pins 9.14.0 (`Directory.Packages.props:13`) | re-point the MCP to 9.14.0 · verify each mapped API by compiling against 9.14.0 in the real build | **Verify by compile** at the first `src/` task, and re-point the MCP when a 9.14 index exists (low impact: the mapped APIs exist in both) | W9-02, W9-15 |
| D22 | Rounds 1–2 lack a Checkpoint, verifier run, AC matrix or tool-order line | retro-fill them · accept them as historic, since this review re-checked every area | **Accept as historic**: the deep review re-measured all of it, and retro-filling adds no evidence (low impact) | W9-10, W9-11, W9-13 |
| D23 | No real screen reader has tested the prototype; W8 announcement findings are DOM-based | add a pre-release NVDA + VoiceOver + TalkBack gate in the real build · accept DOM checks | **Add the gate** in the real build (HANDOFF line 129) (medium impact: low-literacy and blind users) | W9-17 |
| D24 | The W4 and W6 reviewers read some skill references partially | re-run those waves · accept, since later briefs fixed the reading rule and W7–W9 found no gap they would have caught | **Accept** (low impact) | W9-18 |
**Decided (Helder, 2026-12-02):** every row D1–D24 takes the recommended option. Applied in backlog item `prototype-v3-decisions-d1-d24-applied`; the prototype mapping is in `Docs/Benchmark/prototype/v3/DESIGN.md` §13 and the manual notes in `visual-identity-manual-brand-guidelines/changes/2026-12-02-deep-review-decisions/`. D17's final wording still needs confirmation by PROAME's lawyer.

The `?acento=` and `?fonte=` switches stay in the prototype as preview-only alternatives; the defaults are now B (accent) and Source Serif 4 (headings).
