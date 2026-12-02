# Session Handoff — PROAME — 2026-12-02

## Gate (read first)
**No feature coding until the stakeholder fully approves the prototype** (Helder, 2026-11-26). Until then, only prototype changes are allowed, plus the prototype-independent foundation items if Helder asks for them.

**Launch gate:** production launch is blocked until backlog item `mandatory-before-production-launch-lawyer-review-of-consent-and-legal-texts` is ✅. Its folder is `BusinessFeatures/legal-data-protection-compliance-lgpd/changes/2026-12-02-…/`.

## Current state
- After this session, `develop` = `main`, both pushed. The build passes with 0 errors, and the 2 tests pass (UI bUnit "Início", API `/health`).
- **Prototype v3** lives in `Docs/Benchmark/prototype/v3/` and is published at https://heldercsousa.github.io/ProameOrgHybrid/ by `.github/workflows/prototype-pages.yml`.
- **Deep review W1–W9 is done**, and decisions D1–D24 are applied:
  - Spec: `cross-cutting/prototype-v3-deep-review/design.md` §7.
  - Prototype mapping: `v3/DESIGN.md` §13.
- **Lawyer-review warning (D17):** every text that needs legal review shows a pt-BR "Aviso: texto pendente de revisão jurídica…" note.
  - Prototype places: the consent block, the term dialog, the CSV toast, and Configurações › term.
  - This is recorded in `v3/DESIGN.md` (copy table + §13 D17), `BUILD-TASKS.md` and `HANDOFF.md` §6.
  - The real app must render the same warning as a `MudAlert` (Severity.Warning). Remove it only when the lawyer item is ✅.
- **Gate harnesses** live in the session scratchpad, which is temporary: `rules_test`, `acs`, `t3a`–`t5`, `matrix`, `acs4`.
  - Last result: all green.
  - If the scratchpad is gone, re-create them from the round-3/4 task-logs.

## Next (in order)
1. Apply stakeholder feedback to the prototype (Helder pastes it).
2. **ER-model session with Helder**, before any data spec. Item: `er-model-unified-person-record-and-confidential-data-readers`. Agree on:
   - the unified person record (beneficiary, collaborator, admin);
   - who may read confidential data (CadÚnico, address, phone).
3. **Security patterns discussion with Helder**, before planning `admin-auth` / `api-foundation`. Items under `cross-cutting/security-management-patterns/`:
   - API endpoint patterns;
   - front/back-end integration;
   - admin/root invite-and-activate;
   - masking (with the LGPD item `evaluate-postgresql-masking-of-sensitive-data`).
4. After prototype approval:
   - Spec `content-domain-model`, `ui-shell-components`, `app-branding` and the business features.
   - Add `privacy-policy-page-and-link`.
5. **At the first `src/` UI task:**
   - **D21:** compile-check every MudBlazor API mapped in `v3/HANDOFF.md` against the manifest version 9.14.0 (the MCP serves 9.5.0).
   - **D23:** add the pre-release screen-reader gate (NVDA + VoiceOver + TalkBack on the public forms and the admin inbox) to the release checklist.
6. The prototype-independent items can be specced at any time:
   - `api-foundation`
   - `integration-test-foundation`
   - `web-interactive-render`
   - `logging-observability`
   - `file-storage-foundation`
   - `ci-build-test`
7. Before launch: get the lawyer review done (consent text D17, term, CSV-use rules, privacy policy), then remove the warnings.

## Open items / pending decisions
- `admin-auth`: decided 2026-11-27 (Identity, Root/Admin, TOTP 2FA). It is ready to spec after step 3.
- `notifications-foundation`: the free-tier e-mail and push providers are still open.
- `azure-environment`: only needed near the first deploy (local Docker until then).
- Scaffold follow-ups (in its task-log):
  - a live migrate-at-start against the compose PostgreSQL;
  - running the App on an Android emulator;
  - MudBlazor needs an interactive render mode before the first admin page.
- Post-MVP items: `backlog_gen.py query --horizon post-mvp`.

## Context manifest for the next session
`CLAUDE.md` · this file · `python .claude/scripts/backlog/backlog_gen.py query --status "🟡,🟢"` · `Docs/Benchmark/prototype/v3/HANDOFF.md`
