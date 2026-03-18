import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyAdmin, notifyUser } from '@/lib/whatsapp/notify';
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

const reasonLabels: Record<string, string> = {
  NOT_RECEIVED: 'Nao recebeu o ingresso',
  WRONG_TICKET: 'Ingresso errado',
  OTHER: 'Outro motivo',
};

export async function POST(request: NextRequest) {
  try {
    const { order_id, reason, auth_token } = await request.json();

    if (!order_id || !reason || !auth_token) {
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
      .select('*, listings(event_title), buyer:users!buyer_id(full_name), seller:users!seller_id(full_name)')
      .eq('id', order_id)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const readableReason = reasonLabels[reason] || reason;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

    await notifyUser(
      order.seller_id,
      'SELLER_DISPUTE_OPENED',
      templates.SELLER_DISPUTE_OPENED({
        sellerName: order.seller?.full_name || 'Vendedor',
        eventTitle: order.listings?.event_title || 'Evento',
        reason: readableReason,
        orderUrl: `${appUrl}/seller/orders/${order_id}`,
      })
    );

    await notifyAdmin(
      'ADMIN_DISPUTE_OPENED',
      templates.ADMIN_DISPUTE_OPENED({
        eventTitle: order.listings?.event_title || 'Evento',
        buyerName: order.buyer?.full_name || 'Comprador',
        sellerName: order.seller?.full_name || 'Vendedor',
        reason: readableReason,
        adminUrl: `${appUrl}/admin`,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
