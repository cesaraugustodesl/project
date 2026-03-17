import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyWhatsApp } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function POST(request: NextRequest) {
  try {
    const { listingId, type, reason } = await request.json();

    if (!listingId || !type) {
      return NextResponse.json(
        { error: 'listingId and type are required' },
        { status: 400 }
      );
    }

    const { data: listing, error } = await supabase
      .from('listings')
      .select(
        'id, event_title, quantity_total, price_per_ticket, seller_id, seller:users!seller_id(full_name)'
      )
      .eq('id', listingId)
      .single();

    if (error || !listing) {
      return NextResponse.json(
        { error: 'Listing not found', details: error?.message },
        { status: 404 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';

    if (type === 'approved') {
      await notifyWhatsApp(
        listing.seller_id,
        'SELLER_LISTING_APPROVED',
        templates.SELLER_LISTING_APPROVED({
          sellerName: listing.seller?.full_name || 'Vendedor',
          eventTitle: listing.event_title,
          quantity: listing.quantity_total,
          price: listing.price_per_ticket,
          listingUrl: `${appUrl}/listing/${listing.id}`,
        })
      );
    }

    if (type === 'rejected') {
      await notifyWhatsApp(
        listing.seller_id,
        'SELLER_LISTING_REJECTED',
        templates.SELLER_LISTING_REJECTED({
          sellerName: listing.seller?.full_name || 'Vendedor',
          eventTitle: listing.event_title,
          reason: reason || 'Verifique os dados do anúncio',
        })
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to send WhatsApp notification' },
      { status: 500 }
    );
  }
}

