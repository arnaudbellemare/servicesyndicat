# ServiceSyndicat ↔ ManagerSyndicat Integration Guide

This document describes how ServiceSyndicat (user/union portal) and ManagerSyndicat (manager/condo portal) work together and how to ensure integration is correct.

---

## Architecture Overview

| App | Port | Purpose |
|-----|------|---------|
| **ServiceSyndicat** | 5173 | User-facing: union members (grievances, dues, negotiations, assemblies), co-owners/tenants (condo features) |
| **ManagerSyndicat** | 5175 | Manager-facing: buildings, units, requests, fees, work orders, meetings |

Both share the same **Supabase** backend (same project, same anon key).

---

## What Works Today

### 1. Portal switching
- **RoleSwitcher** in both apps switches between portals via redirect:
  - ServiceSyndicat → ManagerSyndicat: `VITE_MANAGER_PORTAL_URL` (5175)
  - ManagerSyndicat → ServiceSyndicat: `VITE_USER_PORTAL_URL` or `VITE_SERVICE_PORTAL_URL` (5173)
- Roles `admin`, `board_member` can access both; `manager`, `accountant`, `maintenance` → manager only; `co_owner`, `tenant` → user only.

### 2. Shared Supabase
- Same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in both `.env`
- Both support demo mode when env vars are unset

### 3. Shared schema (partial)
- Core condo tables: `buildings`, `units`, `co_owners`, `tenants`, `condo_fees`, `payments`, `requests`, `work_orders`, `announcements`, `meetings`, `documents`
- ServiceSyndicat-only: `assemblies`, `assembly_attendance`, `grievances`, `grievance_comments`, `negotiations`, `negotiation_proposals`, `member_dues`

---

## Deep Link Routes

ManagerSyndicat’s `generateDeepLink('service', resource, id)` creates URLs like:

| ManagerSyndicat link | ServiceSyndicat route | Status |
|----------------------|------------------------|--------|
| `/requests/{id}` | `/requests/:requestId` | ✅ RequestDetailPage |
| `/work-orders/{id}` | `/work-orders/:workOrderId` | ✅ WorkOrderDetailPage |
| `/fees/{id}` | `/fees/:feeId` | ✅ CondoFeeDetailPage |
| `/meetings/{id}` | `/meetings/:meetingId` | ✅ MeetingDetailPage |
| `/announcements/{id}` | `/announcements/:announcementId` | ✅ AnnouncementDetailPage |
| `/documents/{id}` | `/documents/:documentId` | ✅ DocumentDetailPage |

**Note:** ManagerSyndicat’s `action_url` should use these paths (e.g. `/fees/abc-123`, `/requests/req-001`).

---

## Environment Variables Checklist

For integration to work, both projects need:

### ServiceSyndicat (.env)
```env
VITE_SUPABASE_URL=<same-as-manager>
VITE_SUPABASE_ANON_KEY=<same-as-manager>
VITE_USER_PORTAL_URL=http://localhost:5173
VITE_MANAGER_PORTAL_URL=http://localhost:5175
```

### ManagerSyndicat (.env)
```env
VITE_SUPABASE_URL=<same-as-service>
VITE_SUPABASE_ANON_KEY=<same-as-service>
VITE_USER_PORTAL_URL=http://localhost:5173
VITE_MANAGER_PORTAL_URL=http://localhost:5175
VITE_SERVICE_PORTAL_URL=http://localhost:5173   # optional, defaults to USER
```

**Important:** Same Supabase project and anon key in both apps.

---

## condo_fees penalty columns (Phase 1)

When ManagerSyndicat applies a penalty, it should set `penalty_type` and `penalty_reason` on `condo_fees` so the user portal can display them:

```sql
ALTER TABLE condo_fees
  ADD COLUMN IF NOT EXISTS penalty_type text CHECK (penalty_type IN ('late_fee', 'nsf_fee', 'admin_fee')),
  ADD COLUMN IF NOT EXISTS penalty_reason text;
```

ServiceSyndicat’s CondoFeesPage and CondoFeeDetailPage show penalty type and reason when available.

---

## cross_portal_notifications Table

ManagerSyndicat’s `crossPortalNotificationsService` writes to `cross_portal_notifications`. This table must exist in your Supabase schema.

Example schema (create via Supabase migration if missing):

```sql
CREATE TABLE IF NOT EXISTS cross_portal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  source_portal text NOT NULL,  -- 'manager' | 'service'
  target_user_id uuid,
  target_building_id uuid,
  target_unit_id uuid,
  title text NOT NULL,
  message text,
  data jsonb DEFAULT '{}',
  action_url text,
  priority text DEFAULT 'normal',
  created_at timestamptz DEFAULT now(),
  read_at timestamptz
);
```

ServiceSyndicat subscribes to and displays these notifications via **NotificationBell** and `crossPortalNotificationsService`. Filter by `target_user_id` or `target_building_id` (and `target_unit_id` for unit-specific notifications).

### Notification types from ManagerSyndicat

