import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { mercadoPagoClient } from '@/lib/mercadopago/client';
import { generateExternalReference } from '@/lib/mercadopago/config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order_id, buyer_email, auth_token } = body as {
      order_id?: string;
      buyer_email?: string;
      auth_token?: string;
    };

    if (!order_id || !buyer_email) {
      return NextResponse.json({ error: 'order_id e buyer_email sao obrigatorios' }, { status: 400 });
    }

    if (!auth_token) {
      return NextResponse.json({ error: 'Autenticacao necessaria' }, { status: 401 });
    }

    const notificationUrl = process.env.MP_NOTIFICATION_URL;
    if (!notificationUrl || !/^https:\/\/.+/i.test(notificationUrl)) {
      return NextResponse.json({ error: 'MP_NOTIFICATION_URL invalida' }, { status: 500 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${auth_token}` } } }
    );

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, total_amount, price_per_ticket, quantity, payment_id, payment_status, status, listings(event_title)')
      .eq('id', order_id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Pedido nao encontrado' }, { status: 404 });
    }

    if (order.payment_id) {
      return NextResponse.json({ error: 'Pedido ja possui pagamento' }, { status: 400 });
    }

    if (order.payment_status && order.payment_status !== 'pending') {
      return NextResponse.json({ error: 'Status invalido para criar pagamento' }, { status: 400 });
    }

    const externalReference = generateExternalReference(order_id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const listing = Array.isArray(order.listings) ? order.listings[0] : order.listings;

    const preference = await mercadoPagoClient.createPreference({
      items: [
        {
          title: `Ingresso - ${listing?.event_title || 'Evento'}`,
          quantity: order.quantity || 1,
          unit_price: Number(order.price_per_ticket || order.total_amount),
          currency_id: 'BRL',
        },
      ],
      payer: { email: buyer_email },
      external_reference: externalReference,
      notification_url: notificationUrl,
      back_urls: {
        success: `${appUrl}/buyer/orders/${order_id}?payment=success`,
        failure: `${appUrl}/buyer/orders/${order_id}?payment=failure`,
        pending: `${appUrl}/buyer/orders/${order_id}?payment=pending`,
      },
      auto_return: 'approved',
      statement_descriptor: process.env.MP_STATEMENT_DESCRIPTOR || 'INGSEGURO',
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });

    await supabase
      .from('orders')
      .update({
        external_reference: externalReference,
        payment_status: 'pending',
        status: 'pending_payment',
      })
      .eq('id', order_id);

    return NextResponse.json({
      success: true,
      preference_id: preference.id,
      checkout_url: preference.init_point,
      sandbox_url: preference.sandbox_init_point,
    });
  } catch (error: any) {
    console.error('Erro ao criar preference:', error);
    return NextResponse.json({ error: error?.message || 'Erro interno' }, { status: 500 });
  }
}
