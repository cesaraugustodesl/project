import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyWhatsApp } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'orderId is required' },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabase
      .from('orders')
      .select(
        'id, seller_id, buyer_id, total_amount, listings(event_title, event_date_time), seller:users!seller_id(full_name, pix_key), buyer:users!buyer_id(full_name)'
      )
      .eq('id', orderId)
      .single();

    if (error || !order) {
      return NextResponse.json(
        { error: 'Order not found', details: error?.message },
        { status: 404 }
      );
    }

    const listing = Array.isArray(order.listings) ? order.listings[0] : order.listings;
    const seller = Array.isArray(order.seller) ? order.seller[0] : order.seller;
    const buyer = Array.isArray(order.buyer) ? order.buyer[0] : order.buyer;

    const eventDate = listing?.event_date_time
      ? new Date(listing.event_date_time).toLocaleDateString('pt-BR')
      : '';

    await notifyWhatsApp(
      order.seller_id,
      'SELLER_PAYMENT_RELEASED',
      templates.SELLER_PAYMENT_RELEASED({
        sellerName: seller?.full_name || 'Vendedor',
        eventTitle: listing?.event_title || 'Evento',
        amount: order.total_amount,
        pixKey: seller?.pix_key || '-',
      })
    );

    await notifyWhatsApp(
      order.buyer_id,
      'BUYER_ORDER_COMPLETED',
      templates.BUYER_ORDER_COMPLETED({
        buyerName: buyer?.full_name || 'Cliente',
        eventTitle: listing?.event_title || 'Evento',
        eventDate,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to send confirm transfer notifications' },
      { status: 500 }
    );
  }
}
