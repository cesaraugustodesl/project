import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyWhatsApp } from '@/lib/whatsapp/notify';
import { templates } from '@/lib/whatsapp/templates';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'orderId is required' },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabase
      .from('orders')
      .select(
        'id, buyer_id, buyer_ingresse_email, buyer_dispute_deadline_at, listings(event_title), buyer:users!buyer_id(full_name)'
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

    const confirmDeadline = order.buyer_dispute_deadline_at
      ? new Date(order.buyer_dispute_deadline_at).toLocaleString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
        })
      : '';

    await notifyWhatsApp(
      order.buyer_id,
      'BUYER_TICKET_TRANSFERRED',
      templates.BUYER_TICKET_TRANSFERRED({
        buyerName: order.buyer?.full_name || 'Cliente',
        eventTitle: order.listings?.event_title || 'Evento',
        ingresEmail: order.buyer_ingresse_email,
        confirmDeadline,
        orderUrl: `${appUrl}/buyer/orders/${order.id}`,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to send transfer marked notification' },
      { status: 500 }
    );
  }
}

