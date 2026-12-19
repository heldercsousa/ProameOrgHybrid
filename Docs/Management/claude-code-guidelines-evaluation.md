# Claude Code guidelines: evaluation and decisions (2026-12-19)

Outcome of the task group in `claude-code-guidelines-tasks.md`. Official facts come from code.claude.com (checked 2026-12-19). Star counts are approximate.

## 1. Official baseline: what applies to PROAME

- **Memory files.** Claude Code loads `CLAUDE.md`, `.claude/rules/*.md` (with `paths:` they load only for matching files) and `@imports`. `AGENTS.md` is read natively only when there is no `CLAUDE.md`. `DESIGN.md` is not a native file; it is a convention from Claude Design and other agents. Decision: keep `CLAUDE.md`. Design constraints stay in the v5 `design.md` §3, which the `ui-visual` skill and the design gate point to. A root `DESIGN.md` would duplicate it.
- **Model.** Project `model` is `opus` (it was `sonnet`). `opusplan` would run execution on Sonnet, which breaks the Opus rule for design work.
- **Mode.** `permissions.defaultMode: "plan"` is valid in project settings and is now set. (`auto` and `bypassPermissions` are ignored in project settings.) Leave plan mode only to apply an approved plan.
- **Effort.** For 5.5 models, `effortLevel` in user settings is ignored. Use `/effort` or `CLAUDE_CODE_EFFORT_LEVEL`.
- **Enforcement.** The docs say CLAUDE.md is context, not enforcement; use PreToolUse hooks. Done in `.claude/scripts/design-gate.py` (section 5).
- **Hygiene.** Run `/doctor prompt-audit` for stale instructions and `/skill-doctor` for the context cost of skills.

## 2. Commands named in the request

| Command | Status | Verdict |
|---|---|---|
| `/plan` | Official | Use it; plan mode is now the default. |
| `/advisor` | Official, deprecated; ends 2027-01-05 for subscriptions | Do not adopt. The docs recommend one strong model. |
| `/code-review`, `/code-review ultra` | Official | Use `/code-review` for local review; `reviewer` stays for PROAME rules. |
| `/workflows`, `/loop`, `/goal`, `/simplify` | Official | Available when needed; nothing to install. |
| `/artifacts` | Official (plural) | `Artifact` stays denied in settings. |
| `/orchestrate`, `/spec`, `/implement`, `/reviewloop`, `/god`, L99 | Not official | Prompt-pack or plugin names. Our flow already covers them: spec in `Docs/Management/`, plan mode, `reviewer`. |

## 3. Current tools

