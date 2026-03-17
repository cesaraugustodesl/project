/*
  # Add Delete Policy for Listings

  1. Changes
    - Add DELETE policy for sellers to delete their own listings
    - Policy checks that seller owns the listing
  
  2. Security
    - Only sellers can delete their own listings
    - RLS remains enabled
*/

CREATE POLICY "Sellers can delete own listings"
  ON listings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);
