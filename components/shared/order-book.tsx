'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TrendingUp, Plus, MapPin, Calendar, DollarSign, Users, X, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface BuyOrder {
  id: string;
  buyer_id: string;
  event_name: string;
  event_date_time: string | null;
  city: string | null;
  access_type: string | null;
  ticket_type: string | null;
  quantity: number;
  max_price_per_ticket: number;
  notes: string | null;
  created_at: string;
}

export function OrderBook() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<BuyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    eventName: '',
    eventDate: '',
    city: '',
    quantity: '1',
    maxPrice: '',
    notes: '',
  });

  const handleBuyOrder = (order: BuyOrder) => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    router.push(`/seller/buy-order/${order.id}/accept`);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('buy_orders')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(20);

    setOrders(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Voce precisa estar logado para criar um pedido.');
      return;
    }

    const maxPrice = parseFloat(form.maxPrice);
    const quantity = parseInt(form.quantity);
    if (isNaN(maxPrice) || maxPrice <= 0) {
      toast.error('Informe um valor valido.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('buy_orders').insert({
        buyer_id: user.id,
        event_name: form.eventName,
        event_date: form.eventDate || null,
        city: form.city || null,
        quantity,
        max_price_per_ticket: maxPrice,
        notes: form.notes || null,
        status: 'open',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

      if (error) throw error;

      toast.success('Pedido de compra publicado!');
      setOpen(false);
      setForm({ eventName: '', eventDate: '', city: '', quantity: '1', maxPrice: '', notes: '' });
      fetchOrders();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao publicar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (orderId: string) => {
    const { error } = await supabase
      .from('buy_orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId)
      .eq('buyer_id', user?.id);

    if (!error) {
      toast.success('Pedido cancelado.');
      fetchOrders();
    }
  };

  const grouped = orders.reduce<Record<string, BuyOrder[]>>((acc, o) => {
    const key = o.event_name.toLowerCase();
    if (!acc[key]) acc[key] = [];
    acc[key].push(o);
    return acc;
  }, {});

  return (
    <section className="px-4 pb-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-lg sm:text-xl font-bold">Quero Comprar</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Compradores buscando ingressos — vendedores podem se oferecer
            </p>
          </div>

          {user ? (
            <Link href="/buyer/buy-order/create">
              <Button size="sm" variant="outline" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Quero comprar
              </Button>
            </Link>
          ) : (
            <Link href="/auth/login">
              <Button size="sm" variant="outline" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Quero comprar
              </Button>
            </Link>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <span className="hidden" />
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Publicar pedido de compra</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-3 mt-2">
                <div>
                  <Label htmlFor="bo-event">Evento que voce quer ir</Label>
                  <Input
                    id="bo-event"
                    placeholder="Ex: Lollapalooza 2025"
                    value={form.eventName}
                    onChange={(e) => setForm((p) => ({ ...p, eventName: e.target.value }))}
                    required
                    className="mt-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="bo-date">Data aprox.</Label>
                    <Input
                      id="bo-date"
                      type="date"
                      value={form.eventDate}
                      onChange={(e) => setForm((p) => ({ ...p, eventDate: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bo-city">Cidade</Label>
                    <Input
                      id="bo-city"
                      placeholder="Sao Paulo"
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="bo-qty">Quantidade</Label>
                    <Input
                      id="bo-qty"
                      type="number"
                      min={1}
                      max={10}
                      value={form.quantity}
                      onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bo-price">Maximo por ingresso (R$)</Label>
                    <Input
                      id="bo-price"
                      type="number"
                      step="0.01"
                      min={1}
                      placeholder="0.00"
                      value={form.maxPrice}
                      onChange={(e) => setForm((p) => ({ ...p, maxPrice: e.target.value }))}
                      required
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="bo-notes">Observacoes (opcional)</Label>
                  <Input
                    id="bo-notes"
                    placeholder="Tipo de ingresso, setor, etc."
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" disabled={submitting || !form.eventName} className="w-full mt-2">
                  {submitting ? 'Publicando...' : 'Publicar pedido'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-6 text-center border-dashed">
            <TrendingUp className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Nenhum pedido de compra ainda</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Seja o primeiro a publicar o evento que voce quer ir
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(grouped).map(([key, items]) => {
              const top = items[0];
              const maxBid = Math.max(...items.map((o) => o.max_price_per_ticket));
              const totalQty = items.reduce((s, o) => s + o.quantity, 0);
              const isOwn = items.some((o) => o.buyer_id === user?.id);

              return (
                <Card key={key} className="p-4 hover:bg-accent/20 transition-colors relative group">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{top.event_name}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        {top.city && (
                          <span className="flex items-center gap-0.5">
                            <MapPin className="h-3 w-3" />
                            {top.city}
                          </span>
                        )}
                        {top.event_date_time && (
                          <span className="flex items-center gap-0.5">
                            <Calendar className="h-3 w-3" />
                            {new Date(top.event_date_time).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                          </span>
                        )}
                      </div>
                      {(top.access_type || top.ticket_type) && (
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          {top.access_type && <span>{top.access_type}</span>}
                          {top.access_type && top.ticket_type && <span>·</span>}
                          {top.ticket_type && <span>{top.ticket_type}</span>}
                        </div>
                      )}
                    </div>
                    {isOwn && (
                      <button
                        onClick={() => {
                          const own = items.find((o) => o.buyer_id === user?.id);
                          if (own) handleCancel(own.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/40">
                    <div className="flex items-center gap-1 text-xs">
                      <DollarSign className="h-3 w-3 text-success" />
                      <span className="font-bold text-success">ate R$ {maxBid.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                      <Users className="h-3 w-3" />
                      <span>{items.length}</span>
                      <span className="mx-0.5">·</span>
                      <span>{totalQty} ing.</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1 ml-2"
                      onClick={() => handleBuyOrder(top)}
                    >
                      <ShoppingCart className="h-3 w-3" />
                      Vender
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
