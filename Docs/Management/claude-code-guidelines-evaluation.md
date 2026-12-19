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
| Impeccable (pbakaus, 128k, Apache-2.0) | 24 design commands; android/adaptive mode uses Material 3 | Most relevant, but it installs hooks, downloads a binary to `~/.impeccable/bin`, checks for updates daily and has opt-in telemetry. Trial 2026-12-19, see §4.1. Recommendation: do not keep. |
| Higgsfield MCP | Paid AI image/video generation | Off-scope. |
| find-skills (vercel-labs/skills, `npx skills find/add`) | Installs skills from skills.sh | Do not install: it is a supply-chain path. The official route is the `/plugin` Discover tab with chosen marketplaces. |
| Obsidian (MCP servers and plugins) | Knowledge-graph view of notes | Low payoff for one developer. The memory server, `Docs/` and the handoff already cover it. Revisit if the docs grow past what search handles. |

Rule kept: install nothing third-party without review and Helder's go-ahead. Prefer official plugins.

### 4.1 Impeccable trial (2026-12-19)

- Isolation: git worktree `../Proame-impeccable-trial` on branch `trial/impeccable` (never merged). `npx impeccable detect` only, with no skill install, no hooks, `DO_NOT_TRACK=1` and `IMPECCABLE_NO_UPDATE_CHECK=1`. The worktree stayed clean. Global footprint: `~/.impeccable` (26.9 MB: engine, browser slots, config) plus the npx cache.
- Static scan of `v5/` found nothing, because the pages are rendered by JS. Scan of `catalog.html`, 7 warnings:
  - cramped padding: `file-chosen` (line 1127), the `tabs` bottom border (1597, 1649), `desk` (1716). Worth a look in the UI patterns round.
  - radial halo: false positive. The `.ph--*` and `.empty-art` gradients are hard-edged illustration shapes, not glows.
  - dark glow (computed, on the dark page): not traced to a rule in the source; low value.
  - aphoristic cadence: pt-BR tooltip copy; false positive.
- URL scan of rendered v5 pages (Início, Colaborar, Projetos, Transparência, Quem somos, Contato; 1280x800 and 390x844): advisory only, single words left alone on the last line of a heading or paragraph. `text-wrap: pretty` / `balance` would address them in the final UI. Colaborar and Transparência: no findings. The `#/admin` hash fell back to Início.
- Verdict: do not keep. The detector found no contrast, layout or accessibility problems that the gate, the `design:*` skills and `ui-verifier` would miss. The LLM commands (`/impeccable critique`, `audit`) overlap `design:design-critique` and `design:accessibility-review`, and they would need the skill installed. Cleanup: `git worktree remove ../Proame-impeccable-trial`, `git branch -D trial/impeccable`, delete `~/.impeccable`.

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

- `reviewer`: keep. Its checks (LGPD, business logic in services, no weakened tests) are PROAME-specific. The built-in `/code-review` is generic. Model stays `sonnet`; open decision whether to move it to Opus.
- `ui-verifier`: keep. Now uses `playwright-cli` through the skill instead of the Playwright MCP.
- SDD: the MyVocaList SDD theory files are not in this repo; `.claudeignore` pointed to a missing folder, and that line is removed. The flow in CLAUDE.md (interview, one spec, fresh session, reviewer) is enough. No official skill replaces it, and the built-in Plan agent covers the planning step.

## 7. Free-hand comparison

Item: the phone helper-label pattern (`v5-ui-patterns-issues.md` §2). Two new sessions, both plan-only, same prompt:

- G (gated): `claude` (Opus, plan mode from settings).
- F (free-hand): `claude --settings "{\"disableAllHooks\": true}"`, then `/model opus` and Shift+Tab to plan mode.
- Approve no edits. End each with `/cost`.
- Compare: patterns respected from the catalog, siblings audited, MD3/MudBlazor/accessibility checks, tools consulted, tokens and cost.

Result: pending.

## Sources

code.claude.com/docs/en/memory, settings-reference, model-config, permission-modes, sub-agents, hooks, commands, advisor, workflows, skills, output-styles, plugins/install. GitHub: vercel-labs/agent-skills, vercel-labs/skills, emilkowalski/skills, nextlevelbuilder/ui-ux-pro-max-skill, pbakaus/impeccable, Leonxlnx/taste-skill, kylezantos/design-motion-principles, VoltAgent/awesome-claude-design, VoltAgent/awesome-design-md, rohitg00/awesome-claude-design. mcp.higgsfield.ai.
