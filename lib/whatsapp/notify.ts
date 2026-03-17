// lib/whatsapp/notify.ts
// Helper para disparar notificações de WhatsApp a partir do backend (API routes e webhooks)

export async function notifyWhatsApp(
  userId: string,
  templateKey: string,
  message: string,
  phoneOverride?: string
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.warn('Supabase URL ou service role não configurados — pulando WhatsApp');
    return;
  }

  try {
    await fetch(`${supabaseUrl}/functions/v1/send-whatsapp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceKey}`,
        Apikey: serviceKey,
      },
      body: JSON.stringify({
        user_id: userId,
        template_key: templateKey,
        payload: { message },
        phone_override: phoneOverride,
      }),
    });
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
  }
}

