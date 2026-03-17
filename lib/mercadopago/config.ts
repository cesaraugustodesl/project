// Mercado Pago Configuration

export const MERCADOPAGO_CONFIG = {
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
  publicKey: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY || '',
  baseUrl: 'https://api.mercadopago.com',
};

// External reference prefix for this marketplace
export const EXTERNAL_REFERENCE_PREFIX = 'ingresso_order_';

// Escrow timing configuration (in milliseconds)
export const ESCROW_TIMING = {
  // 1 hour for seller to transfer ticket
  SELLER_TRANSFER_DEADLINE: 60 * 60 * 1000, // 1h

  // 2 hours for buyer to dispute after transfer
  BUYER_DISPUTE_DEADLINE: 2 * 60 * 60 * 1000, // 2h
};

export function generateExternalReference(orderId: string): string {
  return `${EXTERNAL_REFERENCE_PREFIX}${orderId}`;
}

export function parseExternalReference(externalReference: string): string | null {
  if (!externalReference.startsWith(EXTERNAL_REFERENCE_PREFIX)) {
    return null;
  }
  return externalReference.replace(EXTERNAL_REFERENCE_PREFIX, '');
}
