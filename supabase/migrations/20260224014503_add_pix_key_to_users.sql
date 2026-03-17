/*
  # Add PIX Key to Users Table

  1. New Field
    - `pix_key` (text) - Chave PIX do vendedor para receber pagamentos
  
  2. Purpose
    - Permitir que vendedores cadastrem sua chave PIX
    - Necessário para liberar pagamentos do escrow
    - Campo opcional para compradores, obrigatório para vendedores que queiram vender
*/

-- Add pix_key field to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'pix_key'
  ) THEN
    ALTER TABLE users ADD COLUMN pix_key text;
  END IF;
END $$;
