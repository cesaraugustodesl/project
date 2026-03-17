/*
  # Adicionar suporte para notificações WhatsApp

  1. Novos campos em users
    - `whatsapp_notifications_enabled` - Controle de preferência de notificações

  2. Nova tabela: notifications
    - `id` - UUID primary key
    - `user_id` - Referência ao usuário
    - `channel` - Canal de notificação (whatsapp)
    - `template_key` - Identificador do template usado
    - `payload_json` - Dados da mensagem (para auditoria)
    - `status` - Status do envio (sent, failed, skipped)
    - `error_message` - Mensagem de erro se falhou
    - `created_at` - Timestamp de criação

  3. Índices
    - Índice em users.phone para busca rápida
    - Índices em notifications para queries de log

  4. Segurança
    - RLS habilitado em notifications
    - Usuários podem ver apenas suas próprias notificações
    - Service role pode inserir notificações
*/

-- Campo para controle de notificações por usuário
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'whatsapp_notifications_enabled'
  ) THEN
    ALTER TABLE users ADD COLUMN whatsapp_notifications_enabled boolean DEFAULT true;
  END IF;
END $$;

-- Índice no telefone para busca rápida
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Tabela de log de notificações enviadas
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  channel text NOT NULL DEFAULT 'whatsapp',
  template_key text NOT NULL,
  payload_json jsonb DEFAULT '{}',
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'skipped')),
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'notifications' AND policyname = 'Users can view own notifications'
  ) THEN
    ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Users can view own notifications" ON notifications 
      FOR SELECT 
      TO authenticated 
      USING (auth.uid() = user_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'notifications' AND policyname = 'Service role can insert notifications'
  ) THEN
    CREATE POLICY "Service role can insert notifications" ON notifications 
      FOR INSERT 
      WITH CHECK (true);
  END IF;
END $$;
