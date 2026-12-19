# PROAME

Institutional and operational app for **PROAME**, an NGO in Gama, Distrito Federal, Brasil (https://proame.org/). It replaces the WordPress site.

- **Public area:** Home, Quem somos, O que realizamos (serviços), O que temos (projetos with photos, dates and a dynamic signup form for *beneficiários*), Como posso colaborar (offer form: Financeiro / Cesta básica / Mão de obra-Serviço / Formação + observação), Transparência (downloadable Editais PDFs).
- **Admin area:** edit pages, create projects and their form fields, review signups and offers, publish Editais.
- **Targets:** Android, iOS, Web (desktop is nice to have).
- **Requirements source:** `Docs/Chats/202611181100 initial business chat.txt`.

**Stack (decided by Helder 2026-11-25):** .NET 10, .NET MAUI Blazor Hybrid + Blazor Web App sharing one Razor Class Library, MudBlazor (Material Design 3 theme from the logo green `#A8CF45`), ASP.NET Core API, PostgreSQL with EF Core + Npgsql, Azure (App Service, PostgreSQL Flexible Server, Blob Storage) under PROAME's own accounts, Docker for local dev. Versions come from `.csproj` / `Directory.Packages.props`.

**Layout:** `src/Proame.` `Domain`, `Contracts` (DTOs), `Infrastructure` (EF Core, storage), `Api`, `UI` (every page and component), `App` (MAUI head), `Web` (web head); `tests/*`. Heads stay thin.

## Hard constraints

- **Business logic in the service/API layer** `[Unamendable]` — never in UI pages/components.
- **Privacy (LGPD)** `[Unamendable]` — beneficiary data (name, address, phone, CadÚnico) is personal data: private API only, admin-authenticated, consent captured at signup, never exposed in public endpoints or logs.
- Consent is stored with policy version and timestamp; exports of personal data are audited.
- Code, comments and logs in English; user-facing text in Brazilian Portuguese (pt-BR).
- Anything the NGO changes routinely (pages, projects, form fields, editais) is editable in the admin area, never hard-coded.
- Pages and components live only in `Proame.UI`; MudBlazor only; colours only from MudTheme tokens; WCAG AA contrast (`#A8CF45` is a fill with dark ink, never text on light surfaces).
- Dialogs are `MudDialog` / `MudMessageBox`, never native MAUI or browser dialogs.
- Editais uploads: admin-configurable size cap; the stored file is byte-identical to the upload, SHA-256 recorded.

## Working rules

- Architecture decisions are Helder's. Code and spec disagree, or the spec has a gap: ask.
- Non-trivial feature: interview Helder, write one spec in `Docs/Management/<feature>/`, build it in a fresh session, then run the `reviewer` agent on the diff. Existing specs stay valid.
- Code goes on a task branch off `develop`; commit after each finished task.
- Never weaken or delete a test to make it pass. Critical and major bugs get a failing test first.
- Check every consumer before changing a shared component.
- Moving or deleting a file under `Docs/` means updating `Proame.sln` too.

## Tools

- Library questions go to Context7, Microsoft Learn or MudBlazor MCP, at the version in the manifest.
- Browser checks go to the `ui-verifier` agent. GitHub goes through `gh`.
- No database MCP. Never query production data.
- Design, UI/UX and guideline work: latest Opus, plan mode first, the `ui-visual` order (a hook blocks visual edits until it is followed). Install no third-party skill, plugin or MCP without Helder's go-ahead; verdicts in `Docs/Management/claude-code-guidelines-evaluation.md`.

## Commands

- `docker compose up -d` (PostgreSQL + Azurite; tests need Docker)
- `dotnet build Proame.sln` · `dotnet test Proame.sln`
- Single test: `dotnet test tests/<Project> --filter "FullyQualifiedName~<Name>"`
- `dotnet ef migrations add <Name> --project src/Proame.Infrastructure --startup-project src/Proame.Api`

## Where things are

- Current state: `Docs/Management/handoff.md`. Open work: `Docs/Management/BACKLOG.md`; move finished rows to `BACKLOG-DONE.md` (never read it).
- Read the active feature folder by path; don't scan all of `Docs/`.
- Machine setup and secrets: `.claude/library/dev-env-setup.md`.
