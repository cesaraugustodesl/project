/*
  # Tornar bucket de comprovantes privado

  1. Alterações
    - Tornar bucket 'proofs' privado (remover acesso público)
    - Remover política de leitura pública existente
    - Adicionar política RLS restritiva: apenas dono do listing ou admin podem ver comprovantes

  2. Segurança
    - Comprovantes só podem ser acessados por vendedores dos listings ou admins
    - Requer autenticação para qualquer acesso
    - URLs assinadas devem ser usadas no frontend para acesso temporário
*/

-- Tornar bucket privado (remover acesso público)
UPDATE storage.buckets SET public = false WHERE id = 'proofs';

-- Remover política de leitura pública
DROP POLICY IF EXISTS "Public read access to proofs" ON storage.objects;

-- Nova política: apenas o dono do listing ou admin pode ver o comprovante
DROP POLICY IF EXISTS "Owners and admin can view proofs" ON storage.objects;

CREATE POLICY "Owners and admin can view proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'proofs'
  AND (
    -- O usuário é dono do listing (vendedor)
    EXISTS (
      SELECT 1 FROM listings l
      WHERE l.seller_id = auth.uid()
        AND (storage.objects.name LIKE l.id::text || '%')
    )
    OR
    -- O usuário é admin
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
);
