# PROAME — Backlog

> Open work only. Move a finished row to `BACKLOG-DONE.md` (never read it).

## Business features
| Target | Feature | Status |
|--------|---------|--------|
| 2026-11 | Admin guided tutor | 💡 Pending |
| 2026-11 | Admin help center (FAQ + user guide) | 💡 Pending |
| — | Legal and data-protection compliance (LGPD) | 💡 Pending |
| 2026-12-02 | ↳ ER model: unified person record and confidential-data readers | 💡 Pending |
| 2026-12-02 | ↳ Evaluate PostgreSQL masking of sensitive data | 💡 Pending |
| 2026-12-02 | ↳ Privacy policy page and link | 💡 Pending |
| — | ↳ MANDATORY before production launch: lawyer review of consent and legal texts | 💡 Pending |
| 2026-12-19 | ↳ Admin-editable termo de privacidade: versioned; a new version asks for re-consent; signups keep the version they accepted | 💡 Pending |
| 2026-12-19 | ↳ Admin erases one person's data on request (LGPD art. 18): per-subject delete or anonymise across signups/offers, audited, irreversible confirmation | 💡 Pending |
| — | Public site SEO and analytics (after prototype approval) | 💡 Pending |
| 2026-12-19 | ↳ Custom 404 page | 💡 Pending |
| 2026-12-19 | ↳ robots.txt (advisory only; admin and private API also need auth and noindex) | 💡 Pending |
| 2026-12-19 | ↳ Unique title on every page; meta description on public pages (admin-editable) | 💡 Pending |
| 2026-12-19 | ↳ Internal links and breadcrumbs | 💡 Pending |
| 2026-12-19 | ↳ Alt text on every image (admin-required on upload) | 💡 Pending |
| 2026-12-19 | ↳ Privacy/cookie page covering Analytics and Ads (shares the termo work above) | 💡 Pending |
| 2026-12-19 | ↳ Google Analytics behind cookie consent (compare a cookieless alternative first) | 💡 Pending |

## Cross-cutting
| Target | Activity | Status |
|--------|----------|--------|
| 2026-11 | App attestation (Firebase App Check) | 💡 Pending |
| 2026-11 | CI/CD deploy (homolog + production) | 💡 Pending |
| 2026-11 | Cloudflare edge (DNS, WAF, Turnstile) | 💡 Pending |
| 2026-11 | Versioning and release notes | 💡 Pending |
| 2026-12 | Admin authentication and roles | 💡 Pending |
| 2026-12 | API foundation (services layer conventions) | 💡 Pending |
| 2026-12 | App branding (icon, splash, colors) | 💡 Pending |
| 2026-12 | Azure environment under PROAME accounts | 💡 Pending |
| 2026-12 | CI build and test pipeline | 💡 Pending |
| 2026-12 | Content domain model (pages, projects, forms, signups, offers, editais) | 💡 Pending |
| 2026-12 | File storage foundation (Blob / Azurite) | 💡 Pending |
| 2026-12 | Instagram media feed (feasibility investigation) | 💡 Pending |
| 2026-12 | Integration test foundation (Testcontainers PostgreSQL) | 💡 Pending |
| 2026-12 | LGPD consent and audit foundation | 💡 Pending |
| 2026-12 | Logging and observability with personal-data redaction | 💡 Pending |
| 2026-12 | Notification channels foundation (e-mail / push) | 💡 Pending |
| 2026-12 | Prototype v4 (v3 identity + v2 strengths + guided forms) | 💡 Pending |
| 2026-12 | Prototype v5 (Cerrado catalog, pairwise admin+public) — blocked by predecessors: Claude Code guidelines group, then catalog usage gate | 🟡 In Progress |
| 2026-12 | UI shell and shared components | 💡 Pending |
| 2026-12 | Visual identity manual (brand guidelines) | 💡 Pending |
| 2026-12 | Web head interactive render mode for admin | 💡 Pending |
| 2026-12 | YouTube channel media feed (investigation) | 💡 Pending |
| — | Security management patterns | 💡 Pending |
| 2026-12-02 | ↳ Admin and root profiles with invite-and-activate flow | 💡 Pending |
| 2026-12-02 | ↳ API endpoint security patterns | 💡 Pending |
| 2026-12-02 | ↳ Front-end and back-end security integration | 💡 Pending |
| 2026-12-02 | ↳ Sensitive-data masking (see LGPD item) | 💡 Pending |
| — | Claude Code guidelines and enforcement (see `claude-code-guidelines-tasks.md`; verdicts in `claude-code-guidelines-evaluation.md`) — **PREDECESSOR: runs first, before any prototype work** | 🟡 In Progress |
| 2026-12-19 | ↳ Confirm in the first real design session that the PostToolUse `Skill` matcher logs `ui-visual` and `design:*` (gate otherwise blocks forever; fallback: log from the skill read) | 💡 Pending |
| 2026-12-19 | ↳ Decide: disable the `superpowers` and `ux` plugins for this project (recommended in the evaluation) | 💡 Pending |
| 2026-12-19 | ↳ Decide: keep `reviewer` on Sonnet or move it to Opus | 💡 Pending |
| 2026-12-19 | ↳ Optional, needs Helder's go-ahead: trial Impeccable on a throw-away branch | 💡 Pending |
| 2026-12-18 | ↳ Free-hand planning run: planning sessions on Opus with no tool restrictions, to compare against the guarded flow | 💡 Pending |
| 2026-12-18 | ↳ Catalog usage gate: the catalog is the source of truth; each pattern in the UI patterns round is decided in the catalog first (predecessor of the round) | 💡 Pending |

| 2026-12-18 | Prototype v5 UI patterns round (`v5-ui-patterns-issues.md`) — **starts only after the guidelines group and the catalog usage gate are done** | 💡 Pending |