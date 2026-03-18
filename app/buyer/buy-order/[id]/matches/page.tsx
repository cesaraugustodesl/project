'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle, Clock, AlertCircle, Ticket } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Database } from '@/lib/supabase/types';
import { CountdownTimer } from '@/components/shared/countdown-timer';

type Listing = Database['public']['Tables']['listings']['Row'];

interface BuyOrderMatch {
  id: string;
  buy_order_id: string;
  listing_id: string;
  seller_id: string;
  buyer_id: string;
  quantity: number;
  price_per_ticket: number;
  status: string;
  expires_at: string;
  created_at: string;
  listing: Listing;
}

interface BuyOrder {
  id: string;
  event_name: string;
  quantity: number;
  max_price_per_ticket: number;
  status: string;
}

export default function BuyOrderMatches() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const buyOrderId = params?.id;
  const [buyOrder, setBuyOrder] = useState<BuyOrder | null>(null);
  const [matches, setMatches] = useState<BuyOrderMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingMatchId, setProcessingMatchId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!buyOrderId) return;
    void fetchData();

    const channel = supabase
      .channel('buy_order_matches_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'buy_order_matches',
          filter: `buy_order_id=eq.${buyOrderId}`,
        },
        () => {
          void fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [buyOrderId, router, user]);

  const fetchData = async () => {
    if (!buyOrderId || !user) return;

    const { data: orderData } = await supabase
      .from('buy_orders')
      .select('*')
      .eq('id', buyOrderId)
      .eq('buyer_id', user.id)
      .maybeSingle();

    if (!orderData) {
      toast.error('Pedido não encontrado');
      router.push('/buyer/dashboard');
      return;
    }

    setBuyOrder(orderData);

    const { data: matchesData } = await supabase
      .from('buy_order_matches')
      .select('*, listing:listings(*)')
      .eq('buy_order_id', buyOrderId)
      .in('status', ['pending_payment', 'order_created'])
      .order('created_at', { ascending: false });

    setMatches((matchesData as any) || []);
    setLoading(false);
  };

  const handleAcceptMatch = async (match: BuyOrderMatch) => {
    setProcessingMatchId(match.id);

    const now = new Date();
    const expiresAt = new Date(match.expires_at);

    if (now > expiresAt) {
      toast.error('Esta oferta expirou');
      await supabase
        .from('buy_order_matches')
        .update({ status: 'expired' })
        .eq('id', match.id);
      fetchData();
      setProcessingMatchId(null);
      return;
    }

    const totalAmount = match.quantity * match.price_per_ticket;

    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        listing_id: match.listing_id,
        seller_id: match.seller_id,
        buyer_id: user!.id,
        platform_id: match.listing.platform_id,
        quantity: match.quantity,
        total_amount: totalAmount,
        payment_status: 'pending',
        escrow_status: 'holding',
        status: 'awaiting_transfer',
        buyer_ingresse_email: '',
      })
      .select()
      .single();

    if (error) {
      toast.error('Erro ao criar pedido');
      console.error(error);
      setProcessingMatchId(null);
      return;
    }

    await supabase
      .from('buy_order_matches')
      .update({ status: 'order_created' })
      .eq('id', match.id);

    await supabase
      .from('buy_orders')
      .update({ status: 'matched' })
      .eq('id', match.buy_order_id);

    toast.success('Pedido criado! Prossiga para o pagamento.');
    router.push(`/buyer/orders/${order.id}`);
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

  const activeMatches = matches.filter(m => m.status === 'pending_payment');

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
        <Link href="/buyer/dashboard">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Ticket className="h-6 w-6" />
            Ofertas Recebidas
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Vendedores interessados no seu pedido: {buyOrder.event_name}
          </p>
        </div>

        <Card className="p-6 mb-6 border-primary/40 bg-primary/5">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-primary">Seu Pedido</h3>
              <div className="mt-2 text-sm space-y-1">
                <p><span className="text-muted-foreground">Evento:</span> {buyOrder.event_name}</p>
                <p><span className="text-muted-foreground">Quantidade:</span> {buyOrder.quantity}x</p>
                <p><span className="text-muted-foreground">Preço máximo:</span> R$ {buyOrder.max_price_per_ticket.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </Card>

        {activeMatches.length === 0 ? (
          <Card className="p-12 text-center">
            <Clock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Aguardando ofertas</h3>
            <p className="text-sm text-muted-foreground">
              Quando um vendedor oferecer um ingresso, você verá aqui e receberá uma notificação.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {activeMatches.map((match) => {
              const totalAmount = match.quantity * match.price_per_ticket;
              const isExpired = new Date() > new Date(match.expires_at);

              return (
                <Card key={match.id} className={`p-6 ${isExpired ? 'opacity-60' : 'border-success/40'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold">{match.listing.event_title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{match.listing.city}</span>
                        <span>•</span>
                        <span>{match.listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia Único'}</span>
                        <span>•</span>
                        <span>{match.listing.ticket_type === 'INTEIRA' ? 'Inteira' : 'Meia'}</span>
                      </div>
                    </div>
                    {!isExpired && (
                      <Badge variant="outline" className="text-success border-success/40">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Disponível
                      </Badge>
                    )}
                    {isExpired && (
                      <Badge variant="outline" className="text-muted-foreground">
                        Expirado
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-muted-foreground">Quantidade:</span>
                      <p className="font-semibold">{match.quantity}x</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço unitário:</span>
                      <p className="font-semibold">R$ {match.price_per_ticket.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total:</span>
                      <p className="font-semibold text-lg text-success">R$ {totalAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expira em:</span>
                      {!isExpired && <CountdownTimer deadline={match.expires_at} />}
                      {isExpired && <p className="font-semibold text-muted-foreground">Expirado</p>}
                    </div>
                  </div>

                  {!isExpired && (
                    <Button
                      onClick={() => handleAcceptMatch(match)}
                      disabled={processingMatchId === match.id}
                      className="w-full"
                    >
                      {processingMatchId === match.id ? 'Processando...' : 'Aceitar e Prosseguir para Pagamento'}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
