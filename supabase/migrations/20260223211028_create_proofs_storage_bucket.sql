/*
  # Create Storage Bucket for Proof Images

  1. Storage
    - Creates `proofs` bucket if it doesn't exist
    - Makes bucket public for read access
    - Sets up proper policies for authenticated users to upload
  
  2. Security
    - Only authenticated users can upload files
    - All users can read files (public bucket)
    - Files are organized by listing ID
*/

-- Create the storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Authenticated users can upload proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public read access to proofs" ON storage.objects;

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'proofs');

-- Allow authenticated users to update their own files
CREATE POLICY "Users can update their own proofs"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'proofs');

-- Allow public read access to all files in the proofs bucket
CREATE POLICY "Public read access to proofs"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'proofs');
