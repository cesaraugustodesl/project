import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function createAuthedClient(authToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${authToken}` } } }
  );
}

function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function resolveProofType(filePath: string) {
  const normalizedPath = filePath.toLowerCase();

  if (normalizedPath.includes('ingressos')) return 'PRINT_INGRESSOS';
  if (normalizedPath.includes('transfer')) return 'PRINT_TRANSFERENCIA';
  return 'PRINT_COMPRA';
}

async function loadProofsFromStorage(supabase: any, listingId: string) {
  const folder = `listing-proofs/${listingId}`;
  const { data: files, error } = await supabase.storage
    .from('proofs')
    .list(folder, { limit: 20, sortBy: { column: 'name', order: 'asc' } });

  if (error) {
    console.error('Approval queue storage fallback error:', { listingId, error });
    return [];
  }

  const validFiles = (files || []).filter((file: any) => file.name && !file.name.endsWith('/'));

  return Promise.all(
    validFiles.map(async (file: any) => {
      const filePath = `${folder}/${file.name}`;
      const { data, error: signedUrlError } = await supabase.storage.from('proofs').createSignedUrl(filePath, 3600);

      return {
        id: `storage-${listingId}-${file.name}`,
        listing_id: listingId,
        proof_type: resolveProofType(file.name),
        file_url: filePath,
        extracted_json: null,
        validation_status: 'pending',
        notes: 'Arquivo recuperado diretamente do bucket.',
        created_at: file.created_at || null,
        signed_url: signedUrlError ? null : data?.signedUrl || null,
      };
    })
  );
}

export async function POST(request: NextRequest) {
  try {
    const { auth_token } = await request.json();

    if (!auth_token) {
      return NextResponse.json({ error: 'Missing auth token' }, { status: 400 });
    }

    const authedClient = createAuthedClient(auth_token);
    const {
      data: { user },
      error: authError,
    } = await authedClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await authedClient.from('users').select('role').eq('id', user.id).maybeSingle();
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
    const supabase = hasServiceRoleKey ? createServiceClient() : authedClient;

    const [listingsRes, disputesRes, riskRes] = await Promise.all([
      supabase
        .from('listings')
        .select('*, seller:users!seller_id(id, full_name, seller_score, seller_tier, risk_flag, risk_reason)')
        .in('status', ['under_review', 'draft'])
        .order('created_at', { ascending: false }),
      supabase
        .from('disputes')
        .select('*, orders(*, listings(*))')
        .eq('status', 'open')
        .order('created_at', { ascending: false }),
      supabase
        .from('users')
        .select('id, full_name, seller_score, buyer_score, seller_tier, buyer_tier, risk_flag, risk_reason, score_updated_at')
        .eq('risk_flag', true)
        .order('score_updated_at', { ascending: false }),
    ]);

    if (listingsRes.error) {
      return NextResponse.json({ error: listingsRes.error.message }, { status: 500 });
    }

    const listings = listingsRes.data || [];
    const listingIds = listings.map((listing) => listing.id);

    let proofsByListingId = new Map<string, any[]>();
    const fallbackListingIds = new Set<string>();

    if (listingIds.length > 0) {
      const { data: proofs, error: proofsError } = await supabase
        .from('listing_proofs')
        .select('*')
        .in('listing_id', listingIds);

      if (proofsError) {
        console.error('Approval queue proofs error:', proofsError);
        listingIds.forEach((listingId) => fallbackListingIds.add(listingId));
      } else {
        const proofsWithSignedUrls = await Promise.all(
          (proofs || []).map(async (proof) => {
            if (!proof.file_url || proof.file_url.startsWith('manual-upload/')) {
              return { ...proof, signed_url: null };
            }
            const { data, error: signedUrlError } = await supabase.storage.from('proofs').createSignedUrl(proof.file_url, 3600);
            return {
              ...proof,
              signed_url: signedUrlError ? null : data?.signedUrl || null,
            };
          })
        );

        proofsByListingId = new Map<string, any[]>();
        for (const proof of proofsWithSignedUrls) {
          const current = proofsByListingId.get(proof.listing_id) || [];
          current.push(proof);
          proofsByListingId.set(proof.listing_id, current);
        }

        for (const listingId of listingIds) {
          if (!proofsByListingId.has(listingId)) {
            fallbackListingIds.add(listingId);
          }
        }
      }

      if (fallbackListingIds.size > 0) {
        const fallbackProofs = await Promise.all(
          Array.from(fallbackListingIds).map(async (listingId) => ({
            listingId,
            proofs: await loadProofsFromStorage(supabase, listingId),
          }))
        );

        for (const { listingId, proofs } of fallbackProofs) {
          if (proofs.length > 0) {
            proofsByListingId.set(listingId, proofs);
          }
        }
      }
    }

    const enrichedListings = listings.map((listing) => ({
      ...listing,
      seller: Array.isArray(listing.seller) ? listing.seller[0] : listing.seller,
      listing_proofs: proofsByListingId.get(listing.id) || [],
    }));

    return NextResponse.json({
      listings: enrichedListings,
      disputes: disputesRes.data || [],
      riskUsers: riskRes.data || [],
      usedServiceRole: hasServiceRoleKey,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
