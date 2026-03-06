# ServiceSyndicat Specification

Specification by example, acceptance criteria, failure handling, and auth contracts. See `PLAN.md` and `CROSS_PORTAL_INTEGRATION.md` for context.

---

## 1. Given/When/Then Scenarios

### Co-owner Condo Fees

```gherkin
Scenario: Co-owner views condo fee summary
  Given I am logged in as co-owner of unit "unit-001"
  And condo fees exist for unit "unit-001" with total billed 2038.50 and balance 1368.50
  When I navigate to "/fees"
  Then I see the fees summary card with Total facturé, Total payé, Solde à payer, Pénalités
  And I see the "Exporter en PDF" button
  And I do NOT see fees for other units

Scenario: Co-owner views condo fee detail
  Given I am logged in as co-owner of unit "unit-001"
  And condo fee "fee-003" exists for unit "unit-001" with balance 435.00
  When I navigate to "/fees/fee-003"
  Then I see the fee breakdown (Base, Cotisation spéciale, etc.)
  And I see Récapitulatif (Total, Payé, Solde)
  And I see the Paiement section with "Payer" button
  And I see penalty details if penalty_amount > 0

Scenario: Co-owner attempts to access another unit's fee
  Given I am logged in as co-owner of unit "unit-001"
  And condo fee "fee-other" exists for unit "unit-002"
  When I navigate to "/fees/fee-other"
  Then I receive 404 or "access denied"
  And no fee data for unit "unit-002" is exposed in the response
  And Supabase RLS prevents the read
```

### Co-owner Requests

```gherkin
Scenario: Co-owner submits unit work request
  Given I am logged in as co-owner of unit "unit-001"
  When I navigate to "/demandes" and select "Travaux unité"
  And I select category "Plomberie" and enter subject "Fuite sous l'évier"
  And I enter a detailed description
  When I click "Soumettre pour examen du conseil"
  Then a request is created with unit_id "unit-001" and submitted_by_co_owner_id set
  And the manager is notified
  And I see a success message

Scenario: Co-owner views their own request
  Given I am logged in as co-owner of unit "unit-001"
  And request "REQ-001" exists for unit "unit-001"
  When I navigate to "/requests/REQ-001"
  Then I see the request details, status, and history
  And I do NOT see internal_notes (manager-only)

Scenario: Co-owner attempts to access another unit's request
  Given I am logged in as co-owner of unit "unit-001"
  And request "REQ-other" exists for unit "unit-002"
  When I navigate to "/requests/REQ-other"
  Then I receive 404 or "access denied"
  And Supabase RLS prevents the read
```

### RLS Validation

```gherkin
Scenario: RLS prevents cross-unit condo fee read
  Given auth.uid() maps to co_owner of unit "unit-001" only
  When a query selects from condo_fees WHERE unit_id = "unit-002"
  Then the query returns zero rows
  And the RLS policy "Co-owners read own fees" blocks the row

Scenario: RLS allows own unit condo fee read
  Given auth.uid() maps to co_owner of unit "unit-001"
  And condo fee "fee-001" exists for unit "unit-001"
  When a query selects from condo_fees WHERE unit_id = "unit-001"
  Then the query returns the row for "fee-001"
  And the RLS policy allows the read
```

### Demo Mode

```gherkin
Scenario: App runs in demo mode when Supabase unconfigured
  Given VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not set
  When I load the app
  Then I see the "DEMO" badge in the header
  And I can log in via "Continuer en mode démo"
  And condo fees, requests, etc. use in-memory demo data
  And no network requests go to Supabase

Scenario: App uses real data when Supabase configured
  Given VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set
  And I am logged in with real auth (no demo-user in localStorage)
  When I load "/fees"
  Then I see the "DEMO" badge only if localStorage has "demo-user"
  And condo fees are fetched from Supabase
  And RLS applies to all queries
```

---

## 2. Failure Handling

### Supabase

| Condition | Expected Behavior | User Message |
|-----------|-------------------|--------------|
| Supabase unreachable (network) | Retry once after 2s; then show error | "Impossible de charger les données. Veuillez réessayer." |
| Query timeout (> 10s) | Abort, show error | "La requête a expiré. Veuillez réessayer." |
| RLS denies access | Return empty or 404 | No data exposed; 404 or empty state |
| Auth token expired | Refresh token; if refresh fails, redirect to login | "Session expirée. Veuillez vous reconnecter." |

### Notifications

