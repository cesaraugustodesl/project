'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  }
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
};

export default function NotificationSettingsPage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [phone, setPhone] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setPhone(formatPhone(profile.phone || ''));
    setEnabled(profile.whatsapp_notifications_enabled ?? true);
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      toast.error('Informe um numero de WhatsApp valido.');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('users')
      .update({
        phone: phoneDigits,
        whatsapp_notifications_enabled: enabled,
      })
      .eq('id', user.id);

    if (error) {
      toast.error('Erro ao salvar preferencias.');
      setSaving(false);
      return;
    }

    await refreshProfile();
    toast.success('Preferencias salvas.');
    setSaving(false);
  };

  const handleTest = async () => {
    if (!user) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Sessao expirada. Faca login novamente.');
      return;
    }

    setTesting(true);
    const response = await fetch('/api/notify/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id,
        auth_token: session.access_token,
      }),
    });

    if (!response.ok) {
      toast.error('Nao foi possivel enviar o teste.');
    } else {
      toast.success('Mensagem de teste enviada para seu WhatsApp.');
    }
    setTesting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Bell className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mb-2 text-xl font-bold">Notificacoes</h1>
          <p className="mb-6 text-sm text-muted-foreground">Entre na sua conta para gerenciar seu WhatsApp.</p>
          <div className="flex flex-col gap-3">
            <Link href="/auth/login">
              <Button className="h-12 w-full">Entrar</Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" className="h-12 w-full">
                Criar conta
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <Link href="/profile">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <h1 className="mb-6 flex items-center gap-2 text-xl font-bold">
          <MessageCircle className="h-5 w-5" />
          Notificacoes WhatsApp
        </h1>

        <Card className="space-y-5 p-5">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Notificacoes ativas</Label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Receber avisos sobre pagamentos, vendas, transferencias e disputas.
              </p>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>

          <div>
            <Label htmlFor="phone" className="text-xs">
              Numero do WhatsApp
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(event) => setPhone(formatPhone(event.target.value))}
              className="mt-1"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">Informe DDD + numero. Exemplo: 11999999999.</p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outline" onClick={handleTest} disabled={testing || !enabled}>
              {testing ? 'Enviando...' : 'Testar'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
