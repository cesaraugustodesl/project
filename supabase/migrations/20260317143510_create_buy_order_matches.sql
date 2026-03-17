/*
  # Create buy_order_matches table

  1. New Tables
    - `buy_order_matches` - Matches between buy orders and listings
      - `id` (uuid, primary key)
      - `buy_order_id` (uuid, references buy_orders)
      - `listing_id` (uuid, references listings)
      - `seller_id` (uuid, references users)
      - `buyer_id` (uuid, references users)
      - `quantity` (integer)
      - `price_per_ticket` (numeric)
      - `status` (text)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Buyers and sellers can view their own matches
    - Sellers can create and update matches
*/

CREATE TABLE IF NOT EXISTS buy_order_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buy_order_id uuid NOT NULL REFERENCES buy_orders(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES users(id),
  buyer_id uuid NOT NULL REFERENCES users(id),
  quantity integer NOT NULL CHECK (quantity > 0),
  price_per_ticket numeric NOT NULL CHECK (price_per_ticket > 0),
  status text NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'order_created', 'expired', 'cancelled')),
  expires_at timestamptz DEFAULT (now() + interval '30 minutes'),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE buy_order_matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own buy order matches as buyer"
  ON buy_order_matches FOR SELECT
  TO authenticated
  USING (auth.uid() = buyer_id);

CREATE POLICY "Users can view their own buy order matches as seller"
  ON buy_order_matches FOR SELECT
  TO authenticated
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can create buy order matches"
  ON buy_order_matches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their buy order matches"
  ON buy_order_matches FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Buyers can delete their own buy order matches"
  ON buy_order_matches FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM buy_orders
      WHERE buy_orders.id = buy_order_matches.buy_order_id
      AND buy_orders.buyer_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_buy_order_matches_buy_order_id ON buy_order_matches(buy_order_id);
CREATE INDEX IF NOT EXISTS idx_buy_order_matches_seller_id ON buy_order_matches(seller_id);
CREATE INDEX IF NOT EXISTS idx_buy_order_matches_buyer_id ON buy_order_matches(buyer_id);
CREATE INDEX IF NOT EXISTS idx_buy_order_matches_status ON buy_order_matches(status);
