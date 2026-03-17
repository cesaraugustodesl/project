/*
  # Add order fields for escrow, payment, and buyer confirmation

  1. New columns on orders
    - `buyer_confirmed_at` (timestamptz) - When buyer confirms receipt
    - `payment_id` (text) - Mercado Pago payment ID
    - `external_reference` (text) - External reference for payment
    - `seller_payout_status` (text) - Seller payout tracking
    - `seller_transfer_deadline_at` (timestamptz) - Deadline for seller transfer
    - `buyer_dispute_deadline_at` (timestamptz) - Deadline for buyer dispute
    - `subtotal_amount` (numeric) - Amount before fees
    - `service_fee_amount` (numeric) - Platform fee (10%)
    - `seller_amount` (numeric) - Amount seller receives
    - `price_per_ticket` (numeric) - Unit price

  2. Indexes
    - Index on external_reference and payment_id
    - Performance indexes on listings
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'buyer_confirmed_at') THEN
    ALTER TABLE orders ADD COLUMN buyer_confirmed_at timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_id') THEN
    ALTER TABLE orders ADD COLUMN payment_id text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'external_reference') THEN
    ALTER TABLE orders ADD COLUMN external_reference text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'seller_payout_status') THEN
    ALTER TABLE orders ADD COLUMN seller_payout_status text DEFAULT 'pending';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'seller_transfer_deadline_at') THEN
    ALTER TABLE orders ADD COLUMN seller_transfer_deadline_at timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'buyer_dispute_deadline_at') THEN
    ALTER TABLE orders ADD COLUMN buyer_dispute_deadline_at timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'subtotal_amount') THEN
    ALTER TABLE orders ADD COLUMN subtotal_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN service_fee_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN seller_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN price_per_ticket numeric(10,2);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_external_reference ON orders(external_reference);
CREATE INDEX IF NOT EXISTS idx_orders_payment_id ON orders(payment_id);
CREATE INDEX IF NOT EXISTS idx_listings_event_date ON listings(event_date_time);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price_per_ticket);
CREATE INDEX IF NOT EXISTS idx_listings_status_date ON listings(status, event_date_time);
