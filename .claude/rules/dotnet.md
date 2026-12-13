---
paths:
  - "src/**"
  - "tests/**"
---

# PROAME .NET decisions

Only choices specific to this project. For library APIs use Context7, Microsoft Learn or MudBlazor MCP.

## Code
- `<Nullable>annotations</Nullable>` in `Directory.Build.props`: no nullable warnings (decided 2026-11-26). Changing it is an architecture decision. Never add suppressions or `= string.Empty` initializers to hide nullable warnings.
- DTOs are records in `Proame.Contracts`. One test project per layer: `Proame.<Layer>.Tests`.
- Async methods in services and API clients take a `CancellationToken`.
- Services return `(bool success, string message, T? entity)` for create and `(bool success, string message)` for update/delete. Expected business failures never throw. The API maps them to HTTP status + ProblemDetails; the UI shows the pt-BR message.
- API errors go through a global `IExceptionHandler` + ProblemDetails, without stack traces. No silent catches.
- DI lives in `AddProameServices()` and `AddProameUi()`; `Program.cs` / `MauiProgram.cs` only compose.
- Lists are paged on the server; the default page size is one constant in `Proame.Contracts`.

## UI
- Every list uses one shared list component in `Proame.UI` that owns loading skeleton, search debounce, paging, empty and error states. Never hand-roll these per page.
- Components use `.razor.cs` code-behind. Navigation, browser APIs and clocks sit behind interfaces so bUnit can fake them.
- One `MudTheme` in `src/Proame.UI/Theme/ProameTheme.cs`, light and dark, following the system. No hex colours in components: add a named token. `#A8CF45` is a fill with ink `#141F00`; green text on light surfaces uses `#4C6707`.
- Culture is pt-BR. No right-to-left support.
- Organisation name, logo, contacts and domain come from one settings source, never typed into pages (white-label later).
- Public/SEO pages are static SSR; admin is interactive. Handle safe areas with CSS `env(safe-area-inset-*)`.
- Visual reference: `Docs/Benchmark/prototype/`; decisions: `Docs/Benchmark/decisions.md`.

## Data (PostgreSQL + EF Core)
- Never normalise strings in C# for search or uniqueness (no `ToLower`, `RemoveDiacritics` or `*Normalized` columns). Use `citext` or `EF.Functions.ILike` (case only); for accents map the `immutable_unaccent` SQL function as a `DbFunction` and index `lower(immutable_unaccent(col))`. Create them in a migration with explicit SQL:
  ```sql
  CREATE EXTENSION IF NOT EXISTS unaccent;
  CREATE FUNCTION immutable_unaccent(text) RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS $$ SELECT public.unaccent('public.unaccent', $1) $$;
  CREATE INDEX "IX_Projects_Name_Unaccent" ON "Projects" (lower(immutable_unaccent("Name")));
  ```
- Substring search (`ILIKE '%term%'`) needs a `pg_trgm` GIN index created with `migrationBuilder.Sql(...)`. Add it, or full-text search, only when a real search needs it.
- Index every column used in WHERE, ORDER BY, JOIN or search, named `IX_<Table>_<Columns>`.
- Schema changes only through migrations (never edit an applied one). The API applies them at start-up (`MigrateAsync`, decided 2026-11-26); MAUI and Web heads never do. With more than one API instance, migrations must not run concurrently: keep a single instance during deploy, or move migrations to a deploy step (a new decision).
- `timestamptz` in UTC; `AsNoTracking` for reads.
- `dotnet ef migrations add <Name> --project src/Proame.Infrastructure --startup-project src/Proame.Api`

## Tests
- Repository and integration tests use real PostgreSQL via Testcontainers. No EF InMemory, no mocked `DbContext`.

## Uploads
- The size cap is admin-configurable and enforced in the service layer, with a pt-BR rejection message.
