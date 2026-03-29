-- Security hardening: JWT helpers, grievances RLS, manager request access, private storage policies.
-- Requires PostgreSQL with auth.jwt() (Supabase).

-- ── JWT helpers for RLS ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.current_jwt_roles()
RETURNS text[]
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    ARRAY(
      SELECT jsonb_array_elements_text(
        COALESCE(auth.jwt()->'app_metadata', '{}'::jsonb)->'roles'
      )
    ),
    ARRAY[]::text[]
  );
$$;

CREATE OR REPLACE FUNCTION public.jwt_managed_buildings()
RETURNS text[]
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    ARRAY(
      SELECT jsonb_array_elements_text(
        COALESCE(auth.jwt()->'app_metadata', '{}'::jsonb)->'managed_buildings'
      )
    ),
    ARRAY[]::text[]
  );
$$;

CREATE OR REPLACE FUNCTION public.is_union_notification_staff()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    NOT ('co_owner' = ANY(public.current_jwt_roles()) OR 'tenant' = ANY(public.current_jwt_roles()))
    AND (
      'admin' = ANY(public.current_jwt_roles())
      OR 'board_member' = ANY(public.current_jwt_roles())
      OR 'manager' = ANY(public.current_jwt_roles())
      OR 'accountant' = ANY(public.current_jwt_roles())
      OR 'maintenance' = ANY(public.current_jwt_roles())
    );
$$;

CREATE OR REPLACE FUNCTION public.is_managerial_staff()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    'admin' = ANY(public.current_jwt_roles())
    OR 'manager' = ANY(public.current_jwt_roles())
    OR 'accountant' = ANY(public.current_jwt_roles())
    OR 'maintenance' = ANY(public.current_jwt_roles());
$$;

-- ── Grievances ─────────────────────────────────────────────────────────────
ALTER TABLE grievances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "grievances_select" ON grievances;
CREATE POLICY "grievances_select"
  ON grievances FOR SELECT
  USING (
    created_by = auth.uid()
    OR public.is_union_notification_staff()
  );

DROP POLICY IF EXISTS "grievances_insert_authenticated" ON grievances;
CREATE POLICY "grievances_insert_authenticated"
  ON grievances FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "grievances_update_staff" ON grievances;
CREATE POLICY "grievances_update_staff"
  ON grievances FOR UPDATE
  USING (public.is_union_notification_staff())
  WITH CHECK (public.is_union_notification_staff());

DROP POLICY IF EXISTS "grievances_update_own_draft" ON grievances;
CREATE POLICY "grievances_update_own_draft"
  ON grievances FOR UPDATE
  USING (created_by = auth.uid() AND status = 'submitted')
  WITH CHECK (created_by = auth.uid());

-- ── Requests: admins all; managers by managed_buildings; board by co_owners ──
DROP POLICY IF EXISTS "Managers read requests in managed buildings" ON requests;
CREATE POLICY "Managers read requests in managed buildings"
  ON requests FOR SELECT
  USING (
    'admin' = ANY(public.current_jwt_roles())
    OR (
      public.is_managerial_staff()
      AND building_id::text = ANY(public.jwt_managed_buildings())
    )
  );

DROP POLICY IF EXISTS "Board members read requests for their buildings" ON requests;
CREATE POLICY "Board members read requests for their buildings"
  ON requests FOR SELECT
  USING (
    'board_member' = ANY(public.current_jwt_roles())
    AND EXISTS (
      SELECT 1 FROM co_owners co
      JOIN units u ON u.id = co.unit_id
      WHERE co.user_id = auth.uid()
        AND u.building_id::text = requests.building_id::text
    )
  );

DROP POLICY IF EXISTS "Managers update requests in managed buildings" ON requests;
CREATE POLICY "Managers update requests in managed buildings"
  ON requests FOR UPDATE
  USING (
    'admin' = ANY(public.current_jwt_roles())
    OR (
      public.is_managerial_staff()
      AND building_id::text = ANY(public.jwt_managed_buildings())
    )
  )
  WITH CHECK (
    'admin' = ANY(public.current_jwt_roles())
    OR (
      public.is_managerial_staff()
      AND building_id::text = ANY(public.jwt_managed_buildings())
    )
  );

DROP POLICY IF EXISTS "Board members update requests for their buildings" ON requests;
CREATE POLICY "Board members update requests for their buildings"
  ON requests FOR UPDATE
  USING (
    'board_member' = ANY(public.current_jwt_roles())
    AND EXISTS (
      SELECT 1 FROM co_owners co
      JOIN units u ON u.id = co.unit_id
      WHERE co.user_id = auth.uid()
        AND u.building_id::text = requests.building_id::text
    )
  )
  WITH CHECK (
    'board_member' = ANY(public.current_jwt_roles())
    AND EXISTS (
      SELECT 1 FROM co_owners co
      JOIN units u ON u.id = co.unit_id
      WHERE co.user_id = auth.uid()
        AND u.building_id::text = requests.building_id::text
    )
  );

