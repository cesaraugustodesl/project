/*
  # Add setor field to listings table

  1. Changes
    - Add `setor` column (text) to listings table to store the ticket sector/area information
  
  2. Notes
    - Field is optional (nullable) as existing listings may not have this information
    - No RLS changes needed as policies are already in place
*/

-- Add setor column to listings table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'setor'
  ) THEN
    ALTER TABLE listings ADD COLUMN setor text;
  END IF;
END $$;
