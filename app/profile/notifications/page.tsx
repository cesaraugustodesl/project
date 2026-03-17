'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Phone, Bell, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  }
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
};

export default function NotificationSettingsPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [phone, setPhone] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (profile) {
      const phoneDigits = profile.phone || '';
      setPhone(formatPhone(phoneDigits));
      // @ts-expect-error profile may not yet include this field in the TS type
      setEnabled(profile.whatsapp_notifications_enabled ?? true);
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Bell className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold mb-2">Notificações</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Entre na sua conta para gerenciar notificações
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/auth/login">
              <Button className="w-full h-12" size="lg">
                Entrar
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" className="w-full h-12" size="lg">
                Criar conta
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      toast.error('Informe um número de WhatsApp válido.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({
          phone: phoneDigits,
          whatsapp_notifications_enabled: enabled,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Preferências de notificações salvas.');
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error('Erro ao salvar preferências.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!user) return;

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      toast.error('Informe um número de WhatsApp válido.');
      return;
    }

    setTesting(true);
    try {
      const { error } = await supabase.functions.invoke('send-whatsapp', {
        body: {
          user_id: user.id,
          template_key: 'TEST_WHATSAPP',
          payload: {
            message:
              '✅ Teste de notificações IngressoSeguro.\n\nSuas notificações por WhatsApp estão ativas.',
          },
          phone_override: phoneDigits,
        },
      });

      if (error) {
        console.error(error);
        toast.error('Erro ao enviar mensagem de teste.');
      } else {
        toast.success('Mensagem de teste enviada para seu WhatsApp.');
      }
    } catch (error: any) {
      console.error(error);
      toast.error('Erro ao enviar mensagem de teste.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <button
          type="button"
          onClick={() => router.push('/profile')}
          className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Voltar para perfil
        </button>

        <h1 className="text-xl font-bold flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notificações por WhatsApp
        </h1>

        <Card className="p-5 space-y-4">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Número de WhatsApp</Label>
              <div className="relative">
                <Input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="(11) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  className="pl-9"
                  required
                />
                <Phone className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-xs text-muted-foreground">
                Usamos este número apenas para notificações importantes sobre seus pedidos.
              </p>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Receber notificações por WhatsApp</p>
                <p className="text-xs text-muted-foreground">
                  Atualizações de pagamento, transferências e disputas.
                </p>
              </div>
              <Switch
                checked={enabled}
                onCheckedChange={setEnabled}
                aria-label="Ativar notificações por WhatsApp"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11"
              size="lg"
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar preferências'}
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            className="w-full h-10 text-sm"
            disabled={testing || !enabled}
            onClick={handleTest}
          >
            {testing ? 'Enviando teste...' : 'Enviar mensagem de teste'}
          </Button>
        </Card>
      </div>
    </div>
  );
}

