/*
  # Add SOCIAL ticket type to listings

  1. Changes
    - Modify ticket_type check constraint to include 'SOCIAL' option
    - This allows sellers to list social tickets (meia-entrada social)
  
  2. Notes
    - No data loss - existing tickets remain unchanged
    - No RLS changes needed
*/

-- Drop the existing constraint
ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_ticket_type_check;

-- Add new constraint with SOCIAL option
ALTER TABLE listings ADD CONSTRAINT listings_ticket_type_check 
  CHECK (ticket_type IN ('INTEIRA', 'MEIA', 'SOCIAL'));
