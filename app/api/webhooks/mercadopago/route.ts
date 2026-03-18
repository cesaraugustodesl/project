import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { mercadoPagoClient } from '@/lib/mercadopago/client';
import { ESCROW_TIMING, parseExternalReference } from '@/lib/mercadopago/config';
import { notifyUser } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

function createServiceClient() {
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
) {
  if (!signatureHeader || !requestId || !secret) return false;

  const parts = Object.fromEntries(
    signatureHeader.split(',').map((part) => {
      const [key, value] = part.trim().split('=');
      return [key, value];
    })
  );

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(`id:${dataId};request-id:${requestId};ts:${ts};`);
  const generatedHash = hmac.digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(generatedHash, 'hex'), Buffer.from(v1, 'hex'));
  } catch {
    return false;
  }
}

function formatDateTime(value: string) {
  if (!value) return '-';
  return new Date(value).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const body = await request.json();

    const webhookSecret = process.env.MP_WEBHOOK_SECRET;
    if (webhookSecret) {
      const isValid = validateMercadoPagoSignature(
        request.headers.get('x-signature'),
        request.headers.get('x-request-id'),
        body.data?.id?.toString(),
        webhookSecret
      );

      if (!isValid) {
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
    const orderId = parseExternalReference(payment.external_reference);

    if (!orderId) {
      return NextResponse.json({ error: 'Invalid external reference' }, { status: 400 });
    }

    const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (payment.status === 'approved') {
      if (order.payment_status === 'paid') {
        return NextResponse.json({ received: true });
      }

      const sellerTransferDeadline = new Date(Date.now() + ESCROW_TIMING.SELLER_TRANSFER_DEADLINE);

      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          escrow_status: 'holding',
          status: 'awaiting_transfer',
          seller_transfer_deadline_at: sellerTransferDeadline.toISOString(),
          payment_id: payment.id.toString(),
          external_reference: payment.external_reference,
          seller_payout_status: 'pending',
        })
        .eq('id', orderId);

      if (updateError) {
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
      }

      const { data: orderDetails } = await supabase
        .from('orders')
        .select('*, listings(*), buyer:users!buyer_id(*), seller:users!seller_id(*)')
        .eq('id', orderId)
        .maybeSingle();

      if (orderDetails) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        const deadline = formatDateTime(sellerTransferDeadline.toISOString());

        await notifyUser(
          orderDetails.seller_id,
          'SELLER_NEW_SALE',
          templates.SELLER_NEW_SALE({
            sellerName: orderDetails.seller?.full_name || 'Vendedor',
            eventTitle: orderDetails.listings?.event_title || 'Evento',
            quantity: orderDetails.quantity,
            totalAmount: Number(orderDetails.seller_amount || orderDetails.total_amount || 0),
            buyerEmail: orderDetails.buyer_ingresse_email || '',
            transferDeadline: deadline,
            orderUrl: `${appUrl}/seller/orders/${orderId}`,
          })
        );

        await notifyUser(
          orderDetails.buyer_id,
          'BUYER_PAYMENT_CONFIRMED',
          templates.BUYER_PAYMENT_CONFIRMED({
            buyerName: orderDetails.buyer?.full_name || 'Comprador',
            eventTitle: orderDetails.listings?.event_title || 'Evento',
            eventDate: formatDateTime(orderDetails.listings?.event_date_time || ''),
            quantity: orderDetails.quantity,
            totalAmount: Number(orderDetails.total_amount || 0),
            transferDeadline: deadline,
            orderUrl: `${appUrl}/buyer/orders/${orderId}`,
          })
        );
      }
    } else if (payment.status === 'refunded' || payment.status === 'cancelled') {
      await supabase
        .from('orders')
        .update({
          payment_status: 'refunded',
          escrow_status: 'cancelled',
          status: 'cancelled',
        })
        .eq('id', orderId);
    } else if (payment.status === 'rejected') {
      await supabase
        .from('orders')
        .update({
          payment_status: 'failed',
          status: 'cancelled',
        })
        .eq('id', orderId);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}
