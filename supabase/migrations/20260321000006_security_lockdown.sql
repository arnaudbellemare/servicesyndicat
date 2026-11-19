-- ServiceSyndicat security lockdown for shared administration tables.
-- These tables live in the shared database and are consumed by both portals.

ALTER TABLE user_building_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE building_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_building_roles_select" ON user_building_roles;
DROP POLICY IF EXISTS "user_building_roles_manage" ON user_building_roles;
DROP POLICY IF EXISTS "system_admins_select" ON system_admins;
DROP POLICY IF EXISTS "system_admins_manage" ON system_admins;
DROP POLICY IF EXISTS "building_settings_select" ON building_settings;
DROP POLICY IF EXISTS "building_settings_manage" ON building_settings;
DROP POLICY IF EXISTS "feature_flags_select" ON feature_flags;
DROP POLICY IF EXISTS "feature_flags_manage" ON feature_flags;

CREATE POLICY "user_building_roles_select" ON user_building_roles FOR SELECT USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = user_building_roles.building_id
    AND ubr.role IN ('admin', 'manager')
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);

CREATE POLICY "user_building_roles_manage" ON user_building_roles FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = user_building_roles.building_id
    AND ubr.role IN ('admin', 'manager')
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);

CREATE POLICY "system_admins_select" ON system_admins FOR SELECT USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);

CREATE POLICY "system_admins_manage" ON system_admins FOR ALL USING (
  EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);

CREATE POLICY "building_settings_select" ON building_settings FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = building_settings.building_id
    AND ubr.role IN ('admin', 'manager')
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.can_manage_buildings = true
  )
);

CREATE POLICY "building_settings_manage" ON building_settings FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = building_settings.building_id
    AND ubr.role IN ('admin', 'manager')
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.can_manage_buildings = true
  )
);

CREATE POLICY "feature_flags_select" ON feature_flags FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = feature_flags.building_id
    AND ubr.role IN ('admin', 'manager')
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);

CREATE POLICY "feature_flags_manage" ON feature_flags FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_building_roles ubr
    WHERE ubr.user_id = auth.uid()
    AND ubr.building_id = feature_flags.building_id
    AND ubr.role = 'admin'
  )
  OR EXISTS (
    SELECT 1 FROM system_admins sa
    WHERE sa.user_id = auth.uid()
    AND sa.is_super_admin = true
  )
);
