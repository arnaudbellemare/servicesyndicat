-- Broader RLS: building-scoped tables, union portal content, profiles, grievance_tasks.
-- Depends on functions from 20260101000006 (current_jwt_roles, jwt_managed_buildings, is_union_notification_staff).

CREATE OR REPLACE FUNCTION public.jwt_rented_unit_ids()
RETURNS text[]
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    ARRAY(
      SELECT jsonb_array_elements_text(
        COALESCE(auth.jwt()->'app_metadata', '{}'::jsonb)->'rented_units'
      )
    ),
    ARRAY[]::text[]
  );
$$;

CREATE OR REPLACE FUNCTION public.is_union_portal_user()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL
    AND NOT (
      'co_owner' = ANY(public.current_jwt_roles())
      OR 'tenant' = ANY(public.current_jwt_roles())
    );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_building(bid text)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    'admin' = ANY(public.current_jwt_roles())
    OR (
      (
        'manager' = ANY(public.current_jwt_roles())
        OR 'accountant' = ANY(public.current_jwt_roles())
        OR 'maintenance' = ANY(public.current_jwt_roles())
      )
      AND bid = ANY(public.jwt_managed_buildings())
    )
    OR (
      'board_member' = ANY(public.current_jwt_roles())
      AND EXISTS (
        SELECT 1 FROM co_owners co
        JOIN units u ON u.id = co.unit_id
        WHERE co.user_id = auth.uid() AND u.building_id::text = bid
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.can_read_building(bid text)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    public.can_manage_building(bid)
    OR EXISTS (
      SELECT 1 FROM co_owners co
      JOIN units u ON u.id = co.unit_id
      WHERE co.user_id = auth.uid() AND u.building_id::text = bid
    )
    OR EXISTS (
      SELECT 1 FROM unnest(public.jwt_rented_unit_ids()) AS ru(uid)
      JOIN units u ON u.id::text = ru.uid
      WHERE u.building_id::text = bid
    );
$$;

-- buildings (metadata)
DO $$
BEGIN
  IF to_regclass('public.buildings') IS NOT NULL THEN
    ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "buildings_select_scoped" ON buildings;
    CREATE POLICY "buildings_select_scoped"
      ON buildings FOR SELECT
      USING (public.can_read_building(id::text));
  END IF;
END $$;

-- announcements
DO $$
BEGIN
  IF to_regclass('public.announcements') IS NOT NULL THEN
    ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "announcements_select_scoped" ON announcements;
    DROP POLICY IF EXISTS "announcements_update_scoped" ON announcements;
    DROP POLICY IF EXISTS "announcements_delete_scoped" ON announcements;
    CREATE POLICY "announcements_select_scoped"
      ON announcements FOR SELECT
      USING (public.can_read_building(building_id::text));
    CREATE POLICY "announcements_write_scoped"
      ON announcements FOR INSERT
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "announcements_update_scoped"
      ON announcements FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "announcements_delete_scoped"
      ON announcements FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;

-- meetings + attendees
DO $$
BEGIN
  IF to_regclass('public.meetings') IS NOT NULL THEN
    ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "meetings_select_scoped" ON meetings;
    DROP POLICY IF EXISTS "meetings_insert_scoped" ON meetings;
    DROP POLICY IF EXISTS "meetings_update_scoped" ON meetings;
    DROP POLICY IF EXISTS "meetings_delete_scoped" ON meetings;
    CREATE POLICY "meetings_select_scoped"
      ON meetings FOR SELECT
      USING (public.can_read_building(building_id::text));
    CREATE POLICY "meetings_insert_scoped"
      ON meetings FOR INSERT
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "meetings_update_scoped"
      ON meetings FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "meetings_delete_scoped"
      ON meetings FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.meeting_attendees') IS NOT NULL THEN
    ALTER TABLE meeting_attendees ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "meeting_attendees_select" ON meeting_attendees;
    DROP POLICY IF EXISTS "meeting_attendees_insert" ON meeting_attendees;
    DROP POLICY IF EXISTS "meeting_attendees_update" ON meeting_attendees;
    DROP POLICY IF EXISTS "meeting_attendees_delete" ON meeting_attendees;
    CREATE POLICY "meeting_attendees_select"
      ON meeting_attendees FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM meetings m
          WHERE m.id = meeting_attendees.meeting_id
            AND public.can_read_building(m.building_id::text)
        )
      );
    CREATE POLICY "meeting_attendees_insert"
      ON meeting_attendees FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM meetings m
          WHERE m.id = meeting_attendees.meeting_id
            AND public.can_manage_building(m.building_id::text)
        )
      );
    CREATE POLICY "meeting_attendees_update"
      ON meeting_attendees FOR UPDATE
      USING (
        EXISTS (
          SELECT 1 FROM meetings m
          WHERE m.id = meeting_attendees.meeting_id
            AND public.can_manage_building(m.building_id::text)
        )
      );
    CREATE POLICY "meeting_attendees_delete"
      ON meeting_attendees FOR DELETE
      USING (
        EXISTS (
          SELECT 1 FROM meetings m
          WHERE m.id = meeting_attendees.meeting_id
            AND public.can_manage_building(m.building_id::text)
        )
      );
  END IF;
