/*
  # Create base tables for IngressoSeguro marketplace

  1. New Tables
    - `users` - User profiles linked to auth.users
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text)
      - `cpf` (text, unique)
      - `phone` (text)
      - `birth_date` (text)
      - `role` (text: buyer, seller, admin)
      - `kyc_status` (text: pending, basic_ok, blocked)
      - `created_at` (timestamptz)
    
    - `listings` - Ticket listings for sale
      - `id` (uuid, primary key)
      - `seller_id` (uuid, references users)
      - `event_title` (text)
      - `event_date_time` (timestamptz)
      - `city` (text, nullable)
      - `access_type` (text: PASSAPORTE, DIA_UNICO)
      - `ticket_type` (text: INTEIRA, MEIA)
      - `quantity_total` (integer)
      - `quantity_available` (integer)
      - `price_per_ticket` (numeric)
      - `currency` (text, default BRL)
      - `status` (text: draft, awaiting_proof_1, awaiting_proof_2, under_review, rejected, verified_published, sold_out, paused)
      - `rejection_reason` (text, nullable)
      - `platform_id` (text)
      - `created_at` (timestamptz)

    - `orders` - Purchase orders
      - `id` (uuid, primary key)
      - `listing_id` (uuid, references listings)
      - `seller_id` (uuid, references users)
      - `buyer_id` (uuid, references users)
      - `platform_id` (text)
      - `quantity` (integer)
      - `total_amount` (numeric)
      - `payment_status` (text)
      - `escrow_status` (text)
      - `status` (text)
      - `buyer_ingresse_email` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users: authenticated users can read/update own profile
    - Listings: public read for published, sellers manage own
    - Orders: buyers and sellers can view their own orders
*/

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  cpf text UNIQUE NOT NULL,
  phone text NOT NULL,
  birth_date text NOT NULL,
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  kyc_status text NOT NULL DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'basic_ok', 'blocked')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admin can read all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- ============================================
-- LISTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_id text NOT NULL DEFAULT '',
  event_id text,
  event_title text NOT NULL,
  event_date_time timestamptz NOT NULL,
  city text,
  access_type text NOT NULL CHECK (access_type IN ('PASSAPORTE', 'DIA_UNICO')),
  ticket_type text NOT NULL CHECK (ticket_type IN ('INTEIRA', 'MEIA')),
  quantity_total integer NOT NULL CHECK (quantity_total > 0),
  quantity_available integer NOT NULL CHECK (quantity_available >= 0),
  price_per_ticket numeric(10,2) NOT NULL CHECK (price_per_ticket > 0),
  currency text NOT NULL DEFAULT 'BRL',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'awaiting_proof_1', 'awaiting_proof_2', 'under_review', 'rejected', 'verified_published', 'sold_out', 'paused')),
  rejection_reason text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published listings"
  ON listings FOR SELECT
  USING (status = 'verified_published');

CREATE POLICY "Sellers can view own listings"
  ON listings FOR SELECT
  TO authenticated
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can insert own listings"
  ON listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own listings"
  ON listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Admin can view all listings"
  ON listings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin can update any listing"
  ON listings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON listings(created_at DESC);

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES users(id),
  buyer_id uuid NOT NULL REFERENCES users(id),
  platform_id text NOT NULL DEFAULT '',
  quantity integer NOT NULL CHECK (quantity > 0),
  total_amount numeric(10,2) NOT NULL CHECK (total_amount > 0),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  escrow_status text NOT NULL DEFAULT 'holding' CHECK (escrow_status IN ('holding', 'released_to_seller', 'cancelled', 'in_dispute')),
  status text NOT NULL DEFAULT 'awaiting_transfer',
  buyer_ingresse_email text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = seller_id);

CREATE POLICY "Buyers can insert orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = buyer_id)
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Sellers can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Admin can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin can update any order"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing_id ON orders(listing_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
