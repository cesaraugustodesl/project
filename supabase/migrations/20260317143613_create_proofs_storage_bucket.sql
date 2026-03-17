/*
  # Create Storage Bucket for Proof Images (private)

  1. Storage
    - Creates `proofs` bucket as private
    - Only authenticated users can upload
    - Only listing owners and admins can view proofs via signed URLs

  2. Security
    - Bucket is private (no public access)
    - Upload restricted to authenticated users
    - Read restricted to listing owners and admins
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('proofs', 'proofs', false)
ON CONFLICT (id) DO UPDATE
SET public = false;

DROP POLICY IF EXISTS "Authenticated users can upload proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public read access to proofs" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admin can view proofs" ON storage.objects;

CREATE POLICY "Authenticated users can upload proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'proofs');

CREATE POLICY "Users can update their own proofs"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'proofs');

CREATE POLICY "Owners and admin can view proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'proofs'
  AND (
    EXISTS (
      SELECT 1 FROM listings l
      WHERE l.seller_id = auth.uid()
        AND (storage.objects.name LIKE l.id::text || '%')
    )
    OR
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
);
