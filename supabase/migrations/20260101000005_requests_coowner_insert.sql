-- Allow co-owners to INSERT requests (Demandes et services)
-- ManagerSyndicat can then manage these requests and create work orders.

-- Helper: buildings where co-owner has units
CREATE OR REPLACE FUNCTION auth.my_building_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT DISTINCT u.building_id
  FROM units u
  WHERE u.id IN (SELECT auth.my_unit_ids());
$$;

-- Co-owners can INSERT requests for their units or common areas of their building
CREATE POLICY "Co-owners insert own requests"
  ON requests FOR INSERT
  TO authenticated
  WITH CHECK (
    (unit_id IS NOT NULL AND unit_id IN (SELECT auth.my_unit_ids()))
    OR
    (unit_id IS NULL AND building_id IN (SELECT auth.my_building_ids()))
  );
