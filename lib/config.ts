export const PLATFORM_CONFIG = {
  SERVICE_FEE_PERCENT: 0.1,
  SERVICE_FEE_LABEL: 'Taxa de servico (10%)',
} as const;

export function calculateOrderAmounts(pricePerTicket: number, quantity: number) {
  const subtotal = pricePerTicket * quantity;
  const serviceFee = Math.round(subtotal * PLATFORM_CONFIG.SERVICE_FEE_PERCENT * 100) / 100;
  const totalAmount = Math.round((subtotal + serviceFee) * 100) / 100;
  const sellerAmount = subtotal;

  return {
    subtotal,
    serviceFee,
    totalAmount,
    sellerAmount,
  };
}
