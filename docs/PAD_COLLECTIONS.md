# PAD Collections: Recurring Debit Management

This document describes how co-owner void cheque information enables automatic recurring debits, and how ManagerSyndicat manages collections.

---

## Overview

1. **Co-owner (ServiceSyndicat)**: Enters void cheque info → PAD mandate created and tokenized
2. **Manager (ManagerSyndicat)**: Triggers collection → processor debits co-owner accounts, funds go to syndicat

---

## Flow

```
Co-owner (ServiceSyndicat)          Manager (ManagerSyndicat)
        |                                    |
        v                                    |
1. PreAuthorizedPaymentPage                  |
   - Institution (3), Transit (5), Account   |
   - Optional void cheque file               |
   - Agreement checkbox                      |
        |                                    |
        v                                    |
2. PAD API tokenizes (VoPay/Bambora)         |
   - Returns tokenId, lastFour               |
   - Stored in pre_authorized_payment_methods|
        |                                    |
        +------------------------------------+
        |                                    v
        |                         3. Collections page
        |                            - List units with active PAD
        |                            - List due fees per unit
        |                                    |
        |                                    v
        |                         4. "Collect" button
        |                            - Select syndicat bank account
        |                            - Confirm → call collection API
        |                                    |
        |                                    v
        |                         5. Collection API (backend)
        |                            - Load processor_token_id per unit
        |                            - Call VoPay/Bambora to debit
        |                            - Create payment record
        |                            - Update condo_fees (amount_paid, status)
        |                                    |
        v                                    v
  Co-owner bank debited              Syndicat account credited
```

---

## Data Model

### pre_authorized_payment_methods

| Column | Description |
|--------|-------------|
| unit_id | FK to units |
| status | pending, active, failed, cancelled, expired |
| processor_token_id | Token from VoPay/Bambora – used for debits |
| last_four | Last 4 of account (display only) |
| bank_name | Bank name (display only) |
| signed_at | Mandate signed date |

Raw account numbers are **never** stored. The processor holds them; we only store `processor_token_id`.

---

## Services

### padCollectionService (used by ManagerSyndicat)

| Function | Purpose |
|----------|---------|
| `listUnitsWithActivePad(buildingId)` | Units that have PAD set up and active |
| `listDueFeesForUnits(unitIds)` | Condo fees with balance > 0 (pending/partial/overdue) |
| `buildCollectionItems(buildingId)` | Units with PAD + their due fees, ready for collection |
| `initiateCollection(params)` | Call backend API to debit co-owners |

### Backend API Contract (VITE_PAD_COLLECTION_API_URL)

**POST** body:

```json
{
  "building_id": "uuid",
  "bank_account_id": "uuid",
  "items": [
    {
      "unit_id": "uuid",
      "fee_ids": ["uuid", "uuid"],
      "amount": 435.00
    }
  ]
}
```

**Response**:

```json
{
  "success": true,
  "processed": 2,
  "failed": 0,
  "results": [
    { "unitId": "uuid", "success": true, "paymentId": "uuid" },
    { "unitId": "uuid", "success": true, "paymentId": "uuid" }
  ]
}
```

Backend must:

1. Load `processor_token_id` from `pre_authorized_payment_methods` for each unit
2. Call processor (VoPay/Bambora) to debit `amount` from co-owner account
3. Credit syndicat `bank_account_id`
4. Create `payments` row: `unit_id`, `condo_fee_ids`, `amount`, `payment_method: "pre_authorized"`
5. Update `condo_fees`: `amount_paid`, `balance`, `status`

---

## ManagerSyndicat UI

1. **Collections page** (e.g. `/fees/collections` or `/collections`)
   - Select building
   - Table: unit, bank (last 4), due amount, status
   - "Collect" button → opens modal

2. **Collection modal**
   - List of units + amounts to debit
   - Select syndicat bank account
   - Confirm → `initiateCollection()`
   - Show success/failure per unit

---

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `VITE_PAD_API_URL` | Co-owner setup: tokenize void cheque (ServiceSyndicat) |
| `VITE_PAD_COLLECTION_API_URL` | Manager: initiate debits (ManagerSyndicat) |

Both can point to the same backend with different paths, e.g.:
- `https://api.example.com/pad/setup`
- `https://api.example.com/pad/collect`

---

## RLS

- **Co-owners**: Manage own unit PPA (insert, update, delete)
- **Managers**: Can read PPA for collection (admin, manager, accountant roles)

See `supabase/migrations/20260101000002_pad_collections_manager_rls.sql`.

---

*Last updated: March 2026*
