/*
  # Add Payment Fields to Orders Table

  1. New Fields
    - `payment_id` (text) - ID do pagamento no Mercado Pago
    - `external_reference` (text) - Referência externa para separar pagamentos
    - `seller_payout_status` (text) - Status do pagamento ao vendedor: 'pending' | 'paid' | 'blocked'
    - `seller_transfer_deadline_at` (timestamptz) - Prazo para vendedor transferir ingresso
    - `buyer_dispute_deadline_at` (timestamptz) - Prazo para comprador contestar
  
  2. Purpose
    - Implementar sistema de ESCROW com Mercado Pago
    - Rastrear pagamentos e prazos automaticamente
    - Separar logicamente pagamentos por external_reference
*/

-- Add payment fields to orders table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'external_reference'
  ) THEN
    ALTER TABLE orders ADD COLUMN external_reference text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'seller_payout_status'
  ) THEN
    ALTER TABLE orders ADD COLUMN seller_payout_status text DEFAULT 'pending';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'seller_transfer_deadline_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN seller_transfer_deadline_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'buyer_dispute_deadline_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN buyer_dispute_deadline_at timestamptz;
  END IF;
END $$;

-- Add index for external_reference lookups
CREATE INDEX IF NOT EXISTS idx_orders_external_reference ON orders(external_reference);

-- Add index for payment_id lookups
CREATE INDEX IF NOT EXISTS idx_orders_payment_id ON orders(payment_id);
