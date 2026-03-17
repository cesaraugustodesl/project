DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'whatsapp_notifications_enabled'
  ) THEN
    ALTER TABLE users ADD COLUMN whatsapp_notifications_enabled boolean DEFAULT true;
  END IF;
END $$;

-- Índice para busca por telefone
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

