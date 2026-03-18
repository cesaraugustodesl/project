/*
  # Fix proofs storage path policy

  ## Problem
  Proof files are stored as:
    listing-proofs/<listing_id>/compra.ext
    listing-proofs/<listing_id>/ingressos.ext

  The previous storage policy checked as if the object path started directly
  with the listing id, which prevents owners/admins from reading the files.

  ## Fix
  Match the real object path prefix used by the app.
*/

DROP POLICY IF EXISTS "Owners and admin can view proofs" ON storage.objects;

CREATE POLICY "Owners and admin can view proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'proofs'
  AND (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.seller_id = auth.uid()
        AND storage.objects.name LIKE 'listing-proofs/' || l.id::text || '/%'
    )
    OR
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  )
);
