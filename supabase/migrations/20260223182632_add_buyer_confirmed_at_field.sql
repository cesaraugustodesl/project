/*
  # Adicionar campo de confirmação do comprador

  1. Alterações
    - Adiciona coluna `buyer_confirmed_at` na tabela `orders`
      - Registra quando o comprador confirma manualmente que recebeu a transferência
      - Permite que o comprador acelere a liberação do pagamento
    
  2. Notas
    - Campo opcional (pode ser null)
    - Quando preenchido, indica que o comprador confirmou o recebimento antes do prazo automático
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'buyer_confirmed_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN buyer_confirmed_at timestamptz;
  END IF;
END $$;
