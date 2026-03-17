/*
  # Adicionar campos de taxa de serviço aos pedidos

  1. Novos campos
    - `subtotal_amount` - Valor antes da taxa
    - `service_fee_amount` - Taxa de serviço da plataforma (10%)
    - `seller_amount` - Valor que o vendedor recebe
    - `price_per_ticket` - Preço unitário do ingresso

  2. Índices de performance
    - Índice para data do evento
    - Índice para cidade
    - Índice para preço
    - Índice composto para status e data
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'subtotal_amount'
  ) THEN
    ALTER TABLE orders ADD COLUMN subtotal_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN service_fee_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN seller_amount numeric(10,2);
    ALTER TABLE orders ADD COLUMN price_per_ticket numeric(10,2);
  END IF;
END $$;

-- Índices de performance para filtros
CREATE INDEX IF NOT EXISTS idx_listings_event_date ON listings(event_date_time);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price_per_ticket);
CREATE INDEX IF NOT EXISTS idx_listings_status_date ON listings(status, event_date_time);
