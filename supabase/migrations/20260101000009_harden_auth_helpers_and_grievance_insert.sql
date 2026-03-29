-- Pin search_path on SECURITY DEFINER helpers (mitigates search_path hijacking).
-- Tighten grievance INSERT so created_by must match the caller (no spoofed creator id).

ALTER FUNCTION auth.my_unit_ids() SET search_path = public, pg_catalog;
ALTER FUNCTION auth.my_building_ids() SET search_path = public, pg_catalog;

DROP POLICY IF EXISTS "grievances_insert_authenticated" ON grievances;
CREATE POLICY "grievances_insert_authenticated"
  ON grievances FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND created_by = auth.uid()
  );
