---
id: er-model-unified-person-record
title: "ER model: unified person record and confidential-data readers"
status: 💡 Pending
target: 2026-12-02
parent: legal-data-protection-compliance-lgpd
goal: "Design the ER model with Helder: one central person/beneficiary record reused across project signups (stable data kept once), plus a minimal rule for who may read confidential data."
kind: change
---

# ER model: unified person record and confidential-data readers

Design the ER model with Helder: one central person/beneficiary record reused across project signups (stable data kept once), plus a minimal rule for who may read confidential data.

## Steps
1. Working session with Helder: list person attributes that never or rarely change (name, birth date, CPF/CadÚnico, address, phone) vs per-signup answers.
2. Draft the ER model: Person 1..n ProjectSignup; collaborator offers linked when the same person.
3. Define deduplication keys (database-side, per constraints-registry) and consent per purpose.
4. Define the minimal reader rule: which roles may read confidential fields; feeds the masking and admin-roles items.
5. Record the model in design.md before any migration.
