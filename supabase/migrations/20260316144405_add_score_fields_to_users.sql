/*
  # Adicionar sistema de score de usuários

  1. Novos campos em users
    - `seller_score` - Score como vendedor (0-100, padrão 50)
    - `buyer_score` - Score como comprador (0-100, padrão 50)
    - `seller_tier` - Tier do vendedor (new, bronze, silver, gold, platinum)
    - `buyer_tier` - Tier do comprador (new, bronze, silver, gold, platinum)
    - `score_updated_at` - Última atualização do score
    - `risk_flag` - Flag de usuário com risco
    - `risk_reason` - Motivo da flag de risco

  2. Nova tabela: user_score_history
    - Histórico de scores para auditoria e gráficos
    - Armazena breakdown detalhado de cada cálculo

  3. Índices
    - Índices para queries de ranking e filtros
    - Índice especial para usuários com risco

  4. Segurança
    - RLS habilitado
    - Usuários podem ver próprio histórico
    - Admins podem ver todos
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'seller_score') THEN
    ALTER TABLE users ADD COLUMN seller_score integer DEFAULT 50 CHECK (seller_score >= 0 AND seller_score <= 100);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'buyer_score') THEN
    ALTER TABLE users ADD COLUMN buyer_score integer DEFAULT 50 CHECK (buyer_score >= 0 AND buyer_score <= 100);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'seller_tier') THEN
    ALTER TABLE users ADD COLUMN seller_tier text DEFAULT 'new' CHECK (seller_tier IN ('new', 'bronze', 'silver', 'gold', 'platinum'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'buyer_tier') THEN
    ALTER TABLE users ADD COLUMN buyer_tier text DEFAULT 'new' CHECK (buyer_tier IN ('new', 'bronze', 'silver', 'gold', 'platinum'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'score_updated_at') THEN
    ALTER TABLE users ADD COLUMN score_updated_at timestamptz DEFAULT now();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'risk_flag') THEN
    ALTER TABLE users ADD COLUMN risk_flag boolean DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'risk_reason') THEN
    ALTER TABLE users ADD COLUMN risk_reason text;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS user_score_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_score integer NOT NULL,
  buyer_score integer NOT NULL,
  seller_tier text NOT NULL,
  buyer_tier text NOT NULL,
  score_breakdown jsonb NOT NULL DEFAULT '{}',
  calculated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_score_history_user_id ON user_score_history(user_id);
CREATE INDEX IF NOT EXISTS idx_score_history_calculated_at ON user_score_history(calculated_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_seller_score ON users(seller_score DESC);
CREATE INDEX IF NOT EXISTS idx_users_buyer_score ON users(buyer_score DESC);
CREATE INDEX IF NOT EXISTS idx_users_seller_tier ON users(seller_tier);
CREATE INDEX IF NOT EXISTS idx_users_risk_flag ON users(risk_flag) WHERE risk_flag = true;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_score_history' AND policyname = 'Users can view own score history'
  ) THEN
    ALTER TABLE user_score_history ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Users can view own score history" ON user_score_history FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_score_history' AND policyname = 'Admin can view all score history'
  ) THEN
    CREATE POLICY "Admin can view all score history" ON user_score_history FOR SELECT TO authenticated
      USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_score_history' AND policyname = 'Service role can insert score history'
  ) THEN
    CREATE POLICY "Service role can insert score history" ON user_score_history FOR INSERT WITH CHECK (true);
  END IF;
END $$;
