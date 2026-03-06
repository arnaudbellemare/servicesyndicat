-- Unit charges: supplier invoices charged back to co-owners
-- Manager receives supplier invoice (e.g. plumber), assigns to unit, uploads PDF.
-- Co-owner sees it in their fees list and can pay (online or via PPA).

CREATE TABLE IF NOT EXISTS unit_charges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  building_id uuid NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  vendor_name text NOT NULL,
  amount decimal(14,2) NOT NULL CHECK (amount >= 0),
  description text,
  report_notes text,
  invoice_document_url text,
  source_request_id uuid REFERENCES requests(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'cancelled')),
  payment_id uuid REFERENCES payments(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_unit_charges_unit ON unit_charges(unit_id);
CREATE INDEX IF NOT EXISTS idx_unit_charges_status ON unit_charges(status);
CREATE INDEX IF NOT EXISTS idx_unit_charges_building ON unit_charges(building_id);

ALTER TABLE unit_charges ENABLE ROW LEVEL SECURITY;

-- Co-owners read charges for their own units
CREATE POLICY "Co-owners read own unit charges"
  ON unit_charges FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- Managers create/update (ManagerSyndicat)
CREATE POLICY "Managers manage unit charges"
  ON unit_charges FOR ALL
  USING (
    (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'admin'
    OR (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'manager'
    OR (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'accountant'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'admin'
    OR (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'manager'
    OR (auth.jwt() -> 'app_metadata' -> 'roles')::jsonb ? 'accountant'
  );
