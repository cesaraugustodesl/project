/*
  # Create listing_proofs table

  ## Problem
  Some environments have the proofs bucket configured, but are missing the
  relational table that stores proof metadata tied to each listing.
  In that state, uploads can reach storage while the admin queue remains empty.

  ## Fix
  - Create `public.listing_proofs`
  - Add indexes for listing lookups
  - Enable RLS
  - Allow sellers to manage proofs for their own listings
  - Allow admins to review all proofs
*/

CREATE TABLE IF NOT EXISTS public.listing_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  proof_type text NOT NULL CHECK (proof_type IN ('PRINT_COMPRA', 'PRINT_INGRESSOS', 'PRINT_TRANSFERENCIA')),
  file_url text NOT NULL,
  extracted_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  validation_status text NOT NULL DEFAULT 'pending' CHECK (validation_status IN ('pending', 'approved', 'rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_listing_proofs_listing_id
  ON public.listing_proofs (listing_id);

CREATE INDEX IF NOT EXISTS idx_listing_proofs_created_at
  ON public.listing_proofs (created_at DESC);

ALTER TABLE public.listing_proofs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Sellers can view own listing proofs" ON public.listing_proofs;
DROP POLICY IF EXISTS "Sellers can insert own listing proofs" ON public.listing_proofs;
DROP POLICY IF EXISTS "Sellers can update own listing proofs" ON public.listing_proofs;
DROP POLICY IF EXISTS "Admins can view all listing proofs" ON public.listing_proofs;
DROP POLICY IF EXISTS "Admins can update all listing proofs" ON public.listing_proofs;

CREATE POLICY "Sellers can view own listing proofs"
  ON public.listing_proofs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_proofs.listing_id
        AND l.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can insert own listing proofs"
  ON public.listing_proofs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_proofs.listing_id
        AND l.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can update own listing proofs"
  ON public.listing_proofs
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_proofs.listing_id
        AND l.seller_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_proofs.listing_id
        AND l.seller_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all listing proofs"
  ON public.listing_proofs
  FOR SELECT
  TO authenticated
  USING (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all listing proofs"
  ON public.listing_proofs
  FOR UPDATE
  TO authenticated
  USING (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  )
  WITH CHECK (
    ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role = 'admin'
    )
  );
