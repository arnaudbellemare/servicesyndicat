-- ServiceSyndicat Setup Migration
-- Run this on your Supabase project after connecting.
-- Adapt table names and columns to match your existing schema.

-- ============================================
-- 1. cross_portal_notifications
-- ============================================
CREATE TABLE IF NOT EXISTS cross_portal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  source_portal text NOT NULL CHECK (source_portal IN ('manager', 'service')),
  target_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  target_building_id uuid,
  target_unit_id uuid,
  title text NOT NULL,
  message text,
  data jsonb DEFAULT '{}',
  action_url text,
  priority text DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  created_at timestamptz DEFAULT now(),
  read_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_cross_portal_notifications_target_user
  ON cross_portal_notifications(target_user_id);
CREATE INDEX IF NOT EXISTS idx_cross_portal_notifications_read_at
  ON cross_portal_notifications(read_at) WHERE read_at IS NULL;

-- RLS for cross_portal_notifications
ALTER TABLE cross_portal_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notifications"
  ON cross_portal_notifications FOR SELECT
  USING (auth.uid() = target_user_id);

CREATE POLICY "Users update own read_at"
  ON cross_portal_notifications FOR UPDATE
  USING (auth.uid() = target_user_id)
  WITH CHECK (auth.uid() = target_user_id);

-- ============================================
-- 2. condo_fees penalty columns (if missing)
-- ============================================
ALTER TABLE condo_fees
  ADD COLUMN IF NOT EXISTS penalty_type text CHECK (penalty_type IN ('late_fee', 'nsf_fee', 'admin_fee')),
  ADD COLUMN IF NOT EXISTS penalty_reason text,
  ADD COLUMN IF NOT EXISTS penalty_tenant_related boolean DEFAULT false;

-- ============================================
-- 3. co_owners user_id (for RLS)
-- ============================================
-- Ensure co_owners has user_id to map auth.uid() → unit access
ALTER TABLE co_owners ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_co_owners_user_id ON co_owners(user_id);

-- ============================================
-- 4. Helper function for RLS
-- ============================================
CREATE OR REPLACE FUNCTION auth.my_unit_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT unit_id FROM co_owners WHERE user_id = auth.uid();
$$;

-- Alternative: if using app_metadata.owned_units, you need a custom JWT claim
-- and a function that reads it. The co_owners.user_id approach is simpler.

-- ============================================
-- 5. RLS policies (example - adapt table names)
-- ============================================
-- Enable RLS on tables used by ServiceSyndicat
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE condo_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running (optional)
-- DROP POLICY IF EXISTS "Co-owners read own units" ON units;
-- etc.

-- Units: co-owners read own units
CREATE POLICY "Co-owners read own units"
  ON units FOR SELECT
  USING (id IN (SELECT auth.my_unit_ids()));

-- Tenants: co-owners read tenants of own units
CREATE POLICY "Co-owners read tenants of own units"
  ON tenants FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- Condo fees: co-owners read own fees
CREATE POLICY "Co-owners read own fees"
  ON condo_fees FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- Requests: co-owners read requests for own units
CREATE POLICY "Co-owners read own requests"
  ON requests FOR SELECT
  USING (unit_id IN (SELECT auth.my_unit_ids()));

-- ============================================
-- 6. Storage buckets
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('tenant-documents', 'tenant-documents', false, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png']),
  ('grievance-attachments', 'grievance-attachments', false, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage policies: authenticated users can upload to their own paths
CREATE POLICY "Authenticated upload tenant-documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'tenant-documents');

DROP POLICY IF EXISTS "Public read tenant-documents" ON storage.objects;
CREATE POLICY "Signed read tenant-documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'tenant-documents');

CREATE POLICY "Authenticated upload grievance-attachments"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'grievance-attachments');

DROP POLICY IF EXISTS "Public read grievance-attachments" ON storage.objects;
CREATE POLICY "Signed read grievance-attachments"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'grievance-attachments');