| type | When to send | data fields | action_url |
|------|--------------|-------------|------------|
| `condo_fee_generated` | New condo fee created | `condoFeeId`, `amount` | `/fees/{id}` |
| `penalty_added` | Manager adds or applies penalty to a fee | `condoFeeId`, `amount`, `penaltyType`, `period` | `/fees/{id}` |
| `tenant_issue_added` | Incident/complaint linked to unit/tenant | `requestId`, `unitId`, `tenantId` | `/requests/{id}` |
| `unit_charge_added` | Supplier invoice (plumber, repair) charged to unit | `chargeId`, `amount`, `vendorName` | `/fees/charges/{id}` |

---

## RLS for co-owners (Phase 1)

Co-owners must be able to read their own units, tenants, fees, payments, requests, and related records. This requires:

1. **User → unit mapping**  
   Either add `user_id` to `co_owners` (or a `user_units` table) so RLS can resolve `auth.uid()` → unit IDs.

2. **Policies** (example; adapt to your schema):

```sql
-- Example: co_owners has user_id column
CREATE OR REPLACE FUNCTION auth.my_unit_ids()
RETURNS SETOF uuid AS $$
  SELECT unit_id FROM co_owners WHERE user_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Units: read if unit is mine
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Co-owners read own units"
  ON units FOR SELECT
  USING (id IN (SELECT auth.my_unit_ids()));

-- Tenants: read if tenant belongs to my unit
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Co-owners read tenants of own units"
  ON tenants FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- Condo fees: read if fee is for my unit
ALTER TABLE condo_fees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Co-owners read own fees"
  ON condo_fees FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- Similar for payments, requests (by unit_id), cross_portal_notifications (by target_user_id, target_unit_id).
```

If your app uses `app_metadata.owned_units` from an external source (e.g. ManagerSyndicat), you must sync that into a table RLS can use, or use a custom JWT claim and a function that reads it.

---

## Auth / Role Sources

- **ServiceSyndicat:** Uses `lib/auth.tsx` (roles from `app_metadata.roles`) for portal switching; `useUserRole` reads `profiles.role` for union roles (admin, delegate, steward, member).
- **ManagerSyndicat:** Uses roles from `app_metadata.roles`.

Ensure demo users and real users have the correct `roles` in `app_metadata` for portal switching and access control.

### User–Unit Mapping (Auth Contract)

See `docs/SPEC.md` for full AUTH-001 through AUTH-004.

- **AUTH-001**: Co-owner units SHALL be resolvable from `auth.uid()` via `co_owners.user_id` or `app_metadata.owned_units`.
- **AUTH-002**: If using `app_metadata.owned_units`, sync mechanism from external source MUST be documented; RLS needs table-backed resolution.
- **AUTH-003**: Demo mode uses `localStorage["demo-user"]` with `permissions.ownedUnits` / `permissions.rentedUnits`.

---

## Failure Handling

See `docs/SPEC.md` for full OP-001 through OP-003.

- **Supabase unreachable**: Retry once after 2s; show user-friendly error.
- **Notification fetch fails**: Do NOT block page load; show cached/stale state.
- **Query timeout (> 10s)**: Abort and show retry option.

---

## Running Both Apps

```bash
# Terminal 1 – ServiceSyndicat (5173)
cd ServiceSyndicat && npm run dev

# Terminal 2 – ManagerSyndicat (5175)
cd ManagerSyndicat && npm run dev
```

Then:
- User portal: http://localhost:5173
- Manager portal: http://localhost:5175

---

## Phase 2–4 Features (Co-Owner Portal)

### Co-owner home sections
- **Requests** – maintenance, complaints, questions
- **FAQ** – questions fréquentes (manager-entered)
- **Guides & protocols** – step-by-step to-dos for co-owner situations
- **Find a pro** – recommended professionals/contractors
- **Documents** – by-laws (règlement), management
- **Mon locataire** – tenant info and documents
- **Condo fees** – fees, penalties, payments
- **Budget & finances** – summary and monthly CA meeting updates
- **Exclusive perks** – network deals
- **Community forum** – discussions (placeholder)

Manager portal must provide: FAQs, protocols, budget updates, professionals list, perks. Tables: `faqs`, `protocols`, `budget_summaries`, `budget_updates`.

### Phase 2 – Tenant Management
- **Mon locataire** (`/locataire`): view/edit tenant info for owned units
- **Tenant documents**: lease, insurance proof, rules acknowledgment; upload UI with validation status
- **Building rules**: documents with `category = 'regulations'` listed in Règlement tab
- **Unit issues**: complaints/violations linked to co-owner’s unit(s) in Incidents tab

### Phase 3 – Document Workflow
- `document_requirements`: manager requires lease, insurance, rules ack per unit
- `tenant_documents`: co-owner uploads; validation status (pending/approved/rejected)
- Notifications: `document_required`, `document_received`, `document_validated`

### Phase 4 – Penalty & Payment
- `penalty_tenant_related` on `condo_fees`: flags penalties due to tenant behaviour
- CondoFeesPage and CondoFeeDetailPage show “Due to tenant behaviour” when applicable
- Pay button on CondoFeeDetailPage (placeholder for future online payment)
- Requirement IDs and acceptance criteria: see `docs/SPEC.md` §5

---

## Quick Verification

1. Both apps load without errors
2. Login (demo mode) works in both
3. With a user that has `admin` or `board_member`, the portal switch button appears and redirects between 5173 and 5175
4. Same Supabase project is used in both apps’ `.env`
