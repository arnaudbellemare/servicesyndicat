-- Pre-Authorized Payment (PAD) setup for condo fee collections
-- Co-owners provide void cheque / bank info; backend tokenizes via payment processor.
-- We store only status, last4, processor_token_id - never raw account numbers.

CREATE TABLE IF NOT EXISTS pre_authorized_payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  co_owner_id uuid REFERENCES co_owners(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'failed', 'cancelled', 'expired')),
  last_four text,
  bank_name text,
  processor_token_id text,
  void_cheque_path text,
  signed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(unit_id)
);

CREATE INDEX IF NOT EXISTS idx_pre_authorized_payment_methods_unit
  ON pre_authorized_payment_methods(unit_id);

ALTER TABLE pre_authorized_payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Co-owners manage own unit PPA"
  ON pre_authorized_payment_methods FOR ALL
  USING (unit_id IN (SELECT auth.my_unit_ids()))
  WITH CHECK (unit_id IN (SELECT auth.my_unit_ids()));
