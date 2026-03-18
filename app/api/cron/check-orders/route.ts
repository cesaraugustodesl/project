import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { refundPayment } from '@/lib/mercadopago/refund';
import { notifyUser } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceClient();
  const now = new Date().toISOString();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const results: string[] = [];

  const { data: expiredTransfers } = await supabase
    .from('orders')
    .select('id')
    .eq('status', 'awaiting_transfer')
    .lt('seller_transfer_deadline_at', now);

  for (const order of expiredTransfers || []) {
    const refunded = await refundPayment(order.id);
    results.push(refunded ? `Refunded order ${order.id} (transfer expired)` : `Failed to refund order ${order.id}`);

    const { data: expiredOrder } = await supabase
      .from('orders')
      .select('*, listings(*), buyer:users!buyer_id(*), seller:users!seller_id(*)')
      .eq('id', order.id)
      .maybeSingle();

    if (expiredOrder) {
      await notifyUser(
        expiredOrder.seller_id,
        'SELLER_TRANSFER_EXPIRED',
        templates.SELLER_TRANSFER_EXPIRED({
          sellerName: expiredOrder.seller?.full_name || 'Vendedor',
          eventTitle: expiredOrder.listings?.event_title || 'Evento',
        })
      );

      await notifyUser(
        expiredOrder.buyer_id,
        'BUYER_REFUND_ISSUED',
        templates.BUYER_REFUND_ISSUED({
          buyerName: expiredOrder.buyer?.full_name || 'Comprador',
          eventTitle: expiredOrder.listings?.event_title || 'Evento',
          amount: Number(expiredOrder.total_amount || 0),
          reason: 'Vendedor nao transferiu no prazo',
        })
      );
    }
  }

  const { data: expiredDisputes } = await supabase
    .from('orders')
    .select('id')
    .eq('status', 'transfer_marked')
    .lt('buyer_dispute_deadline_at', now);

  for (const order of expiredDisputes || []) {
    await supabase
      .from('orders')
      .update({
        status: 'auto_confirmed',
        escrow_status: 'released_to_seller',
        seller_payout_status: 'pending',
      })
      .eq('id', order.id);

    results.push(`Auto-confirmed order ${order.id} (dispute window expired)`);
  }

  const twoHoursFromNow = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const oneHourFromNow = new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString();

  const { data: nearDeadlineOrders } = await supabase
    .from('orders')
    .select('*, listings(*), seller:users!seller_id(*), buyer:users!buyer_id(*)')
    .eq('status', 'awaiting_transfer')
    .lte('seller_transfer_deadline_at', twoHoursFromNow)
    .gte('seller_transfer_deadline_at', oneHourFromNow);

  for (const order of nearDeadlineOrders || []) {
    await notifyUser(
      order.seller_id,
      'SELLER_TRANSFER_REMINDER',
      templates.SELLER_TRANSFER_REMINDER({
        sellerName: order.seller?.full_name || 'Vendedor',
        eventTitle: order.listings?.event_title || 'Evento',
        buyerEmail: order.buyer_ingresse_email || '',
        hoursLeft: 1,
        orderUrl: `${appUrl}/seller/orders/${order.id}`,
      })
    );

    await notifyUser(
      order.buyer_id,
      'BUYER_TRANSFER_DELAYED',
      templates.BUYER_TRANSFER_DELAYED({
        buyerName: order.buyer?.full_name || 'Comprador',
        eventTitle: order.listings?.event_title || 'Evento',
        hoursLeft: 1,
        orderUrl: `${appUrl}/buyer/orders/${order.id}`,
      })
    );
  }

  try {
    const { error } = await supabase.rpc('expire_past_listings');
    results.push(error ? `Expire listings: FAILED - ${error.message}` : 'Expire listings: OK');
  } catch (error) {
    console.error('Expire listings error:', error);
  }

  return NextResponse.json({
    processed: results.length,
    details: results,
    timestamp: now,
  });
}

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}
