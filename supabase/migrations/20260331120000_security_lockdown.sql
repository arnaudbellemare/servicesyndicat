-- Production security lockdown: RLS on admin/audit-style tables, storage buckets private,
-- and explicit denial patterns for tables that ship in generated types but had no policies.
-- Depends on public.can_read_building / can_manage_building / current_jwt_roles (migrations 06–07).

-- ── Storage: ensure sensitive buckets are not public ─────────────────────────
UPDATE storage.buckets
SET public = false
WHERE id IN ('tenant-documents', 'grievance-attachments');

-- ── building_settings ──────────────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.building_settings') IS NOT NULL THEN
    ALTER TABLE building_settings ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "building_settings_select_scoped" ON building_settings;
    DROP POLICY IF EXISTS "building_settings_mutate_scoped" ON building_settings;
    CREATE POLICY "building_settings_select_scoped"
      ON building_settings FOR SELECT
      USING (public.can_read_building(building_id::text));
    CREATE POLICY "building_settings_mutate_scoped"
      ON building_settings FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "building_settings_insert_scoped"
      ON building_settings FOR INSERT
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "building_settings_delete_scoped"
      ON building_settings FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;

-- ── audit_logs (no anon inserts; readers must already pass building scope) ─
DO $$
BEGIN
  IF to_regclass('public.audit_logs') IS NOT NULL THEN
    ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "audit_logs_select_scoped" ON audit_logs;
    CREATE POLICY "audit_logs_select_scoped"
      ON audit_logs FOR SELECT
      USING (
        building_id IS NOT NULL
        AND public.can_read_building(building_id::text)
      );
  END IF;
END $$;

-- ── user_building_roles (JWT app_metadata should stay in sync; DB is source for some flows) ─
DO $$
BEGIN
  IF to_regclass('public.user_building_roles') IS NOT NULL THEN
    ALTER TABLE user_building_roles ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "user_building_roles_select" ON user_building_roles;
    DROP POLICY IF EXISTS "user_building_roles_insert" ON user_building_roles;
    DROP POLICY IF EXISTS "user_building_roles_update" ON user_building_roles;
    DROP POLICY IF EXISTS "user_building_roles_delete" ON user_building_roles;
    CREATE POLICY "user_building_roles_select"
      ON user_building_roles FOR SELECT
      USING (
        user_id = auth.uid()
        OR public.can_manage_building(building_id::text)
      );
    CREATE POLICY "user_building_roles_insert"
      ON user_building_roles FOR INSERT
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "user_building_roles_update"
      ON user_building_roles FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "user_building_roles_delete"
      ON user_building_roles FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;

-- ── email_templates ─────────────────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.email_templates') IS NOT NULL THEN
    ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "email_templates_select" ON email_templates;
    DROP POLICY IF EXISTS "email_templates_insert" ON email_templates;
    DROP POLICY IF EXISTS "email_templates_update" ON email_templates;
    DROP POLICY IF EXISTS "email_templates_delete" ON email_templates;
    CREATE POLICY "email_templates_select"
      ON email_templates FOR SELECT
      USING (
        (building_id IS NOT NULL AND public.can_read_building(building_id::text))
        OR (
          building_id IS NULL
          AND 'admin' = ANY(public.current_jwt_roles())
        )
      );
    CREATE POLICY "email_templates_insert"
      ON email_templates FOR INSERT
      WITH CHECK (
        (building_id IS NOT NULL AND public.can_manage_building(building_id::text))
        OR (
          building_id IS NULL
          AND 'admin' = ANY(public.current_jwt_roles())
        )
      );
    CREATE POLICY "email_templates_update"
      ON email_templates FOR UPDATE
      USING (
        (building_id IS NOT NULL AND public.can_manage_building(building_id::text))
        OR (
          building_id IS NULL
          AND 'admin' = ANY(public.current_jwt_roles())
        )
      )
      WITH CHECK (
        (building_id IS NOT NULL AND public.can_manage_building(building_id::text))
        OR (
          building_id IS NULL
          AND 'admin' = ANY(public.current_jwt_roles())
        )
      );
    CREATE POLICY "email_templates_delete"
      ON email_templates FOR DELETE
      USING (
        (building_id IS NOT NULL AND public.can_manage_building(building_id::text))
        OR (
          building_id IS NULL
          AND 'admin' = ANY(public.current_jwt_roles())
        )
      );
  END IF;
END $$;

-- ── export_jobs ─────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.export_jobs') IS NOT NULL THEN
    ALTER TABLE export_jobs ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "export_jobs_select" ON export_jobs;
    DROP POLICY IF EXISTS "export_jobs_insert" ON export_jobs;
    DROP POLICY IF EXISTS "export_jobs_update" ON export_jobs;
    CREATE POLICY "export_jobs_select"
      ON export_jobs FOR SELECT
      USING (
        requested_by = auth.uid()
        OR (
          building_id IS NOT NULL
          AND public.can_manage_building(building_id::text)
        )
      );
    CREATE POLICY "export_jobs_insert"
      ON export_jobs FOR INSERT
      WITH CHECK (
        (building_id IS NOT NULL AND public.can_manage_building(building_id::text))
        OR (building_id IS NULL AND requested_by = auth.uid())
      );
    CREATE POLICY "export_jobs_update"
      ON export_jobs FOR UPDATE
      USING (
        requested_by = auth.uid()
        OR (
          building_id IS NOT NULL
          AND public.can_manage_building(building_id::text)
        )
      )
      WITH CHECK (
        requested_by = auth.uid()
        OR (
          building_id IS NOT NULL
          AND public.can_manage_building(building_id::text)
        )
      );
  END IF;
END $$;

-- ── saved_reports ───────────────────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.saved_reports') IS NOT NULL THEN
    ALTER TABLE saved_reports ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "saved_reports_select" ON saved_reports;
    DROP POLICY IF EXISTS "saved_reports_insert" ON saved_reports;
    DROP POLICY IF EXISTS "saved_reports_update" ON saved_reports;
    DROP POLICY IF EXISTS "saved_reports_delete" ON saved_reports;
    CREATE POLICY "saved_reports_select"
      ON saved_reports FOR SELECT
      USING (public.can_manage_building(building_id::text));
    CREATE POLICY "saved_reports_insert"
      ON saved_reports FOR INSERT
      WITH CHECK (
        public.can_manage_building(building_id::text)
        AND (created_by IS NULL OR created_by = auth.uid())
      );
    CREATE POLICY "saved_reports_update"
      ON saved_reports FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "saved_reports_delete"
      ON saved_reports FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;
