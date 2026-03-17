/*
  # Add detailed fields to buy_orders table

  1. Changes
    - Add `event_date_time` (timestamptz)
    - Add `access_type` (text)
    - Add `ticket_type` (text)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'buy_orders' AND column_name = 'event_date_time'
  ) THEN
    ALTER TABLE buy_orders ADD COLUMN event_date_time timestamptz;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'buy_orders' AND column_name = 'access_type'
  ) THEN
    ALTER TABLE buy_orders ADD COLUMN access_type text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'buy_orders' AND column_name = 'ticket_type'
  ) THEN
    ALTER TABLE buy_orders ADD COLUMN ticket_type text;
  END IF;
END $$;
