/*
  # Add delete policy for listings and setor field

  1. Changes
    - Add DELETE policy for sellers on their own listings
    - Add `setor` column (text, nullable) for ticket sector/area
    - Add SOCIAL to ticket_type constraint
*/

CREATE POLICY "Sellers can delete own listings"
  ON listings FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'setor'
  ) THEN
    ALTER TABLE listings ADD COLUMN setor text;
  END IF;
END $$;

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_ticket_type_check;
ALTER TABLE listings ADD CONSTRAINT listings_ticket_type_check 
  CHECK (ticket_type IN ('INTEIRA', 'MEIA', 'SOCIAL'));
