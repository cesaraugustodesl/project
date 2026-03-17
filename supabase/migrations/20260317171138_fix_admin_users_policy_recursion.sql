/*
  # Fix infinite recursion in admin users policy

  ## Problem
  The "Admin can read all users" policy was querying the `users` table itself
  to check if the current user is an admin, causing infinite recursion and 500 errors.

  ## Fix
  Replace the recursive policy with one that uses auth.jwt() app_metadata
  to check admin role, which avoids any recursion.
*/

DROP POLICY IF EXISTS "Admin can read all users" ON users;

CREATE POLICY "Admin can read all users"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = id)
    OR
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  );
