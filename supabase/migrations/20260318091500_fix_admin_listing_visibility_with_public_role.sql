/*
  # Fix admin approval visibility using public.users.role

  ## Problem
  The client-side admin panel reads listings and orders with the authenticated user token.
  Some previous policies were changed to rely only on JWT app_metadata.role = 'admin'.
  When public.users.role is updated but the JWT app_metadata is not synchronized,
  admins can see the "Aprovacoes" tab but cannot read pending listings/orders.

  ## Fix
  Recreate listings and orders admin policies allowing either:
  - JWT app_metadata role = admin
  - public.users.role = admin for the authenticated user

  This keeps the policies working even when the JWT metadata is stale.
*/

-- Listings
DROP POLICY IF EXISTS "Admin can view all listings" ON listings;
DROP POLICY IF EXISTS "Admin can update any listing" ON listings;

CREATE POLICY "Admin can view all listings"
  ON listings
  FOR SELECT
  TO authenticated
  USING (
    (status = 'verified_published')
    OR (auth.uid() = seller_id)
    OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );

CREATE POLICY "Admin can update any listing"
  ON listings
  FOR UPDATE
  TO authenticated
  USING (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  )
  WITH CHECK (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );

-- Orders
DROP POLICY IF EXISTS "Admin can view all orders" ON orders;
DROP POLICY IF EXISTS "Admin can update any order" ON orders;

CREATE POLICY "Admin can view all orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = buyer_id)
    OR (auth.uid() = seller_id)
    OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );

CREATE POLICY "Admin can update any order"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  )
  WITH CHECK (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );
