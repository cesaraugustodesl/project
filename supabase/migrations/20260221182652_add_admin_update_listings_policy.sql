/*
  # Add admin update policy for listings

  ## Problem
  The admin user (cesar.adm@outlook.com.br) could not approve or reject listings
  because the existing UPDATE RLS policy only allows sellers to update their own listings.

  ## Changes
  - Add UPDATE policy allowing the admin user to update any listing (for approvals/rejections)
  - Admin is identified by their fixed user ID from auth.users
*/

DO $$
DECLARE
  admin_id uuid;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE email = 'cesar.adm@outlook.com.br';

  IF admin_id IS NOT NULL THEN
    EXECUTE format(
      'CREATE POLICY "Admin can update any listing"
        ON listings FOR UPDATE
        TO authenticated
        USING (auth.uid() = %L)
        WITH CHECK (auth.uid() = %L)',
      admin_id, admin_id
    );
  END IF;
END $$;