END $$;

-- work_orders
DO $$
BEGIN
  IF to_regclass('public.work_orders') IS NOT NULL THEN
    ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "work_orders_select_scoped" ON work_orders;
    DROP POLICY IF EXISTS "work_orders_insert_scoped" ON work_orders;
    DROP POLICY IF EXISTS "work_orders_update_scoped" ON work_orders;
    DROP POLICY IF EXISTS "work_orders_delete_scoped" ON work_orders;
    CREATE POLICY "work_orders_select_scoped"
      ON work_orders FOR SELECT
      USING (public.can_read_building(building_id::text));
    CREATE POLICY "work_orders_insert_scoped"
      ON work_orders FOR INSERT
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "work_orders_update_scoped"
      ON work_orders FOR UPDATE
      USING (public.can_manage_building(building_id::text))
      WITH CHECK (public.can_manage_building(building_id::text));
    CREATE POLICY "work_orders_delete_scoped"
      ON work_orders FOR DELETE
      USING (public.can_manage_building(building_id::text));
  END IF;
END $$;

-- Union-side: negotiations
DO $$
BEGIN
  IF to_regclass('public.negotiations') IS NOT NULL THEN
    ALTER TABLE negotiations ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "negotiations_select" ON negotiations;
    DROP POLICY IF EXISTS "negotiations_insert" ON negotiations;
    DROP POLICY IF EXISTS "negotiations_update" ON negotiations;
    DROP POLICY IF EXISTS "negotiations_delete" ON negotiations;
    CREATE POLICY "negotiations_select"
      ON negotiations FOR SELECT
      USING (public.is_union_portal_user());
    CREATE POLICY "negotiations_insert"
      ON negotiations FOR INSERT
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "negotiations_update"
      ON negotiations FOR UPDATE
      USING (public.is_union_notification_staff())
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "negotiations_delete"
      ON negotiations FOR DELETE
      USING (public.is_union_notification_staff());
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.negotiation_proposals') IS NOT NULL THEN
    ALTER TABLE negotiation_proposals ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "negotiation_proposals_select" ON negotiation_proposals;
    DROP POLICY IF EXISTS "negotiation_proposals_insert" ON negotiation_proposals;
    DROP POLICY IF EXISTS "negotiation_proposals_update" ON negotiation_proposals;
    DROP POLICY IF EXISTS "negotiation_proposals_delete" ON negotiation_proposals;
    CREATE POLICY "negotiation_proposals_select"
      ON negotiation_proposals FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM negotiations n
          WHERE n.id = negotiation_proposals.negotiation_id
            AND public.is_union_portal_user()
        )
      );
    CREATE POLICY "negotiation_proposals_insert"
      ON negotiation_proposals FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM negotiations n
          WHERE n.id = negotiation_proposals.negotiation_id
            AND public.is_union_notification_staff()
        )
      );
    CREATE POLICY "negotiation_proposals_update"
      ON negotiation_proposals FOR UPDATE
      USING (
        EXISTS (
          SELECT 1 FROM negotiations n
          WHERE n.id = negotiation_proposals.negotiation_id
            AND public.is_union_notification_staff()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM negotiations n
          WHERE n.id = negotiation_proposals.negotiation_id
            AND public.is_union_notification_staff()
        )
      );
    CREATE POLICY "negotiation_proposals_delete"
      ON negotiation_proposals FOR DELETE
      USING (
        EXISTS (
          SELECT 1 FROM negotiations n
          WHERE n.id = negotiation_proposals.negotiation_id
            AND public.is_union_notification_staff()
        )
      );
  END IF;
