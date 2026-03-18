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
      .eq('seller_id', user.id)
      .maybeSingle();

    if (!orderAccess) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const supabase = createServiceClient();
    const { data: order } = await supabase
      .from('orders')
      .select('*, listings(*), buyer:users!buyer_id(full_name)')
      .eq('id', order_id)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const confirmDeadline = order.buyer_dispute_deadline_at
      ? new Date(order.buyer_dispute_deadline_at).toLocaleString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          dateStyle: 'short',
          timeStyle: 'short',
        })
      : '';

    await notifyUser(
      order.buyer_id,
      'BUYER_TICKET_TRANSFERRED',
      templates.BUYER_TICKET_TRANSFERRED({
        buyerName: order.buyer?.full_name || 'Comprador',
        eventTitle: order.listings?.event_title || 'Evento',
        ingresseEmail: order.buyer_ingresse_email || '',
        confirmDeadline,
        orderUrl: `${process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin}/buyer/orders/${order_id}`,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
