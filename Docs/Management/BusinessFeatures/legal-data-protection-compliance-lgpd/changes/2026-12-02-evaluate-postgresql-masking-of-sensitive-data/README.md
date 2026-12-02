---
id: postgresql-sensitive-data-masking
title: Evaluate PostgreSQL masking of sensitive data
status: 💡 Pending
target: 2026-12-02
parent: legal-data-protection-compliance-lgpd
goal: Evaluate PostgreSQL options (e.g. masking views, column privileges, row-level security, pgcrypto) to control who can see stored personal data. Shared with Security management patterns.
kind: change
---

# Evaluate PostgreSQL masking of sensitive data

Evaluate PostgreSQL options (e.g. masking views, column privileges, row-level security, pgcrypto) to control who can see stored personal data. Shared with Security management patterns.

## Steps
1. Survey options: PostgreSQL views with masked columns, column-level GRANTs, row-level security, pgcrypto, the anon extension (check Azure Flexible Server support).
2. Prototype one option in Docker Postgres; measure impact on EF Core queries.
3. Recommend one to Helder; record the decision for the ER model and security items.
