# Claude Code guidelines and enforcement — task group (Helder, 2026-12-18)

Order (Helder, 2026-12-18): this group is the first predecessor and the catalog usage gate is the second. Only then may prototype work resume (`v5-ui-patterns-issues.md` and any other prototype task).

Why: visual and pattern mistakes recur and Helder has to point out each one. Advice in CLAUDE.md is not enough; usage of the right tools must be enforced.

Rules to enforce (all child tasks nest under this group)
- Design, UI/UX and guideline work runs on the latest Opus (Opus 5.5), and always starts in plan mode. Other modes are only for applying changes that a plan already approved.
- Never recreate what Anthropic offers for free, or what the dev community trusts (MCPs, skills, plugins, agents). Only guides about the PROAME dev cycle may be created from scratch.
- Before any design activity: catalog + `design.md` §3 + `ui-visual` skill + Context7 (MD3) + MudBlazor MCP + design plugin skills (`design:design-critique`, `design:design-system`, `design:accessibility-review`). Decide the pattern in the catalog first, audit all siblings, then change.
- Enforce patterns already defined: MAUI 10 via Microsoft official docs/MCP; MudBlazor + Blazor via the MudBlazor MCP; PostgreSQL via specialised tools; MD3 compliance via Context7; `playwright-cli` preferred over Playwright MCP (check whether newer tools are better).
- SDD: the SDD docs came from MyVocaList. Check whether Context7, a specialised skill or a built-in official agent already covers them, and prefer that over local copies.
- Built-in agents: compare `.claude/agents/reviewer.md` and `ui-verifier.md` with built-in or official definitions and with the MyVocaList setup; keep only what is PROAME-specific.
- Free-hand run: plan on Opus with no tool restrictions and compare results with the guarded flow.

Mechanism ideas to evaluate (not decided): a UserPromptSubmit/PreToolUse hook that blocks edits to prototype/catalog files until the required consultations are logged; model pinned in agent frontmatter and settings; default permission mode `plan` at session start.

Catalog usage gate (second predecessor): the catalog is the pattern source of truth. Every prototype change first finds its pattern in the catalog; a missing pattern is decided and written into the catalog before use; checks assert the catalog patterns.

Blocked until both predecessors are done: `v5-ui-patterns-issues.md`, and the open prototype v5 work.
