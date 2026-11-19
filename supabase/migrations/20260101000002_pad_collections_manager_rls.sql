-- PAD Collections: Allow managers to read pre_authorized_payment_methods for their buildings
-- Managers need to see which units have PAD set up so they can initiate recurring debits.

-- Drop conflicting policy name if exists (co-owners policy uses FOR ALL)
-- We keep co-owner policy for INSERT/UPDATE/DELETE; add manager policy for SELECT.

-- Policy: Managers (admin, manager) can SELECT pre_authorized_payment_methods for collection
-- Uses app_metadata.roles - adapt if your auth model differs.
CREATE POLICY "Managers read PPA for collection"
  ON pre_authorized_payment_methods FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM units u
      JOIN user_building_roles ubr ON ubr.building_id = u.building_id
      WHERE u.id = pre_authorized_payment_methods.unit_id
      AND ubr.user_id = auth.uid()
      AND ubr.role IN ('admin', 'manager', 'accountant')
    )
  );
