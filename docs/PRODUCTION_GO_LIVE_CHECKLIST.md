# Go-live checklist (product, legal, QA)

Technical lockdown: **`docs/PRODUCTION_RLS_RPC_STORAGE_LOCKDOWN.md`** and **`docs/RUNBOOK_PRODUCTION.md`**.

## Environment & deploy

- [ ] Production `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_*` merged at build).  
- [ ] `VITE_PUBLIC_SITE_URL` or `VITE_SITE_URL` matches deployed portal origin and Supabase Auth **Site URL**.  
- [ ] `VITE_MANAGER_PORTAL_URL`, `VITE_SERVICE_PORTAL_URL` / `VITE_USER_PORTAL_URL` match real URLs.  
- [ ] Optional: marketing site URL documented for CTAs.  
- [ ] `npm run validate-env` / `pnpm run validate-env` and `health-check` green on **staging** that mirrors prod.  
- [ ] No `service_role`, `sb_secret_`, or DB passwords in `VITE_*` or repo.

## ServiceSyndicat (this app)

- [ ] Same Supabase project as ManagerSyndicat; Auth redirect allowlist complete.  
- [ ] End-to-end: invites, notifications Edge function, role switcher, manager ↔ service deep links (`CROSS_PORTAL_INTEGRATION.md`).  
- [ ] Mobile Safari smoke for manager users who use phones.

## Legal & trust (Québec / PIPEDA-aware — counsel review)

- [ ] Public **privacy policy** and **terms** (URLs or hosted pages; wire `VITE_LEGAL_PRIVACY_URL` / `VITE_LEGAL_TERMS_URL` if external).  
- [ ] **DPA** template if you process condo/syndicate data as processor.  
- [ ] **Cookie / analytics** disclosure if `VITE_TINYBIRD_TOKEN`, Sentry, or other trackers run.  
- [ ] In-app **support / contact** and **data retention** story for managers (align with `building_settings.document_retention_years` if used).

## Billing & access

- [ ] Commercial model (Stripe, manual invoicing, etc.).  
- [ ] Provisioning: how tenants/orgs and seats are created.  
- [ ] Offboarding: export, delete, and what you promise in the UI vs enforcement (plan limits, who can log in).

## Abuse & spam

- [ ] CAPTCHA or equivalent on public **demo** / **signup** if abused.  
- [ ] Rate limits on Edge for any remaining **anon-callable** RPCs.  
- [ ] `demo_leads`-style RPCs: auth + limits if implemented.

## Email

- [ ] Production **transactional** mail (auth, invites): Supabase SMTP or provider.  
- [ ] No promise of **bulk** email without a real server path; avoid long-term provider secrets in `VITE_*`.

## Observability

- [ ] `VITE_SENTRY_DSN` in prod if using Sentry.  
- [ ] Supabase logs/alerts; backup verification.  
- [ ] Runbook: **`docs/RUNBOOK_PRODUCTION.md`**.

## QA smoke (manual or automated)

- [ ] Signup/login, password reset, OAuth if enabled.  
- [ ] One building CRUD (manager app), fees, payments, requests, work orders, document upload.  
- [ ] Invite accept, notification email.  

## Payments / EFT

- [ ] Bambora/Edge paths: live credentials, webhook secret, `ALLOWED_ORIGINS` / CORS.  
- [ ] Reconciliation process managers understand.
