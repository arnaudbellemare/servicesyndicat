# Production RLS, RPC, Storage, and Auth Lockdown

This document is the security contract for ServiceSyndicat against the shared Supabase project. Apply migrations through **`20260331120000_security_lockdown`** (and anything newer on `main`) before go-live.

## 1. Migrations checklist

Run on the **production** project (after validating on staging):

```bash
supabase link --project-ref <prod-ref>
supabase db push
```

Or execute SQL files in order in the SQL editor. Never skip **`20260101000006`**–**`09`** or **`20260331120000_security_lockdown`**.

## 2. Storage

| Item | Target state | Risk if open |
|------|----------------|---------------|
| `tenant-documents`, `grievance-attachments` | **Private** buckets; object policies tie paths to tenant/grievance + RLS-shaped access (migration `06`, reaffirmed in `20260331…`) | Public read = PII / document leak |
| Signed URLs | Short TTL in app (`storageService`); no long-lived public URLs in DB | Leaked URLs |

**Risk acceptance (if any bucket must stay public):** document URL, data class, retention, owner sign-off.

## 3. RLS — exposed PostgREST tables

Every table reachable with the **anon** key must have RLS enabled and policies reviewed. Inventory:

```sql
SELECT c.relname, c.relrowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r'
ORDER BY c.relname;
```

`relrowsecurity = false` on a user-facing table is a **launch blocker** unless the table is intentionally internal and not in the API schema.

### Known sensitive areas

| Area | Status / note |
|------|----------------|
| **Grievances** | `created_by = auth.uid()` on insert (`09`); any authenticated user can still **create** rows — mitigate with signup policy, CAPTCHA, or require `co_owners.user_id` linkage (product decision). |
| **Requests / fees / units** | Building- and unit-scoped policies in earlier migrations — re-verify after schema changes. |
| **`audit_logs`** | Lockdown migration: SELECT only when `building_id` set and `can_read_building`. Rows with `building_id` NULL are **not** visible via anon key (service role / triggers only). |
| **`user_building_roles`** | Scoped SELECT (self + managers); mutations manager-only. **Drift:** JWT `app_metadata` must match DB assignments; reconcile via ManagerSyndicat or a hook. |
| **`email_templates`, `export_jobs`, `saved_reports`, `building_settings`** | Policies in `20260331…` — manager/admin scoped. |
| **Forum** | UI is placeholder only; if you add `forum_*` tables, ship RLS **before** exposing them. |

### Risk acceptance template

For each exception:

- **Area:** (e.g. grievance self-serve insert)  
- **Residual risk:**  
- **Mitigation:** (rate limit, CAPTCHA, monitoring)  
- **Owner / date:**

## 4. RPCs and `SECURITY DEFINER`

- **`auth.my_unit_ids` / `auth.my_building_ids`:** `search_path` pinned (`09`).  
- **`check_edge_rate_limit`:** `service_role` only.  
- **`accept_invitation` (if present):** must not be callable with predictable tokens; review outside this repo if defined only on the host project.  
- **`demo_leads` (if added):** rate-limit + CAPTCHA on `/start` or demo routes; never trust anon without abuse controls.

## 5. Auth (Supabase Dashboard)

- **Site URL** = production co-owner portal origin (same as **`VITE_PUBLIC_SITE_URL`** or **`VITE_SITE_URL`**).  
- **Redirect URLs** = allowlist: `{SITE}/login`, `{SITE}/reset-password`, OAuth callbacks, invite links. No wildcards in production.  
- **Email** = production SMTP or Supabase default with branded domain.  
- **Service role key:** Edge Functions / server only — **never** `VITE_*`, never browser.

## 6. Client bundle audit

```bash
grep -r "service_role\\|SERVICE_ROLE\\|sb_secret_" src/ .env* 2>/dev/null || true
```

Expect **no matches** in `src/` for secrets.

## 7. Open items (market readiness)

Close these or record explicit risk acceptance:

1. Grievance **anonymous signup** spam path (auth + RLS).  
2. **JWT vs `user_building_roles`** drift (process + optional sync job).  
3. **Forum / future globals** — RLS before launch.  
4. **Transactional email** — auth/invite path real; avoid promising bulk email without backend + provider secrets **only** on server.  
5. **Payments / EFT** — live credentials, webhooks, `ALLOWED_ORIGINS`, reconciliation (see `docs/PAD_COLLECTIONS.md` and payment-related env).  

## 8. Related docs

- `docs/SUPABASE_SETUP.md` — bootstrap  
- `CROSS_PORTAL_INTEGRATION.md` — two portals, same project  
- `README.md` — env variables and scripts (`validate-env`, `health-check`)
