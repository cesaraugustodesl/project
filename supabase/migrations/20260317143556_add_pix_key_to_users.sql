/*
  # Add PIX key to users table

  1. New Field
    - `pix_key` (text, nullable) - Seller's PIX key for receiving payments
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'pix_key'
  ) THEN
    ALTER TABLE users ADD COLUMN pix_key text;
  END IF;
END $$;
