/*
  # Fix all admin policies with recursive users table queries

  ## Problem
  Multiple policies on listings and orders tables were doing
  SELECT FROM users to check admin role, causing 500 errors
  due to infinite recursion when RLS is evaluated.

  ## Fix
  Replace all recursive admin checks with auth.jwt() app_metadata lookup.
  This avoids any database query to check role.

  ## Tables affected
  - listings: Admin can view all listings, Admin can update any listing
  - orders: Admin can view all orders, Admin can update any order
*/

-- Fix listings admin policies
DROP POLICY IF EXISTS "Admin can view all listings" ON listings;
DROP POLICY IF EXISTS "Admin can update any listing" ON listings;

CREATE POLICY "Admin can view all listings"
  ON listings FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = seller_id)
    OR (status = 'verified_published')
    OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  );

CREATE POLICY "Admin can update any listing"
  ON listings FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Fix orders admin policies
DROP POLICY IF EXISTS "Admin can view all orders" ON orders;
DROP POLICY IF EXISTS "Admin can update any order" ON orders;

CREATE POLICY "Admin can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = buyer_id)
    OR (auth.uid() = seller_id)
    OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  );

CREATE POLICY "Admin can update any order"
  ON orders FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
