import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { refundPayment } from '@/lib/mercadopago/refund';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const now = new Date().toISOString();
  const results: string[] = [];

  // Check for expired seller transfer deadlines
  const { data: expiredTransfers } = await supabase
    .from('orders')
    .select('id, payment_id')
    .eq('status', 'awaiting_transfer')
    .lt('seller_transfer_deadline_at', now);

  if (expiredTransfers && expiredTransfers.length > 0) {
    for (const order of expiredTransfers) {
      // Attempt to refund the payment
      const refunded = await refundPayment(order.id);

      if (refunded) {
        results.push(`Refunded order ${order.id} (transfer expired)`);
      } else {
        results.push(`Failed to refund order ${order.id}`);
        // Still mark as cancelled even if refund fails
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            escrow_status: 'cancelled',
          })
          .eq('id', order.id);
      }
    }
  }

  // Check for expired buyer dispute deadlines
  const { data: expiredDisputes } = await supabase
    .from('orders')
    .select('id')
    .eq('status', 'transfer_marked')
    .lt('buyer_dispute_deadline_at', now);

  if (expiredDisputes && expiredDisputes.length > 0) {
    for (const order of expiredDisputes) {
      // Release payment to seller (mark as pending payout)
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
