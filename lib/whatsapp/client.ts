// lib/whatsapp/client.ts
// Integração direta com Evolution API via HTTP

interface WhatsAppMessage {
  phone: string; // formato: 5511999999999 (sem + e sem espaços)
  message: string;
}

export async function sendWhatsAppMessage({ phone, message }: WhatsAppMessage) {
  const apiUrl = process.env.EVOLUTION_API_URL;
  const apiKey = process.env.EVOLUTION_API_KEY;
  const instance = process.env.EVOLUTION_INSTANCE_NAME;

  if (!apiUrl || !apiKey || !instance) {
    console.warn('WhatsApp não configurado — pulando notificação');
    return { success: false, reason: 'not_configured' };
  }

  const cleanPhone = phone.replace(/\D/g, '');
  const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;

  try {
    const response = await fetch(`${apiUrl}/message/sendText/${instance}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
      },
      body: JSON.stringify({
        number: fullPhone,
        text: message,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('WhatsApp API error:', error);
      return { success: false, reason: error };
    }

    return { success: true };
  } catch (error) {
    console.error('WhatsApp send error:', error);
    return { success: false, reason: String(error) };
  }
}

