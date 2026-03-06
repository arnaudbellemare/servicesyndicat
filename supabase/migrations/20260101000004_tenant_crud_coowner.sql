-- Co-owners: create, update, delete tenants for their units; access tenant_documents
-- Requires auth.my_unit_ids() and existing tenants RLS.

-- Tenants: co-owners can insert/update/delete for their units
CREATE POLICY "Co-owners insert tenants for own units"
  ON tenants FOR INSERT
  WITH CHECK (unit_id IN (SELECT auth.my_unit_ids()));

CREATE POLICY "Co-owners update tenants of own units"
  ON tenants FOR UPDATE
  USING (unit_id IN (SELECT auth.my_unit_ids()));

CREATE POLICY "Co-owners delete tenants of own units"
  ON tenants FOR DELETE
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- tenant_documents: co-owners read/insert/update for their tenants (if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tenant_documents') THEN
    EXECUTE 'CREATE POLICY "Co-owners read tenant_documents"
      ON tenant_documents FOR SELECT
      USING (tenant_id IN (SELECT id FROM tenants WHERE unit_id IN (SELECT auth.my_unit_ids())))';
    EXECUTE 'CREATE POLICY "Co-owners insert tenant_documents"
      ON tenant_documents FOR INSERT
      WITH CHECK (tenant_id IN (SELECT id FROM tenants WHERE unit_id IN (SELECT auth.my_unit_ids())))';
    EXECUTE 'CREATE POLICY "Co-owners update tenant_documents"
      ON tenant_documents FOR UPDATE
      USING (tenant_id IN (SELECT id FROM tenants WHERE unit_id IN (SELECT auth.my_unit_ids())))';
  END IF;
END $$;
