import { createClient } from '@supabase/supabase-js';
import { sendWhatsAppMessage } from './client';

function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function notifyUser(
  userId: string,
  templateKey: string,
  message: string,
  phoneOverride?: string
) {
  try {
    const supabase = createServiceClient();
    const { data: user } = await supabase
      .from('users')
      .select('phone, whatsapp_notifications_enabled')
      .eq('id', userId)
      .maybeSingle();

    const phone = phoneOverride || user?.phone;
    const logEntry = {
      user_id: userId,
      channel: 'whatsapp',
      template_key: templateKey,
      payload_json: { message: message.substring(0, 200) },
      status: 'skipped' as 'sent' | 'failed' | 'skipped',
      error_message: null as string | null,
    };

    if (!phone || user?.whatsapp_notifications_enabled === false) {
      logEntry.error_message = !phone ? 'no_phone' : 'notifications_disabled';
      await supabase.from('notifications').insert(logEntry);
      return;
    }

    const result = await sendWhatsAppMessage({ phone, message });
    logEntry.status = result.success
      ? 'sent'
      : result.reason === 'not_configured'
        ? 'skipped'
        : 'failed';
    logEntry.error_message = result.success ? null : String(result.reason);

    await supabase.from('notifications').insert(logEntry);
  } catch (error) {
    console.error('WhatsApp notification error (non-blocking):', error);
  }
}

export async function notifyAdmin(templateKey: string, message: string) {
  const adminPhone = process.env.ADMIN_WHATSAPP_PHONE;
  if (!adminPhone) return;

  try {
    await sendWhatsAppMessage({ phone: adminPhone, message });
  } catch (error) {
    console.error(`Admin WhatsApp notification error (${templateKey}):`, error);
  }
}

export async function notifyWhatsApp(
  userId: string,
  templateKey: string,
  message: string,
  phoneOverride?: string
) {
  await notifyUser(userId, templateKey, message, phoneOverride);
}
