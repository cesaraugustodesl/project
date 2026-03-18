import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyWhatsApp } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function POST(request: NextRequest) {
  try {
    const { orderId, reason } = await request.json();

    if (!orderId || !reason) {
      return NextResponse.json(
        { error: 'orderId and reason are required' },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabase
      .from('orders')
      .select(
        'id, buyer_id, seller_id, total_amount, listings(event_title), buyer:users!buyer_id(full_name), seller:users!seller_id(full_name)'
      )
      .eq('id', orderId)
      .single();

    if (error || !order) {
      return NextResponse.json(
        { error: 'Order not found', details: error?.message },
        { status: 404 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
    const listing = Array.isArray(order.listings) ? order.listings[0] : order.listings;
    const seller = Array.isArray(order.seller) ? order.seller[0] : order.seller;
    const buyer = Array.isArray(order.buyer) ? order.buyer[0] : order.buyer;

    await notifyWhatsApp(
      order.seller_id,
      'SELLER_DISPUTE_OPENED',
      templates.SELLER_DISPUTE_OPENED({
        sellerName: seller?.full_name || 'Vendedor',
        eventTitle: listing?.event_title || 'Evento',
        reason,
        orderUrl: `${appUrl}/seller/orders/${order.id}`,
      })
    );

    const { data: adminUser } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin')
      .limit(1)
      .maybeSingle();

    if (adminUser) {
      await notifyWhatsApp(
        adminUser.id,
        'ADMIN_DISPUTE_OPENED',
        templates.ADMIN_DISPUTE_OPENED({
          eventTitle: listing?.event_title || 'Evento',
          buyerName: buyer?.full_name || 'Comprador',
          sellerName: seller?.full_name || 'Vendedor',
          reason,
          adminUrl: `${appUrl}/admin`,
        })
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to send dispute opened notifications' },
      { status: 500 }
    );
  }
}