| Tool | Verdict |
|---|---|
| Context7 MCP | Keep. MD3 and library docs; the design gate requires it before visual edits. |
| Microsoft Learn MCP | Keep. Official source for MAUI 10, .NET and Azure. |
| MudBlazor MCP (community mcbodge/MudMCP, local `dotnet run`, docs at 9.5.0) | Keep. No official alternative. Bump `--version` when the package version moves. |
| MAUI skills (vendored maui-*) | Keep, with the current on/off split. `maui-current-apis` stays on as a guardrail. |
| dotnet-skills vendored four (see `.claude/skills/VENDORED.md`) | Keep. `efcore-patterns` covers PostgreSQL/EF Core; there is no DB MCP by rule. |
| `design@anthropic-plugin-directory` (design-critique, design-system, accessibility-review) | Keep. Official and required by the gate. |
| `frontend-design` (official) | Keep for aesthetic direction. It is web/React-leaning, so MudBlazor + MD3 win on conflict. |
| `superpowers`, `ux@teslasoft` | Disabled in the project on 2026-12-19 (Helder's decision). Superpowers' process skills overlap with plan mode and our spec flow. The ux skills duplicate the design plugin. |
| `ui-visual` (local) | Keep. PROAME-specific; now states the consultation order the gate enforces. |
| Playwright MCP in `ui-verifier` | Replaced by `playwright-cli` (installed, 10.9.2) through the `playwright-cli` skill, as the 2026-12-18 rule prefers. |

## 4. Candidate tools (evaluated; none installed)

| Candidate | What it is | Verdict |
|---|---|---|
| vercel-labs/agent-skills, web-design-guidelines (36k, MIT) | 100+ web UI rules, React-oriented | Do not install. Its accessibility and form rules are already covered by `design:accessibility-review`. |
| emilkowalski/skills (67k, MIT) | ~25 animation skills, CSS/React | Do not install. The prototype defers motion (`prototype-fidelity`); revisit in the final UI. |
| UI/UX Pro Max (nextlevelbuilder, 166k, MIT) | Python search over style CSVs plus an npm CLI that writes files into the repo | Do not install. Has some M3 data but no Blazor; overlaps the catalog. |
| Taste-Skill (Leonxlnx, 46-86k) | Anti-"AI slop" frontend taste rules | Do not install. Overlaps `frontend-design`. Several unrelated projects share the name, and no "v2" could be identified. |
| Awesome Claude Design (VoltAgent, rohitg00) | A collection of brand DESIGN.md files | Reference only. PROAME has its own identity and catalog. |
| Design Motion Principles (kylezantos, small) | Motion review based on Kowalski, Krehel and Tompkins | Do not install, same reason as emilkowalski. |
| Impeccable (pbakaus, 128k, Apache-2.0) | 24 design commands; android/adaptive mode uses Material 3 | Most relevant, but it installs hooks, downloads a binary to `~/.impeccable/bin`, checks for updates daily and has opt-in telemetry. Tried and dropped 2026-12-19, see §4.1. |
| Higgsfield MCP | Paid AI image/video generation | Off-scope. |
| find-skills (vercel-labs/skills, `npx skills find/add`) | Installs skills from skills.sh | Do not install: it is a supply-chain path. The official route is the `/plugin` Discover tab with chosen marketplaces. |
| Obsidian (MCP servers and plugins) | Knowledge-graph view of notes | Low payoff for one developer. The memory server, `Docs/` and the handoff already cover it. Revisit if the docs grow past what search handles. |

Rule kept: install nothing third-party without review and Helder's go-ahead. Prefer official plugins.

### 4.1 Impeccable trial (2026-12-19): dropped

Its read-only detector ran in a throw-away worktree with telemetry off, on the catalog and on the rendered v5 pages at desktop and phone width. It found only minor typography advisories (single words left alone on the last line), plus padding warnings on the catalog's `file-chosen`, `tabs` and `desk` (worth a look in the UI patterns round), and false positives. Nothing the gate, the `design:*` skills and `ui-verifier` would miss. Helder dropped it; the worktree, the branch, `~/.impeccable` and its npx cache were removed.

## 5. Enforcement in place

- `design-gate.py`:
  - PostToolUse logs each required consultation for the session (catalog, v5 `design.md`, `ui-visual`, Context7, MudBlazor MCP, a `design:*` skill).
  - PreToolUse denies Write/Edit on prototype files and `Proame.UI` visual files (`.razor`, `.razor.css`, `.css`, `Theme/*.cs`) until all six are logged. The deny message lists what is missing.
  - SessionStart reminds when the model is not Opus. Hooks don't get the model on other events.
- Tests: `.claude/scripts/tests/test_design_gate.py`.
- Known limits:
  - The log lasts for the whole session id.
  - Confirmed live on 2026-12-19: an Edit on `catalog.html` was denied with the missing list, and running `ui-visual` through the Skill tool was logged.
  - Code-behind (`.razor.cs`) is not gated, so logic edits stay free.
  - Skills count only when run through the Skill tool; a slash command typed by Helder is not logged (the deny message says so).
  - A Grep that only names the catalog or `design.md` as its path counts as a consultation.
  - Not gated: head assets (`src/Proame.Web/wwwroot`, `src/Proame.App`) and edits made through Bash (`sed`, redirects).
  - `ui-verifier` preloads the user-level `playwright-cli` skill (`npm i -g @playwright/cli`; the skill ships in that package and must sit in `~/.claude/skills/playwright-cli`); a clone without it has no browser skill.

## 6. Agents and SDD

- `reviewer`: keep. Its checks (LGPD, business logic in services, no weakened tests) are PROAME-specific. The built-in `/code-review` is generic. `model: inherit` (2026-12-19): it runs on the model of the session that built the change, so Opus work gets an Opus review and Sonnet work a Sonnet review. `effort: medium` stays fixed. Cost is held down by when it runs: only after non-trivial features, never for small edits.
- `ui-verifier`: keep. Now uses `playwright-cli` through the skill instead of the Playwright MCP.
- SDD: the MyVocaList SDD theory files are not in this repo; `.claudeignore` pointed to a missing folder, and that line is removed. The flow in CLAUDE.md (interview, one spec, fresh session, reviewer) is enough. No official skill replaces it, and the built-in Plan agent covers the planning step.

## 7. Free-hand comparison

Item: the phone helper-label pattern (`v5-ui-patterns-issues.md` §2). Two new sessions, both plan-only, same prompt:

- G (gated): `claude` (Opus, plan mode from settings).
- F (free-hand): `claude --settings <file>`, where the file holds `{ "disableAllHooks": true }` (a file avoids PowerShell quoting problems), then `/model opus` and Shift+Tab to plan mode.
- Approve no edits. On a subscription `/cost` shows plan usage only, so tokens come from the session transcripts (`~/.claude/projects/...`).
- Compare: patterns respected from the catalog, siblings audited, MD3/MudBlazor/accessibility checks, tools consulted, tokens and cost.

Result (run 2026-12-19, both on Opus 5.5, both about 15 min). G was identified by its design-gate log, which F (hooks off) did not produce. Helder gave both sessions the same answers.

- **Tokens:** G had 14 turns, 8.4k output, 63k cache write, 1.05M cache read. F had 18 turns, 9.1k output, 55k cache write, 1.26M cache read. That is within about 15%, with F slightly higher. The gate adds no planning cost, because it only acts on edits.
- **Tools:** G used Context7 once and the MudBlazor MCP not at all. F used the MudBlazor MCP twice (its lookup failed) and Context7 not at all. Both read the catalog and asked about two decisions.
- **Quality:** F's plan was more complete. It covered all four phone fields (admin Contato gets the hint and the mask) and its check covered all four. G kept admin Contato's placeholder with no hint, which breaks its own "every phone field" rule. G was leaner (it removes the unused `hint` slot) and more thorough on doc bookkeeping. Both held the catalog-first order and the predecessor gate.
- **Verdict:** the gate neither costs nor improves planning. Its value is at edit time, where it forces the catalog, MD3 and MudBlazor checks before visual changes. Keep it. With one run, the quality gap is normal run-to-run variance, not an effect of the gate. Plan review, not the gate, is what catches gaps like G's admin Contato miss.
- **Open for the UI patterns round:** whether masked fields (phone, CPF, NIS, CEP) may carry a format placeholder. G allows it, F forbids it. Recommendation: forbid it; the mask shows the format.

## Sources

code.claude.com/docs/en/memory, settings-reference, model-config, permission-modes, sub-agents, hooks, commands, advisor, workflows, skills, output-styles, plugins/install. GitHub: vercel-labs/agent-skills, vercel-labs/skills, emilkowalski/skills, nextlevelbuilder/ui-ux-pro-max-skill, pbakaus/impeccable, Leonxlnx/taste-skill, kylezantos/design-motion-principles, VoltAgent/awesome-claude-design, VoltAgent/awesome-design-md, rohitg00/awesome-claude-design. mcp.higgsfield.ai.
