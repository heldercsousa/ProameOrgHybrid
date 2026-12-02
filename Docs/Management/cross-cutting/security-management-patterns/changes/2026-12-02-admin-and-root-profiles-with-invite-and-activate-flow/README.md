---
id: admin-root-profiles-invite-flow
title: Admin and root profiles with invite-and-activate flow
status: 💡 Pending
target: 2026-12-02
parent: security-management-patterns
goal: "Define admin/root roles and the invite flow: an admin or root invites by e-mail, the member validates, then the inviter and other admins/roots are notified to approve and activate the access."
kind: change
---

# Admin and root profiles with invite-and-activate flow

Define admin/root roles and the invite flow: an admin or root invites by e-mail, the member validates, then the inviter and other admins/roots are notified to approve and activate the access.

## Steps
1. Define roles (root, admin, member) and what each may do.
2. Invite flow: root/admin invites by e-mail → member validates e-mail and sets credentials → inviter and other admins/roots are notified → one of them approves and activates.
3. Define expiry of invites, audit log entries and the at-least-one-active-Root rule (D20).
