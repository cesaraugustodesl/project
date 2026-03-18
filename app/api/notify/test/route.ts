import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { notifyUser } from '@/lib/whatsapp/notify';

function createAuthedClient(authToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${authToken}` } } }
  );
}

export async function POST(request: NextRequest) {
  try {
    const { user_id, auth_token } = await request.json();

    if (!user_id || !auth_token) {
      return NextResponse.json({ error: 'Missing params' }, { status: 400 });
    }

    const supabase = createAuthedClient(auth_token);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || user.id !== user_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await notifyUser(
      user_id,
      'TEST_WHATSAPP',
      'Teste de notificacao do IngressoSeguro. Se esta mensagem chegou, seu WhatsApp esta configurado corretamente.'
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}