-- ── Optional: grievance_attachments / grievance_comments ─────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'grievance_attachments') THEN
    EXECUTE 'ALTER TABLE grievance_attachments ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "grievance_attachments_select" ON grievance_attachments';
    EXECUTE 'CREATE POLICY "grievance_attachments_select"
      ON grievance_attachments FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM grievances g
          WHERE g.id = grievance_attachments.grievance_id
          AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
        )
      )';
    EXECUTE 'DROP POLICY IF EXISTS "grievance_attachments_insert" ON grievance_attachments';
    EXECUTE 'CREATE POLICY "grievance_attachments_insert"
      ON grievance_attachments FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM grievances g
          WHERE g.id = grievance_attachments.grievance_id
          AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
        )
      )';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'grievance_comments') THEN
    EXECUTE 'ALTER TABLE grievance_comments ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "grievance_comments_select" ON grievance_comments';
    EXECUTE 'CREATE POLICY "grievance_comments_select"
      ON grievance_comments FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM grievances g
          WHERE g.id = grievance_comments.grievance_id
          AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
        )
      )';
    EXECUTE 'DROP POLICY IF EXISTS "grievance_comments_insert" ON grievance_comments';
    EXECUTE 'CREATE POLICY "grievance_comments_insert"
      ON grievance_comments FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM grievances g
          WHERE g.id = grievance_comments.grievance_id
          AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
        )
      )';
  END IF;
END $$;

-- ── Storage: private buckets, scoped read/write ─────────────────────────────
UPDATE storage.buckets
SET public = false
WHERE id IN ('tenant-documents', 'grievance-attachments');

DROP POLICY IF EXISTS "Public read tenant-documents" ON storage.objects;
DROP POLICY IF EXISTS "Public read grievance-attachments" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload tenant-documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload grievance-attachments" ON storage.objects;
DROP POLICY IF EXISTS "Co-owners read tenant-documents for own units" ON storage.objects;
DROP POLICY IF EXISTS "Managers read tenant-documents in managed buildings" ON storage.objects;
DROP POLICY IF EXISTS "Board read tenant-documents in their buildings" ON storage.objects;
DROP POLICY IF EXISTS "Co-owners upload tenant-documents for own tenants" ON storage.objects;
DROP POLICY IF EXISTS "Read grievance-attachments with grievance access" ON storage.objects;
DROP POLICY IF EXISTS "Upload grievance-attachments with grievance access" ON storage.objects;

CREATE POLICY "Co-owners read tenant-documents for own units"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents'
    AND EXISTS (
      SELECT 1 FROM tenants t
      WHERE t.id::text = split_part(name, '/', 1)
      AND t.unit_id IN (SELECT auth.my_unit_ids())
    )
  );

CREATE POLICY "Managers read tenant-documents in managed buildings"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents'
    AND EXISTS (
      SELECT 1 FROM tenants t
      JOIN units u ON u.id = t.unit_id
      WHERE t.id::text = split_part(name, '/', 1)
      AND u.building_id::text = ANY(public.jwt_managed_buildings())
      AND public.is_managerial_staff()
    )
  );

CREATE POLICY "Board read tenant-documents in their buildings"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents'
    AND 'board_member' = ANY(public.current_jwt_roles())
    AND EXISTS (
      SELECT 1 FROM tenants t
      JOIN units u ON u.id = t.unit_id
      JOIN co_owners co ON co.unit_id = u.id AND co.user_id = auth.uid()
      WHERE t.id::text = split_part(name, '/', 1)
    )
  );

CREATE POLICY "Co-owners upload tenant-documents for own tenants"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'tenant-documents'
    AND EXISTS (
      SELECT 1 FROM tenants t
      WHERE t.id::text = split_part(name, '/', 1)
      AND t.unit_id IN (SELECT auth.my_unit_ids())
    )
  );

CREATE POLICY "Read grievance-attachments with grievance access"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'grievance-attachments'
    AND EXISTS (
      SELECT 1 FROM grievances g
      WHERE g.id::text = split_part(name, '/', 1)
      AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
    )
  );

CREATE POLICY "Upload grievance-attachments with grievance access"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'grievance-attachments'
    AND EXISTS (
      SELECT 1 FROM grievances g
      WHERE g.id::text = split_part(name, '/', 1)
      AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
    )
  );
