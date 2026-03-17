/*
  # Add DELETE policy for buy_order_matches
  
  1. Changes
    - Add DELETE policy to allow buyers to delete their buy order matches (triggered by CASCADE)
    - This enables buyers to delete their buy orders which will automatically delete related matches
  
  2. Security
    - Policy ensures only the buyer can delete matches related to their buy orders
*/

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Buyers can delete their own buy order matches" ON buy_order_matches;

-- Add DELETE policy for buy_order_matches
CREATE POLICY "Buyers can delete their own buy order matches"
  ON buy_order_matches
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM buy_orders
      WHERE buy_orders.id = buy_order_matches.buy_order_id
      AND buy_orders.buyer_id = auth.uid()
    )
  );
