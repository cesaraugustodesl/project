'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function CreateBuyOrder() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    event_name: '',
    event_date_time: '',
    city: '',
    access_type: '',
    ticket_type: '',
    quantity: 1,
    max_price_per_ticket: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Você precisa estar logado');
      router.push('/auth/login');
      return;
    }

    setLoading(true);

    const { error } = await supabase.from('buy_orders').insert({
      buyer_id: user.id,
      event_name: formData.event_name,
      event_date_time: formData.event_date_time || null,
      city: formData.city || null,
      access_type: formData.access_type || null,
      ticket_type: formData.ticket_type || null,
      quantity: formData.quantity,
      max_price_per_ticket: parseFloat(formData.max_price_per_ticket),
      notes: formData.notes || null,
      status: 'open',
    });

    setLoading(false);

    if (error) {
      toast.error('Erro ao criar pedido de compra');
      console.error(error);
      return;
    }

    toast.success('Pedido de compra criado! Vendedores podem entrar em contato.');
    router.push('/buyer/dashboard');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <Link href="/buyer/dashboard">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-6 w-6" />
            Criar Pedido de Compra
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Informe o ingresso que você procura e vendedores podem entrar em contato
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="event_name">Nome do evento *</Label>
              <Input
                id="event_name"
                required
                value={formData.event_name}
                onChange={(e) => setFormData({ ...formData, event_name: e.target.value })}
                placeholder="Ex: Time Warp Brasil 2026"
              />
            </div>

            <div>
              <Label htmlFor="event_date_time">Data e hora</Label>
              <Input
                id="event_date_time"
                type="datetime-local"
                value={formData.event_date_time}
                onChange={(e) => setFormData({ ...formData, event_date_time: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Ex: São Paulo"
              />
            </div>

            <div>
              <Label htmlFor="access_type">Tipo de acesso</Label>
              <Input
                id="access_type"
                value={formData.access_type}
                onChange={(e) => setFormData({ ...formData, access_type: e.target.value })}
                placeholder="Ex: Pista, Camarote, VIP"
              />
            </div>

            <div>
              <Label htmlFor="ticket_type">Tipo de ingresso</Label>
              <Input
                id="ticket_type"
                value={formData.ticket_type}
                onChange={(e) => setFormData({ ...formData, ticket_type: e.target.value })}
                placeholder="Ex: Inteira, Meia"
              />
            </div>

            <div>
              <Label htmlFor="quantity">Quantidade *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
              />
            </div>

            <div>
              <Label htmlFor="max_price_per_ticket">Preço máximo por ingresso (R$) *</Label>
              <Input
                id="max_price_per_ticket"
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.max_price_per_ticket}
                onChange={(e) => setFormData({ ...formData, max_price_per_ticket: e.target.value })}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Informações adicionais sobre o ingresso que você procura"
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Criando...' : 'Criar Pedido de Compra'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
