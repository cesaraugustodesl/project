import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyUser } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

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

export async function POST(request: NextRequest) {
  try {
    const { listingId, type, reason, auth_token } = await request.json();

    if (!listingId || !type || !auth_token) {
      return NextResponse.json({ error: 'Missing params' }, { status: 400 });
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

    const supabase = createServiceClient();
    const { data: listing } = await supabase
      .from('listings')
      .select('id, event_title, quantity_total, price_per_ticket, seller_id, seller:users!seller_id(full_name)')
      .eq('id', listingId)
      .maybeSingle();

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const seller = Array.isArray(listing.seller) ? listing.seller[0] : listing.seller;

    if (type === 'approved') {
      await notifyUser(
        listing.seller_id,
        'SELLER_LISTING_APPROVED',
        templates.SELLER_LISTING_APPROVED({
          sellerName: seller?.full_name || 'Vendedor',
          eventTitle: listing.event_title,
          quantity: listing.quantity_total,
          price: Number(listing.price_per_ticket),
          listingUrl: `${appUrl}/listing/${listing.id}`,
        })
      );
    }

    if (type === 'rejected') {
      await notifyUser(
        listing.seller_id,
        'SELLER_LISTING_REJECTED',
        templates.SELLER_LISTING_REJECTED({
          sellerName: seller?.full_name || 'Vendedor',
          eventTitle: listing.event_title,
          reason: reason || 'Verifique os dados enviados.',
        })
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
