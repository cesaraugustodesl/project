/*
  # Make city column nullable in listings table

  1. Changes
    - Alter `city` column to be nullable since we removed it from the form
    - The city information is not essential for ticket validation
  
  2. Notes
    - No data loss as existing records will keep their city values
    - No RLS changes needed
*/

-- Make city column nullable
ALTER TABLE listings ALTER COLUMN city DROP NOT NULL;
