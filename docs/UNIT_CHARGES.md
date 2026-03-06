# Unit Charges: Supplier Invoices Charged to Co-Owners

When ManagerSyndicat calls a plumber or technical contractor and the invoice is assigned to a specific unit, the charge appears in the co-owner portal. The co-owner can pay online or via PPA (pre-authorized debit).

---

## Flow

```
1. ManagerSyndicat: Manager receives supplier invoice (e.g. plumber)
   - Initially responsibility unknown
   - Invoice states unit is responsible

2. Manager creates unit_charge:
   - unit_id
   - vendor_name, amount
   - description, report_notes
   - invoice_document_url (PDF)
   - Optional: source_request_id (work order/request)

3. Notification sent to co-owner (cross_portal_notifications)

4. ServiceSyndicat: Co-owner sees charge in fees list
   - "Supplier charges" section
   - Balance includes pending unit charges

5. Co-owner opens charge detail:
   - PDF invoice link
   - Description, manager report
   - Pay options:
     - Pay online (if VITE_PAYMENT_API_URL)
     - Pay via PPA (if PPA set up) → debited directly from bank
     - Bank transfer / cheque

6. If PPA: payUnitChargeViaPpa() calls collection API
   - Backend debits co-owner account
   - Credits syndicat account
   - Updates unit_charge status to paid
   - Syndicat pays supplier; charge is charged back to co-owner
```

---

## Data Model

### unit_charges

| Column | Description |
|--------|-------------|
| unit_id | Co-owner's unit |
| building_id | Building |
| vendor_name | Plumber, contractor name |
| amount | Invoice amount |
| description | Work performed |
| report_notes | Manager's report |
| invoice_document_url | PDF link |
| source_request_id | Optional link to request/work order |
| status | pending, paid, cancelled |
| payment_id | FK to payments when paid |

---

## ManagerSyndicat: Creating Unit Charges

1. **Unit charges page** (or invoice assignment flow):
   - List supplier invoices pending assignment
   - For each invoice: select unit, enter amount, upload PDF
   - Create unit_charge via Supabase:
     - `unit_id`, `building_id`, `vendor_name`, `amount`
     - `description`, `report_notes`, `invoice_document_url`
     - `status: "pending"`

2. **Notification**:
   - Insert into `cross_portal_notifications`:
     - `type: "unit_charge_added"`
     - `target_unit_id`, `target_user_id` (co-owner)
     - `title`, `message`, `action_url: /fees/charges/{id}`

3. **Storage**:
   - Upload invoice PDF to Supabase Storage
   - Set `invoice_document_url` to public URL

---

## Collection API for Unit Charges

When co-owner pays via PPA, the frontend calls:

**POST** `VITE_PAD_COLLECTION_API_URL`

```json
{
  "charge_id": "uuid",
  "unit_id": "uuid",
  "building_id": "uuid",
  "amount": 123.45
}
```

Backend must:
1. Load `processor_token_id` from `pre_authorized_payment_methods` for unit
2. Load building's default bank account
3. Call processor (VoPay/Bambora) to debit co-owner
4. Credit syndicat account
5. Create `payments` row: `unit_id`, `condo_fee_ids: []`, `amount`, `payment_method: "pre_authorized"`
6. Update `unit_charges`: `status: "paid"`, `payment_id`

---

## Routes

| Path | Page |
|------|------|
| `/fees` | CondoFeesPage (includes unit charges) |
| `/fees/charges/:chargeId` | UnitChargeDetailPage |

---

*Last updated: March 2026*
