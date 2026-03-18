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
    const { order_id, auth_token } = await request.json();

    if (!order_id || !auth_token) {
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

    const { data: orderAccess } = await authedClient
      .from('orders')
      .select('id')
      .eq('id', order_id)
      .eq('buyer_id', user.id)
      .maybeSingle();

    if (!orderAccess) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const supabase = createServiceClient();
    const { data: order } = await supabase
      .from('orders')
      .select('*, listings(event_title, event_date_time), seller:users!seller_id(full_name, pix_key), buyer:users!buyer_id(full_name)')
      .eq('id', order_id)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const eventDate = order.listings?.event_date_time
      ? new Date(order.listings.event_date_time).toLocaleDateString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
        })
      : '';

    await notifyUser(
      order.seller_id,
      'SELLER_PAYMENT_RELEASED',
      templates.SELLER_PAYMENT_RELEASED({
        sellerName: order.seller?.full_name || 'Vendedor',
        eventTitle: order.listings?.event_title || 'Evento',
        amount: Number(order.seller_amount || order.total_amount || 0),
        pixKey: order.seller?.pix_key || '-',
      })
    );

    await notifyUser(
      order.buyer_id,
      'BUYER_ORDER_COMPLETED',
      templates.BUYER_ORDER_COMPLETED({
        buyerName: order.buyer?.full_name || 'Comprador',
        eventTitle: order.listings?.event_title || 'Evento',
        eventDate,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
