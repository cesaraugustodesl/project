// lib/whatsapp/templates.ts

export const templates = {
  // ===== VENDEDOR =====

  SELLER_LISTING_APPROVED: (data: {
    sellerName: string;
    eventTitle: string;
    quantity: number;
    price: number;
    listingUrl: string;
  }) => `✅ *Anúncio Aprovado!*

Olá, ${data.sellerName}! 🎉

Seu anúncio foi verificado e está publicado:

🎫 *${data.eventTitle}*
📦 Quantidade: ${data.quantity} ingresso(s)
💰 Valor: R$ ${data.price.toFixed(2)} cada

Seu anúncio já está visível para compradores.

👉 Ver anúncio: ${data.listingUrl}

_IngressoSeguro — Vendas com garantia_`,

  SELLER_LISTING_REJECTED: (data: {
    sellerName: string;
    eventTitle: string;
    reason: string;
  }) => `❌ *Anúncio Não Aprovado*

Olá, ${data.sellerName}.

Seu anúncio para *${data.eventTitle}* não foi aprovado pelo seguinte motivo:

📋 ${data.reason}

Você pode criar um novo anúncio corrigindo os pontos indicados.

Em caso de dúvidas, entre em contato com nosso suporte.

_IngressoSeguro_`,

  SELLER_NEW_SALE: (data: {
    sellerName: string;
    eventTitle: string;
    quantity: number;
    totalAmount: number;
    buyerEmail: string;
    transferDeadline: string;
    orderUrl: string;
  }) => `🎉 *Venda Realizada!*

Olá, ${data.sellerName}!

Você realizou uma venda! O pagamento foi confirmado e está em escrow (seguro).

🎫 *${data.eventTitle}*
📦 Qtd: ${data.quantity} ingresso(s)
💰 Valor: R$ ${data.totalAmount.toFixed(2)}
📧 E-mail Ingresse do comprador: ${data.buyerEmail}

⚠️ *IMPORTANTE:* Faça a transferência na Ingresse até:
⏰ *${data.transferDeadline}*

Após transferir, marque como transferido no app.

👉 Ver pedido: ${data.orderUrl}

_IngressoSeguro — Seu dinheiro está seguro_`,

  SELLER_TRANSFER_REMINDER: (data: {
    sellerName: string;
    eventTitle: string;
    buyerEmail: string;
    hoursLeft: number;
    orderUrl: string;
  }) => `⚠️ *Lembrete: Transferência Pendente*

Olá, ${data.sellerName}!

Você tem *${data.hoursLeft} hora(s)* para transferir o ingresso:

🎫 *${data.eventTitle}*
📧 E-mail do comprador: ${data.buyerEmail}

Se não transferir no prazo, o pedido será cancelado automaticamente e o comprador receberá reembolso.

👉 Ver pedido: ${data.orderUrl}

_IngressoSeguro_`,

  SELLER_TRANSFER_EXPIRED: (data: {
    sellerName: string;
    eventTitle: string;
  }) => `🚨 *Prazo de Transferência Expirado*

Olá, ${data.sellerName}.

O prazo para transferir o ingresso de *${data.eventTitle}* expirou.

O pedido foi cancelado e o comprador receberá reembolso integral.

Seu anúncio foi pausado. Entre em contato com o suporte se precisar de ajuda.

_IngressoSeguro_`,

  SELLER_PAYMENT_RELEASED: (data: {
    sellerName: string;
    eventTitle: string;
    amount: number;
    pixKey: string;
  }) => `💸 *Pagamento Liberado!*

Olá, ${data.sellerName}! 

A transferência foi confirmada pelo comprador e seu pagamento foi liberado!

🎫 *${data.eventTitle}*
💰 Valor: R$ ${data.amount.toFixed(2)}
🏦 PIX cadastrado: ${data.pixKey}

O pagamento será enviado em até 1 dia útil.

_IngressoSeguro — Obrigado pela venda!_`,

  SELLER_DISPUTE_OPENED: (data: {
    sellerName: string;
    eventTitle: string;
    reason: string;
    orderUrl: string;
  }) => `⚠️ *Disputa Aberta pelo Comprador*

Olá, ${data.sellerName}.

O comprador abriu uma disputa no pedido de *${data.eventTitle}*.

📋 Motivo: ${data.reason}

Nossa equipe irá analisar e entrar em contato. O pagamento está retido até resolução.

👉 Ver pedido: ${data.orderUrl}

_IngressoSeguro — Suporte_`,

  // ===== COMPRADOR =====

  BUYER_PAYMENT_CONFIRMED: (data: {
    buyerName: string;
    eventTitle: string;
    eventDate: string;
    quantity: number;
    totalAmount: number;
    transferDeadline: string;
    orderUrl: string;
  }) => `✅ *Pagamento Confirmado!*

Olá, ${data.buyerName}! 🎉

Seu pagamento foi confirmado com sucesso!

🎫 *${data.eventTitle}*
📅 Data do evento: ${data.eventDate}
📦 Qtd: ${data.quantity} ingresso(s)
💰 Total: R$ ${data.totalAmount.toFixed(2)}

⏳ O vendedor tem até *${data.transferDeadline}* para transferir seu ingresso na Ingresse.

Você receberá outro aviso quando a transferência for feita.

👉 Acompanhar pedido: ${data.orderUrl}

_IngressoSeguro — Pagamento seguro em escrow_`,

  BUYER_TICKET_TRANSFERRED: (data: {
    buyerName: string;
    eventTitle: string;
    ingresEmail: string;
    confirmDeadline: string;
    orderUrl: string;
  }) => `🎫 *Ingresso Transferido!*

Olá, ${data.buyerName}!

O vendedor transferiu seu ingresso na Ingresse! 

🎫 *${data.eventTitle}*
📧 Verifique sua conta Ingresse: ${data.ingresEmail}

✅ *Confirme o recebimento no app até ${data.confirmDeadline}*

Se não confirmar, o pedido será concluído automaticamente após o prazo.

Se não recebeu o ingresso, abra uma disputa antes do prazo.

👉 Confirmar recebimento: ${data.orderUrl}

_IngressoSeguro_`,

  BUYER_TRANSFER_DELAYED: (data: {
    buyerName: string;
    eventTitle: string;
    hoursLeft: number;
    orderUrl: string;
  }) => `⏰ *Aguardando Transferência*

Olá, ${data.buyerName}.

O vendedor ainda não transferiu seu ingresso de *${data.eventTitle}*.

Ele tem *${data.hoursLeft} hora(s)* restantes para fazer a transferência.

Se o prazo expirar sem transferência, você receberá reembolso integral automaticamente.

👉 Acompanhar pedido: ${data.orderUrl}

_IngressoSeguro_`,

  BUYER_ORDER_COMPLETED: (data: {
    buyerName: string;
    eventTitle: string;
    eventDate: string;
  }) => `🎊 *Pedido Concluído com Sucesso!*

Olá, ${data.buyerName}!

Seu pedido foi concluído! Aproveite o evento! 🎶

🎫 *${data.eventTitle}*
📅 ${data.eventDate}

Obrigado por usar o IngressoSeguro!

_IngressoSeguro — Até a próxima!_`,

  BUYER_REFUND_ISSUED: (data: {
    buyerName: string;
    eventTitle: string;
    amount: number;
    reason: string;
  }) => `💰 *Reembolso Processado*

Olá, ${data.buyerName}.

Seu reembolso foi processado:

🎫 *${data.eventTitle}*
💰 Valor: R$ ${data.amount.toFixed(2)}
📋 Motivo: ${data.reason}

O valor será estornado no seu método de pagamento original em até 5 dias úteis.

_IngressoSeguro_`,

  BUYER_DISPUTE_RESOLVED_REFUND: (data: {
    buyerName: string;
    eventTitle: string;
    amount: number;
  }) => `✅ *Disputa Resolvida — Reembolso Aprovado*

Olá, ${data.buyerName}.

A disputa do seu pedido de *${data.eventTitle}* foi resolvida a seu favor.

💰 Reembolso de R$ ${data.amount.toFixed(2)} será processado em até 5 dias úteis.

_IngressoSeguro_`,

  // ===== ADMIN (notificações internas) =====

  ADMIN_NEW_LISTING_REVIEW: (data: {
    eventTitle: string;
    sellerName: string;
    quantity: number;
    price: number;
    adminUrl: string;
  }) => `🔔 *Novo Anúncio para Revisar*

📋 Evento: *${data.eventTitle}*
👤 Vendedor: ${data.sellerName}
📦 Qtd: ${data.quantity} | 💰 R$ ${data.price.toFixed(2)}

👉 Revisar: ${data.adminUrl}`,

  ADMIN_DISPUTE_OPENED: (data: {
    eventTitle: string;
    buyerName: string;
    sellerName: string;
    reason: string;
    adminUrl: string;
  }) => `🚨 *Nova Disputa Aberta*

🎫 ${data.eventTitle}
👤 Comprador: ${data.buyerName}
👤 Vendedor: ${data.sellerName}
📋 Motivo: ${data.reason}

👉 Resolver: ${data.adminUrl}`,
};

