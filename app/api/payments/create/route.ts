// app/api/payments/create/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { mercadoPagoClient } from '@/lib/mercadopago/client';
import { generateExternalReference } from '@/lib/mercadopago/config';

/**
 * ENV REQUIRED (server-side):
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY
 * - MP_NOTIFICATION_URL  (must be https://public-domain/.../api/webhooks/mercadopago)
 *
 * OPTIONAL:
 * - MP_STATEMENT_DESCRIPTOR (defaults to 'INGRESSO')
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order_id, buyer_email, auth_token } = body as {
      order_id?: string;
      buyer_email?: string;
      auth_token?: string;
    };

    if (!order_id || !buyer_email) {
      return NextResponse.json(
        { error: 'order_id and buyer_email are required' },
        { status: 400 }
      );
    }

    if (!auth_token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const notificationUrl = process.env.MP_NOTIFICATION_URL;
    if (!notificationUrl || !/^https:\/\/.+/i.test(notificationUrl)) {
      return NextResponse.json(
        {
          error:
            'MP_NOTIFICATION_URL must be a valid https URL, e.g. https://your-domain.com/api/webhooks/mercadopago',
        },
        { status: 500 }
      );
    }

    // Create Supabase client with user's auth token (RLS-aware)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${auth_token}` },
        },
      }
    );

    // Fetch order + listing (ensure this user is the buyer via RLS)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id,total_amount,payment_id,payment_status,status,escrow_status, listings(event_title)')
      .eq('id', order_id)
      .single();

    if (orderError || !order) {
      console.error('Order fetch error:', orderError);
      return NextResponse.json(
        { error: 'Order not found', details: orderError?.message },
        { status: 404 }
      );
    }

    // Prevent duplicate payment creation
    if (order.payment_id) {
      return NextResponse.json({ error: 'Order already has a payment' }, { status: 400 });
    }

    // Optional: enforce order in a "pending_payment" state before creating payment
    // If you don't have this status yet, keep the check loose.
    if (order.payment_status && order.payment_status !== 'pending') {
      return NextResponse.json(
        { error: `Order payment_status must be 'pending' to create payment (got '${order.payment_status}')` },
        { status: 400 }
      );
    }

    const externalReference = generateExternalReference(order_id);

    // Create payment in Mercado Pago
    // NOTE: this creates a payment object; in a full checkout flow, you'd usually create a "preference".
    const payment = await mercadoPagoClient.createPayment({
      transaction_amount: Number(order.total_amount),
      description: `Ingresso - ${(order.listings as any)?.event_title || 'Evento'}`,
      external_reference: externalReference,
      payer: { email: buyer_email },
      notification_url: notificationUrl,
      statement_descriptor: process.env.MP_STATEMENT_DESCRIPTOR || 'INGRESSO',
    });

    // Update order with payment info
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        payment_id: String(payment.id),
        external_reference: externalReference,
        payment_status: 'pending',
        // IMPORTANT: do NOT set awaiting_transfer here.
        // That only happens after webhook confirms payment approved.
        status: order.status === 'awaiting_transfer' ? 'pending_payment' : order.status,
        escrow_status: order.escrow_status === 'holding' ? 'holding' : 'holding', // keep holding as "reserved" if you want
      })
      .eq('id', order_id);

    if (updateError) {
      console.error('Error updating order:', updateError);
      return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }

    // Return checkout info
    return NextResponse.json({
      success: true,
      payment_id: payment.id,
      external_reference: externalReference,
      status: payment.status,
      // In production, prefer using a "preference" and redirect to init_point.
      checkout_url: `https://www.mercadopago.com.br/checkout/v1/payment/${payment.id}`,
    });
  } catch (error: any) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}