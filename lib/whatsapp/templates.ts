export const templates = {
  SELLER_LISTING_APPROVED: (data: {
    sellerName: string;
    eventTitle: string;
    quantity: number;
    price: number;
    listingUrl: string;
  }) => `*Anuncio aprovado!*

Ola, ${data.sellerName}.

Seu anuncio foi publicado:
Evento: *${data.eventTitle}*
Quantidade: ${data.quantity} ingresso(s)
Preco: R$ ${data.price.toFixed(2)} cada

Ver anuncio: ${data.listingUrl}

IngressoSeguro`,

  SELLER_LISTING_REJECTED: (data: {
    sellerName: string;
    eventTitle: string;
    reason: string;
  }) => `*Anuncio nao aprovado*

Ola, ${data.sellerName}.

Seu anuncio para *${data.eventTitle}* foi rejeitado.
Motivo: ${data.reason}

Acesse o app para corrigir e reenviar.

IngressoSeguro`,

  SELLER_NEW_SALE: (data: {
    sellerName: string;
    eventTitle: string;
    quantity: number;
    totalAmount: number;
    buyerEmail: string;
    transferDeadline: string;
    orderUrl: string;
  }) => `*Venda realizada!*

Ola, ${data.sellerName}.

Pagamento confirmado e protegido em escrow.
Evento: *${data.eventTitle}*
Quantidade: ${data.quantity} ingresso(s)
Valor: R$ ${data.totalAmount.toFixed(2)}
Email Ingresse do comprador: ${data.buyerEmail}

Transfira ate: *${data.transferDeadline}*
Pedido: ${data.orderUrl}

IngressoSeguro`,

  SELLER_TRANSFER_REMINDER: (data: {
    sellerName: string;
    eventTitle: string;
    buyerEmail: string;
    hoursLeft: number;
    orderUrl: string;
  }) => `*Lembrete de transferencia*

Ola, ${data.sellerName}.

Faltam ${data.hoursLeft}h para transferir:
Evento: *${data.eventTitle}*
Email do comprador: ${data.buyerEmail}

Pedido: ${data.orderUrl}

Se o prazo expirar, o pedido sera cancelado e o comprador sera reembolsado.`,

  SELLER_TRANSFER_EXPIRED: (data: {
    sellerName: string;
    eventTitle: string;
  }) => `*Prazo expirado*

Ola, ${data.sellerName}.

O prazo para transferir *${data.eventTitle}* expirou.
O pedido foi cancelado e o comprador foi reembolsado.

IngressoSeguro`,

  SELLER_PAYMENT_RELEASED: (data: {
    sellerName: string;
    eventTitle: string;
    amount: number;
    pixKey: string;
  }) => `*Pagamento liberado*

Ola, ${data.sellerName}.

Pedido concluido com sucesso.
Evento: *${data.eventTitle}*
Valor: R$ ${data.amount.toFixed(2)}
PIX cadastrado: ${data.pixKey}

O repasse sera enviado em ate 1 dia util.`,

  SELLER_DISPUTE_OPENED: (data: {
    sellerName: string;
    eventTitle: string;
    reason: string;
    orderUrl: string;
  }) => `*Disputa aberta*

Ola, ${data.sellerName}.

O comprador abriu disputa em *${data.eventTitle}*.
Motivo: ${data.reason}

Pedido: ${data.orderUrl}

O pagamento permanece retido ate a resolucao.`,

  BUYER_PAYMENT_CONFIRMED: (data: {
    buyerName: string;
    eventTitle: string;
    eventDate: string;
    quantity: number;
    totalAmount: number;
    transferDeadline: string;
    orderUrl: string;
  }) => `*Pagamento confirmado!*

Ola, ${data.buyerName}.

Evento: *${data.eventTitle}*
Data: ${data.eventDate}
Quantidade: ${data.quantity} ingresso(s)
Total: R$ ${data.totalAmount.toFixed(2)}

O vendedor tem ate *${data.transferDeadline}* para transferir.
Pedido: ${data.orderUrl}

IngressoSeguro`,

  BUYER_TICKET_TRANSFERRED: (data: {
    buyerName: string;
    eventTitle: string;
    ingresseEmail: string;
    confirmDeadline: string;
    orderUrl: string;
  }) => `*Ingresso transferido!*

Ola, ${data.buyerName}.

O vendedor marcou a transferencia de *${data.eventTitle}*.
Verifique sua conta Ingresse: ${data.ingresseEmail}

Confirme ate *${data.confirmDeadline}*.
Pedido: ${data.orderUrl}

Se nao recebeu, abra disputa antes do prazo.`,

  BUYER_TRANSFER_DELAYED: (data: {
    buyerName: string;
    eventTitle: string;
    hoursLeft: number;
    orderUrl: string;
  }) => `*Aguardando transferencia*

Ola, ${data.buyerName}.

O vendedor ainda nao transferiu *${data.eventTitle}*.
Restam ${data.hoursLeft}h para o prazo final.

Pedido: ${data.orderUrl}

Se o prazo expirar, o reembolso sera automatico.`,

  BUYER_ORDER_COMPLETED: (data: {
    buyerName: string;
    eventTitle: string;
    eventDate: string;
  }) => `*Pedido concluido!*

Ola, ${data.buyerName}.

Sua compra foi finalizada com sucesso.
Evento: *${data.eventTitle}*
Data: ${data.eventDate}

Aproveite o evento e obrigado por usar o IngressoSeguro.`,

  BUYER_REFUND_ISSUED: (data: {
    buyerName: string;
    eventTitle: string;
    amount: number;
    reason: string;
  }) => `*Reembolso processado*

Ola, ${data.buyerName}.

Evento: *${data.eventTitle}*
Valor: R$ ${data.amount.toFixed(2)}
Motivo: ${data.reason}

O estorno sera feito no meio de pagamento original.`,

  BUYER_DISPUTE_RESOLVED_REFUND: (data: {
    buyerName: string;
    eventTitle: string;
    amount: number;
  }) => `*Disputa resolvida a seu favor*

Ola, ${data.buyerName}.

A disputa de *${data.eventTitle}* foi resolvida com reembolso.
Valor: R$ ${data.amount.toFixed(2)}

IngressoSeguro`,

  ADMIN_NEW_LISTING_REVIEW: (data: {
    eventTitle: string;
    sellerName: string;
    quantity: number;
    price: number;
    adminUrl: string;
  }) => `*Novo anuncio para revisar*

Evento: *${data.eventTitle}*
Vendedor: ${data.sellerName}
Quantidade: ${data.quantity}
Preco: R$ ${data.price.toFixed(2)}

Painel: ${data.adminUrl}`,

  ADMIN_DISPUTE_OPENED: (data: {
    eventTitle: string;
    buyerName: string;
    sellerName: string;
    reason: string;
    adminUrl: string;
  }) => `*Nova disputa aberta*

Evento: *${data.eventTitle}*
Comprador: ${data.buyerName}
Vendedor: ${data.sellerName}
Motivo: ${data.reason}

Painel: ${data.adminUrl}`,
};