| Condition | Expected Behavior |
|-----------|-------------------|
| Notification fetch fails | Do NOT block page load; show cached/stale notifications or empty state |
| Realtime subscription disconnect | Attempt reconnect; show "déconnecté" indicator if sustained |
| action_url points to deleted resource | Navigate; show 404 or "resource not found" |

### Operational Requirements

- **OP-001**: On Supabase timeout (> 10s), show user-friendly error and retry option.
- **OP-002**: Notification fetch failure SHALL NOT block page load; show stale/cached state or empty bell.
- **OP-003**: Error boundary catches unhandled React errors and displays fallback UI with "Réessayer" button.

---

## 3. User–Unit Mapping and Auth Contract

### AUTH-001: Unit resolution

Co-owner units SHALL be resolvable from `auth.uid()` via one of:

- `co_owners.user_id` → `unit_id` (table join)
- `app_metadata.owned_units` (array of unit IDs in JWT)
- Custom JWT claim read by RLS function

### AUTH-002: Sync mechanism

If using `app_metadata.owned_units` from an external source (e.g. ManagerSyndicat), the sync mechanism SHALL be documented. RLS cannot read JWT claims directly; use a `SECURITY DEFINER` function that resolves units from a table populated by sync.

### AUTH-003: Demo mode

When Supabase is unconfigured, `lib/auth.tsx` uses `localStorage["demo-user"]` for demo login. Demo users have `permissions.ownedUnits` and `permissions.rentedUnits` from the stored JSON. No RLS applies; services return demo data.

### AUTH-004: Roles

- `app_metadata.roles`: `["admin"]`, `["board_member"]`, `["co_owner"]`, `["tenant"]`, etc. Used for portal switching and route guards.
- `profiles.role`: Union role (admin, delegate, steward, member). Used for union features.

---

## 4. Test Strategy

### Unit tests

- **Scope**: Services with mocked Supabase client
- **Coverage**: Demo vs real branch; `listCondoFees`, `getCondoFee`, `createRequest`, etc.
- **Tools**: Vitest, `@supabase/supabase-js` mock

### Integration tests

- **Scope**: Supabase + RLS with test project
- **Coverage**: Co-owner can read own fees; co-owner cannot read other unit's fees
- **Tools**: Vitest + Supabase local or test project

### E2E tests

- **Scope**: Critical user flows
- **Flows**: Login (demo + real), view fees, submit request, export PDF
- **Tools**: Playwright (already in devDependencies)

### Security tests

- **Scope**: RLS policies
- **Coverage**: Automated tests that attempt cross-unit access and assert denial
- **Tools**: Supabase test helpers or custom SQL + Vitest

### Test file layout

```
src/
├── services/
│   └── condoFeesService.test.ts
├── lib/
│   └── auth.test.ts
e2e/
├── login.spec.ts
├── fees.spec.ts
└── requests.spec.ts
```

---

## 5. Requirement IDs and Acceptance Criteria

### Condo Fees (Co-owner)

| ID | Requirement | Acceptance |
|----|-------------|------------|
| R-FEE-001 | Co-owners SHALL view condo fees for their units only | RLS blocks other units; UI shows only own fees |
| R-FEE-002 | Co-owners SHALL export account statement as PDF | Button downloads PDF with correct data |
| R-FEE-003 | Penalties with `penalty_tenant_related` SHALL show "Imputable locataire" | Badge visible on CondoFeesPage and CondoFeeDetailPage |
| R-FEE-004 | Condo fee detail SHALL show breakdown, récap, due date, notes | All sections render when data present |

### Requests

| ID | Requirement | Acceptance |
|----|-------------|------------|
| R-REQ-001 | Co-owners SHALL submit unit work and common area requests | Request created with correct unit_id and submitter |
| R-REQ-002 | Co-owners SHALL view their own requests | RLS enforces; internal_notes hidden |
| R-REQ-003 | Paid services (notary, attestation, FOB) SHALL create request + manager notification | Request and notification created; Square flow documented |

### Notifications

| ID | Requirement | Acceptance |
|----|-------------|------------|
| R-NOT-001 | Co-owners SHALL receive cross-portal notifications for their units | Filter by target_user_id or target_unit_id |
| R-NOT-002 | Notification action_url SHALL deep-link to correct ServiceSyndicat route | `/fees/{id}`, `/requests/{id}` etc. resolve correctly |
| R-NOT-003 | Notification fetch failure SHALL NOT block page load | OP-002 |
