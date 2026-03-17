/*
  # Fix user_score_history admin policy recursion

  ## Problem
  The "Admin can view all score history" policy queries the users table
  to check admin role, causing recursion.

  ## Fix
  Use auth.jwt() app_metadata to check admin role instead.
*/

DROP POLICY IF EXISTS "Admin can view all score history" ON user_score_history;

CREATE POLICY "Admin can view all score history"
  ON user_score_history FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = user_id)
    OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  );
