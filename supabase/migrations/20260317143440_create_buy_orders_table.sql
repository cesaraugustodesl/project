/*
  # Create buy_orders table (order book)

  1. New Tables
    - `buy_orders` - Buyer interest bids for events
      - `id` (uuid, primary key)
      - `buyer_id` (uuid, FK to users)
      - `event_name` (text)
      - `city` (text, nullable)
      - `quantity` (int)
      - `max_price_per_ticket` (numeric)
      - `status` (text: open, matched, cancelled, expired)
      - `notes` (text, nullable)
      - `created_at` (timestamptz)
      - `expires_at` (timestamptz, nullable)

  2. Security
    - Enable RLS
    - Anyone can view open buy orders
    - Buyers can manage their own buy orders
*/

CREATE TABLE IF NOT EXISTS buy_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_name text NOT NULL,
  city text,
  quantity int NOT NULL DEFAULT 1,
  max_price_per_ticket numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'cancelled', 'expired')),
  notes text,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz
);

ALTER TABLE buy_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open buy orders"
  ON buy_orders FOR SELECT
  USING (status = 'open');

CREATE POLICY "Buyers can view own buy orders"
  ON buy_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = buyer_id);

CREATE POLICY "Buyers can insert their own buy orders"
  ON buy_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update their own buy orders"
  ON buy_orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = buyer_id)
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can delete their own buy orders"
  ON buy_orders FOR DELETE
  TO authenticated
  USING (auth.uid() = buyer_id);

CREATE INDEX IF NOT EXISTS buy_orders_status_idx ON buy_orders(status);
CREATE INDEX IF NOT EXISTS buy_orders_buyer_id_idx ON buy_orders(buyer_id);
CREATE INDEX IF NOT EXISTS buy_orders_created_at_idx ON buy_orders(created_at DESC);
