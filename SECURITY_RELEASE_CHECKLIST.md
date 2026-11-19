# Security Release Checklist

This checklist is a release gate for `ServiceSyndicat`. A release that fails any `P0` item must not ship.

## P0

- [ ] Export live Supabase policies from the actual project and diff them against repo SQL.
Owner: DevOps
Release gate: Deploy fails on drift, missing export, or unapplied security migrations.

- [ ] Complete a table-by-table RLS audit for every table reachable from browser clients.
Owner: Backend / Security
Release gate: No browser-readable table remains unaudited.

- [ ] Verify deny-by-default RLS on every browser-accessed table.
Owner: Backend
Release gate: Each table has `ENABLE ROW LEVEL SECURITY` plus explicit `SELECT` / `INSERT` / `UPDATE` / `DELETE` policy review.

- [ ] Verify there are no public storage buckets or `TO public` read policies for private documents.
Owner: Backend
Release gate: Private files are not publicly readable.

- [ ] Verify all private document access uses signed URLs only.
Owner: Backend / Frontend
Release gate: No stable public URL is rendered for tenant, grievance, document, or financial attachment access.

- [ ] Replace all sensitive `select("*")` queries with explicit field lists.
Owner: App team
Release gate: CI grep check passes for sensitive services.

- [ ] Inventory every privileged browser workflow.
Owner: Architecture / Security
Release gate: Every privileged workflow is classified as either browser-safe or must move server-side.

## P1

- [ ] Move privileged workflows to Edge Functions or backend services with service-role isolation.
Owner: Backend
Release gate: Sensitive writes do not rely on direct browser privileges.

- [ ] Add automated negative authorization tests.
Owner: QA / Backend
Release gate: Tests pass for unauthenticated, wrong user, wrong building, and wrong role cases.

- [ ] Add CI checks for policy drift, storage drift, env validation, migration drift, and blocked sensitive `select("*")`.
Owner: DevOps
Release gate: All security checks are blocking.

- [ ] Verify short-TTL signed URLs and controlled object path conventions.
Owner: Backend
Release gate: Signed URLs expire quickly and object paths are not broadly guessable.

## P2

- [ ] Add alerting for suspicious reads, export spikes, and auth anomalies.
Owner: DevOps / SRE
Release gate: Alerts are configured and tested in staging.

- [ ] Add mandatory security review for changes touching auth, RLS, storage, payments, documents, grievances, and notifications.
Owner: Engineering lead
Release gate: Protected-path review requirement is enforced in PR workflow.

- [ ] Run an external pentest before production rollout or major public relaunch.
Owner: Security / Management
Release gate: Critical and high findings are resolved or explicitly accepted.

## Current Biggest Gaps

1. Live policy verification against the actual Supabase project.
2. Full table-by-table RLS audit for all browser-accessed tables.
3. Automated security regression tests.
4. Stronger separation between client access and privileged operations.

## Minimum Release Criteria

- [ ] No live-vs-repo Supabase policy drift
- [ ] No public storage access for private data
- [ ] No unaudited browser-readable tables
- [ ] No sensitive `select("*")`
- [ ] Negative authorization tests passing
- [ ] Privileged workflows reviewed and isolated where required
