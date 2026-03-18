'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  DollarSign,
  Mail,
  MapPin,
  Shield,
  Ticket,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { DisputeButton } from '@/components/buyer/dispute-button';
import { CountdownTimer } from '@/components/shared/countdown-timer';
import { Navbar } from '@/components/shared/navbar';
import { OrderTimeline } from '@/components/shared/order-timeline';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function BuyerOrderPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const orderId = params?.id;
  const paymentStatus = searchParams?.get('payment');
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (!orderId) return;
    void fetchOrder();
  }, [authLoading, orderId, router, user]);

  useEffect(() => {
    if (!order?.id) return;

    const channel = supabase
      .channel(`buyer-order-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          setOrder((current: any) => (current ? { ...current, ...payload.new } : current));
          toast.info('Status atualizado');
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [order?.id]);

  const fetchOrder = async () => {
    if (!user || !orderId) return;

    const { data, error } = await supabase
      .from('orders')
      .select('*, listings(*)')
      .eq('id', orderId)
      .eq('buyer_id', user.id)
      .maybeSingle();

    if (error || !data) {
      router.push('/buyer/dashboard');
      return;
    }

    setOrder(data);
    setListing(data.listings);
    setLoading(false);
  };

  const handleConfirmTransfer = async () => {
    if (!order || confirming) return;

    setConfirming(true);

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'completed',
          buyer_confirmed_at: new Date().toISOString(),
          escrow_status: 'released_to_seller',
          seller_payout_status: 'pending',
        })
        .eq('id', order.id)
        .eq('buyer_id', user?.id);

      if (error) throw error;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        fetch('/api/notify/order-completed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: order.id,
            auth_token: session.access_token,
          }),
        }).catch(() => {});
      }

      toast.success('Transferencia confirmada. Pagamento liberado.');
      await fetchOrder();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao confirmar transferencia');
    } finally {
      setConfirming(false);
    }
  };

  if (authLoading || loading || !order) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  const showDisputeButton = order.status === 'transfer_marked';
  const showTransferDeadline = order.status === 'awaiting_transfer' && order.seller_transfer_deadline_at;
  const showDisputeDeadline = order.status === 'transfer_marked' && order.buyer_dispute_deadline_at;
  const isComplete = order.status === 'completed' || order.status === 'auto_confirmed';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-lg space-y-4 px-4 py-6 pb-24">
        <div className="flex items-center gap-3">
          <Link href="/buyer/dashboard" className="text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">Detalhes do Pedido</h1>
            <p className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</p>
          </div>
          <StatusBadge status={order.status} type="order" />
        </div>

        {paymentStatus === 'success' ? (
          <Card className="mb-4 border-success/30 bg-success/10 p-4">
            <p className="text-sm font-medium text-success">Pagamento confirmado. Aguarde a transferencia do vendedor.</p>
          </Card>
        ) : null}
        {paymentStatus === 'failure' ? (
          <Card className="mb-4 border-destructive/30 bg-destructive/10 p-4">
            <p className="text-sm font-medium text-destructive">Pagamento nao aprovado. Tente novamente.</p>
          </Card>
        ) : null}
        {paymentStatus === 'pending' ? (
          <Card className="mb-4 border-warning/30 bg-warning/10 p-4">
            <p className="text-sm font-medium text-warning">Pagamento pendente. Aguardando confirmacao do Mercado Pago.</p>
          </Card>
        ) : null}

        {order.status === 'pending_payment' ? (
          <Card className="border-muted bg-muted/20 p-4">
            <p className="text-sm font-medium">Pagamento em processamento</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Assim que o Mercado Pago confirmar o pagamento, o pedido avanca automaticamente.
            </p>
          </Card>
        ) : null}

        {listing ? (
          <Card className="p-4">
            <h2 className="truncate font-semibold">{listing.event_title}</h2>
            <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(listing.event_date_time).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {listing.city}
              </span>
            </div>
          </Card>
        ) : null}

        {showTransferDeadline ? (
          <Card className="border-warning/20 bg-warning/5 p-4">
            <CountdownTimer deadline={order.seller_transfer_deadline_at} label="Vendedor deve transferir em:" />
            <p className="mt-2 text-xs text-muted-foreground">
              Se o vendedor nao transferir a tempo, seu pagamento sera devolvido automaticamente.
            </p>
          </Card>
        ) : null}

        {showDisputeDeadline ? (
          <Card className="border-primary/20 bg-primary/5 p-4">
            <CountdownTimer deadline={order.buyer_dispute_deadline_at} label="Prazo para contestar:" />
            <p className="mt-2 text-xs text-muted-foreground">
              Verifique sua conta Ingresse. Se nao recebeu o ingresso, conteste antes do prazo.
            </p>
          </Card>
        ) : null}

        <Card className="space-y-3 p-4">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Seu e-mail Ingresse:</span>
          </div>
          <p className="rounded-lg bg-muted/50 px-3 py-2 font-mono text-sm font-medium">{order.buyer_ingresse_email}</p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-2 text-sm">
              <Ticket className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Qtd:</span>
              <span className="font-medium">{order.quantity}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Valor pago:</span>
              <span className="font-bold text-primary">R$ {Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="mb-4 text-sm font-semibold">Progresso</h3>
          <OrderTimeline status={order.status} />
        </Card>

        {showDisputeButton ? (
          <div className="space-y-3">
            <Card className="border-success/20 bg-success/5 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-success" />
                <div>
                  <p className="text-sm font-medium text-success">Transferencia marcada pelo vendedor</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Verifique se o ingresso chegou no seu e-mail Ingresse.
                  </p>
                </div>
              </div>
            </Card>

            <div className="space-y-2">
              <Button onClick={handleConfirmTransfer} disabled={confirming} className="w-full" size="lg">
                {confirming ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Confirmando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Confirmar que Recebi a Transferencia
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Recebeu o ingresso no seu e-mail? Confirme para liberar o pagamento imediatamente.
              </p>
            </div>

            <DisputeButton orderId={order.id} />
            <p className="text-center text-xs text-muted-foreground">
              Nao recebeu? Abra uma disputa. Caso contrario, o pagamento sera liberado apos o prazo.
            </p>
          </div>
        ) : null}

        {isComplete ? (
          <Card className="border-success/20 bg-success/5 p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-success" />
              <span className="font-semibold text-success">Transacao concluida</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Ingresso transferido e pagamento liberado. Aproveite o evento.
            </p>
          </Card>
        ) : null}

        {order.status === 'cancelled' ? (
          <Card className="border-destructive/20 bg-destructive/5 p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <span className="font-medium text-destructive">Pedido cancelado</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              O vendedor nao realizou a transferencia a tempo. Seu pagamento foi devolvido.
            </p>
          </Card>
        ) : null}

        {order.status === 'dispute_opened' ? (
          <Card className="border-warning/20 bg-warning/5 p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-warning" />
              <span className="font-medium text-warning">Disputa em analise</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Nossa equipe esta analisando sua contestacao. Voce sera notificado quando houver resolucao.
            </p>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
