'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ShoppingBag, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];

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

export default function AcceptBuyOrder() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const buyOrderId = params?.id;
  const [buyOrder, setBuyOrder] = useState<BuyOrder | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [selectedListing, setSelectedListing] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [pricePerTicket, setPricePerTicket] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!buyOrderId) return;
    void fetchData();
  }, [buyOrderId, router, user]);

  const fetchData = async () => {
    if (!buyOrderId || !user) return;

    const orderResponse = await supabase
      .from('buy_orders')
      .select('*')
      .eq('id', buyOrderId)
      .eq('status', 'open')
      .maybeSingle();

    if (!orderResponse.data) {
      toast.error('Pedido não encontrado ou já foi atendido');
      router.push('/');
      return;
    }

    setBuyOrder(orderResponse.data);
    setQuantity(orderResponse.data.quantity);
    setPricePerTicket(orderResponse.data.max_price_per_ticket.toString());

    const listingsResponse = await supabase
      .from('listings')
      .select('*')
      .eq('seller_id', user!.id)
      .eq('status', 'verified_published')
      .gt('quantity_available', 0);

    setListings(listingsResponse.data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedListing) {
      toast.error('Selecione um ingresso');
      return;
    }

    if (!buyOrder) return;

    const listing = listings.find(l => l.id === selectedListing);
    if (!listing) return;

    if (quantity > listing.quantity_available) {
      toast.error(`Você só tem ${listing.quantity_available} ingressos disponíveis`);
      return;
    }

    if (quantity > buyOrder.quantity) {
      toast.error(`O comprador só quer ${buyOrder.quantity} ingressos`);
      return;
    }

    const price = parseFloat(pricePerTicket);
    if (isNaN(price) || price <= 0) {
      toast.error('Preço inválido');
      return;
    }

    if (price > buyOrder.max_price_per_ticket) {
      toast.error(`O preço máximo do comprador é R$ ${buyOrder.max_price_per_ticket.toFixed(2)}`);
      return;
    }

    setSubmitting(true);

    const matchResponse = await supabase
      .from('buy_order_matches')
      .insert({
        buy_order_id: buyOrder.id,
        listing_id: selectedListing,
        seller_id: user!.id,
        buyer_id: buyOrder.buyer_id,
        quantity,
        price_per_ticket: price,
        status: 'pending_payment',
      })
      .select()
      .single();

    if (matchResponse.error) {
      toast.error('Erro ao criar oferta');
      console.error(matchResponse.error);
      setSubmitting(false);
      return;
    }

    await supabase.from('notifications').insert({
      user_id: buyOrder.buyer_id,
      channel: 'whatsapp',
      template_key: 'buy_order_matched',
      payload_json: {
        event_name: buyOrder.event_name,
        quantity,
        price_per_ticket: price,
        total: (quantity * price).toFixed(2),
        match_id: matchResponse.data.id,
      },
      status: 'queued',
    });

    toast.success('Oferta enviada! O comprador será notificado.');
    router.push('/seller/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!buyOrder) return null;

  const matchingListings = listings.filter(l => {
    const nameMatch = l.event_title.toLowerCase().includes(buyOrder.event_name.toLowerCase());
    const cityMatch = !buyOrder.city || (l.city || '').toLowerCase().includes(buyOrder.city.toLowerCase());
    return nameMatch && cityMatch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-6 w-6" />
            Atender Pedido de Compra
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Escolha qual ingresso você quer vender para este comprador
          </p>
        </div>

        <Card className="p-6 mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            Pedido do Comprador
          </h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Evento:</span>{' '}
              <span className="font-medium">{buyOrder.event_name}</span>
            </div>
            {buyOrder.city && (
              <div>
                <span className="text-muted-foreground">Cidade:</span>{' '}
                <span className="font-medium">{buyOrder.city}</span>
              </div>
            )}
            {buyOrder.access_type && (
              <div>
                <span className="text-muted-foreground">Tipo de acesso:</span>{' '}
                <span className="font-medium">{buyOrder.access_type}</span>
              </div>
            )}
            {buyOrder.ticket_type && (
              <div>
                <span className="text-muted-foreground">Tipo de ingresso:</span>{' '}
                <span className="font-medium">{buyOrder.ticket_type}</span>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Quantidade:</span>{' '}
              <span className="font-medium">{buyOrder.quantity}x</span>
            </div>
            <div>
              <span className="text-muted-foreground">Preço máximo por ingresso:</span>{' '}
              <span className="font-medium text-success">R$ {buyOrder.max_price_per_ticket.toFixed(2)}</span>
            </div>
            {buyOrder.notes && (
              <div>
                <span className="text-muted-foreground">Observações:</span>{' '}
                <span className="font-medium">{buyOrder.notes}</span>
              </div>
            )}
          </div>
        </Card>

        {matchingListings.length > 0 && (
          <Card className="p-6 mb-6 border-success/40 bg-success/5">
            <div className="flex items-start gap-2 mb-4">
              <CheckCircle className="h-5 w-5 text-success mt-0.5" />
              <div>
                <h3 className="font-semibold text-success">Ingressos Correspondentes</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Encontramos {matchingListings.length} ingresso(s) que correspondem ao pedido
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {matchingListings.map(listing => (
                <div
                  key={listing.id}
                  onClick={() => setSelectedListing(listing.id)}
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedListing === listing.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{listing.event_title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{listing.city}</span>
                        <span>•</span>
                        <span>{listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia Único'}</span>
                        <span>•</span>
                        <span>{listing.ticket_type === 'INTEIRA' ? 'Inteira' : 'Meia'}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-xs">
                        {listing.quantity_available}x disponível
                      </Badge>
                      <p className="text-sm font-semibold mt-1">R$ {listing.price_per_ticket.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <form onSubmit={handleSubmit}>
          <Card className="p-6 space-y-5">
            <h3 className="font-semibold">Sua Oferta</h3>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="listing">Selecione o ingresso *</Label>
                <Link href="/seller/listings/create">
                  <Button type="button" variant="outline" size="sm" className="gap-1.5 h-7">
                    <Plus className="h-3.5 w-3.5" />
                    Criar anúncio
                  </Button>
                </Link>
              </div>
              {listings.length === 0 ? (
                <div className="mt-1.5 p-4 rounded-lg border border-dashed border-border bg-muted/30 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    Você ainda não tem ingressos cadastrados
                  </p>
                  <Link href="/seller/listings/create">
                    <Button type="button" variant="default" size="sm" className="gap-1.5">
                      <Plus className="h-4 w-4" />
                      Criar primeiro anúncio
                    </Button>
                  </Link>
                </div>
              ) : (
                <select
                  id="listing"
                  required
                  value={selectedListing}
                  onChange={(e) => setSelectedListing(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Escolha um ingresso</option>
                  {listings.map(listing => (
                    <option key={listing.id} value={listing.id}>
                      {listing.event_title} - {listing.city} ({listing.quantity_available}x disponível - R$ {listing.price_per_ticket.toFixed(2)})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {listings.length > 0 && (
              <>
                <div>
                  <Label htmlFor="quantity">Quantidade *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={buyOrder.quantity}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Máximo: {buyOrder.quantity} (solicitado pelo comprador)
                  </p>
                </div>

                <div>
                  <Label htmlFor="price">Preço por ingresso (R$) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    max={buyOrder.max_price_per_ticket}
                    required
                    value={pricePerTicket}
                    onChange={(e) => setPricePerTicket(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Máximo: R$ {buyOrder.max_price_per_ticket.toFixed(2)} (limite do comprador)
                  </p>
                </div>
              </>
            )}

            {listings.length > 0 && (
              <>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="font-semibold">
                      R$ {(quantity * parseFloat(pricePerTicket || '0')).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    O comprador tem 30 minutos para pagar após sua oferta
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={submitting || !selectedListing}>
                  {submitting ? 'Enviando...' : 'Enviar Oferta ao Comprador'}
                </Button>
              </>
            )}
          </Card>
        </form>
      </div>
    </div>
  );
}
