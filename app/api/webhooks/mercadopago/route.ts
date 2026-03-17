import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { mercadoPagoClient } from '@/lib/mercadopago/client';
import { parseExternalReference, ESCROW_TIMING } from '@/lib/mercadopago/config';

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function validateMercadoPagoSignature(
  signatureHeader: string | null,
  requestId: string | null,
  dataId: string | undefined,
  secret: string
): boolean {
  if (!signatureHeader || !requestId || !secret) return false;

  const parts = Object.fromEntries(
    signatureHeader.split(',').map(part => {
      const [key, value] = part.trim().split('=');
      return [key, value];
    })
  );

  const ts = parts['ts'];
  const v1 = parts['v1'];
  if (!ts || !v1) return false;

  const template = `id:${dataId};request-id:${requestId};ts:${ts};`;

  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(template);
  const generatedHash = hmac.digest('hex');

  try {
    return crypto.timingSafeEqual(
      Buffer.from(generatedHash, 'hex'),
      Buffer.from(v1, 'hex')
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceClient();
    const body = await request.json();

    console.log('Mercado Pago webhook received:', body);

    const webhookSecret = process.env.MP_WEBHOOK_SECRET;
    if (webhookSecret) {
      const signature = request.headers.get('x-signature');
      const requestId = request.headers.get('x-request-id');
      const isValid = validateMercadoPagoSignature(
        signature,
        requestId,
        body.data?.id?.toString(),
        webhookSecret
      );
      if (!isValid) {
        console.warn('Invalid webhook signature');
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    if (body.type !== 'payment') {
      return NextResponse.json({ received: true });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      return NextResponse.json({ error: 'No payment ID' }, { status: 400 });
    }

    const payment = await mercadoPagoClient.getPayment(paymentId.toString());

    console.log('Payment details:', payment);

    const orderId = parseExternalReference(payment.external_reference);
    if (!orderId) {
      console.error('Invalid external reference:', payment.external_reference);
      return NextResponse.json({ error: 'Invalid external reference' }, { status: 400 });
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error('Order not found:', orderId);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (payment.status === 'approved') {
      if (order.payment_status === 'paid') {
        console.log(`Order ${orderId} already processed, skipping`);
        return NextResponse.json({ received: true });
      }
      const sellerTransferDeadline = new Date(
        Date.now() + ESCROW_TIMING.SELLER_TRANSFER_DEADLINE
      );

      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          escrow_status: 'holding',
          status: 'awaiting_transfer',
          seller_transfer_deadline_at: sellerTransferDeadline.toISOString(),
          payment_id: payment.id.toString(),
        })
        .eq('id', orderId);

      if (updateError) {
        console.error('Error updating order:', updateError);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
      }

      console.log(`Order ${orderId} payment approved - moved to escrow`);
    } else if (payment.status === 'refunded' || payment.status === 'cancelled') {
      // Payment refunded or cancelled
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'refunded',
          escrow_status: 'cancelled',
          status: 'cancelled',
        })
        .eq('id', orderId);

      if (updateError) {
        console.error('Error updating order:', updateError);
      }

      console.log(`Order ${orderId} payment ${payment.status}`);
    } else if (payment.status === 'rejected') {
      // Payment rejected
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'pending',
          status: 'cancelled',
        })
        .eq('id', orderId);

      if (updateError) {
        console.error('Error updating order:', updateError);
      }

      console.log(`Order ${orderId} payment rejected`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint for Mercado Pago webhook validation
export async function GET(request: NextRequest) {
  return NextResponse.json({ status: 'ok' });
}
