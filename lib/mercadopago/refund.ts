// Refund utility for Mercado Pago payments

import { mercadoPagoClient } from './client';
import { createClient } from '@supabase/supabase-js';

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function refundPayment(orderId: string): Promise<boolean> {
  try {
    const supabase = getServiceClient();
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error('Order not found:', orderId);
      return false;
    }

    if (!order.payment_id) {
      console.error('Order has no payment ID:', orderId);
      return false;
    }

    // Check if already refunded
    if (order.payment_status === 'refunded') {
      console.log('Order already refunded:', orderId);
      return true;
    }

    // Call Mercado Pago refund API
    const refund = await mercadoPagoClient.refundPayment(order.payment_id);

    console.log('Refund created:', refund);

    // Update order status
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        payment_status: 'refunded',
        escrow_status: 'cancelled',
        status: 'cancelled',
      })
      .eq('id', orderId);

    if (updateError) {
      console.error('Error updating order after refund:', updateError);
      return false;
    }

    return true;
  } catch (error: any) {
    console.error('Error refunding payment:', error);
    return false;
  }
}