END $$;

-- assemblies
DO $$
BEGIN
  IF to_regclass('public.assemblies') IS NOT NULL THEN
    ALTER TABLE assemblies ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "assemblies_select" ON assemblies;
    DROP POLICY IF EXISTS "assemblies_insert" ON assemblies;
    DROP POLICY IF EXISTS "assemblies_update" ON assemblies;
    DROP POLICY IF EXISTS "assemblies_delete" ON assemblies;
    CREATE POLICY "assemblies_select"
      ON assemblies FOR SELECT
      USING (public.is_union_portal_user());
    CREATE POLICY "assemblies_insert"
      ON assemblies FOR INSERT
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "assemblies_update"
      ON assemblies FOR UPDATE
      USING (public.is_union_notification_staff())
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "assemblies_delete"
      ON assemblies FOR DELETE
      USING (public.is_union_notification_staff());
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.assembly_attendance') IS NOT NULL THEN
    ALTER TABLE assembly_attendance ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "assembly_attendance_select" ON assembly_attendance;
    DROP POLICY IF EXISTS "assembly_attendance_insert" ON assembly_attendance;
    DROP POLICY IF EXISTS "assembly_attendance_update" ON assembly_attendance;
    DROP POLICY IF EXISTS "assembly_attendance_delete" ON assembly_attendance;
    CREATE POLICY "assembly_attendance_select"
      ON assembly_attendance FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM assemblies a
          WHERE a.id = assembly_attendance.assembly_id
            AND public.is_union_portal_user()
        )
      );
    CREATE POLICY "assembly_attendance_insert"
      ON assembly_attendance FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM assemblies a
          WHERE a.id = assembly_attendance.assembly_id
            AND public.is_union_notification_staff()
        )
      );
    CREATE POLICY "assembly_attendance_update"
      ON assembly_attendance FOR UPDATE
      USING (
        EXISTS (
          SELECT 1 FROM assemblies a
          WHERE a.id = assembly_attendance.assembly_id
            AND public.is_union_notification_staff()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM assemblies a
          WHERE a.id = assembly_attendance.assembly_id
            AND public.is_union_notification_staff()
        )
      );
    CREATE POLICY "assembly_attendance_delete"
      ON assembly_attendance FOR DELETE
      USING (
        EXISTS (
          SELECT 1 FROM assemblies a
          WHERE a.id = assembly_attendance.assembly_id
            AND public.is_union_notification_staff()
        )
      );
  END IF;
END $$;

-- grievance_tasks
DO $$
BEGIN
  IF to_regclass('public.grievance_tasks') IS NOT NULL THEN
    ALTER TABLE grievance_tasks ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "grievance_tasks_select" ON grievance_tasks;
    DROP POLICY IF EXISTS "grievance_tasks_insert" ON grievance_tasks;
    DROP POLICY IF EXISTS "grievance_tasks_update" ON grievance_tasks;
    DROP POLICY IF EXISTS "grievance_tasks_delete" ON grievance_tasks;
    CREATE POLICY "grievance_tasks_select"
      ON grievance_tasks FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM grievances g
          WHERE g.id = grievance_tasks.grievance_id
            AND (g.created_by = auth.uid() OR public.is_union_notification_staff())
        )
      );
    CREATE POLICY "grievance_tasks_insert"
      ON grievance_tasks FOR INSERT
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "grievance_tasks_update"
      ON grievance_tasks FOR UPDATE
      USING (public.is_union_notification_staff())
      WITH CHECK (public.is_union_notification_staff());
    CREATE POLICY "grievance_tasks_delete"
      ON grievance_tasks FOR DELETE
      USING (public.is_union_notification_staff());
  END IF;
END $$;

-- profiles (if present)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
    DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
    CREATE POLICY "profiles_select_own"
      ON profiles FOR SELECT
      USING (id = auth.uid());
    CREATE POLICY "profiles_update_own"
      ON profiles FOR UPDATE
      USING (id = auth.uid())
      WITH CHECK (id = auth.uid());
  END IF;
END $$;
