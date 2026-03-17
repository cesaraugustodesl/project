'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { StatusBadge } from '@/components/shared/status-badge';
import { CountdownTimer } from '@/components/shared/countdown-timer';
import { OrderTimeline } from '@/components/shared/order-timeline';
import { DisputeButton } from '@/components/buyer/dispute-button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Mail, Ticket, DollarSign, Calendar, MapPin, Shield, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function BuyerOrderPage() {
  const router = useRouter();
  const params = useParams();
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
    fetchOrder();
  }, [user, authLoading, params.id]);

  const fetchOrder = async () => {
    if (!user || !params.id) return;

    const { data, error } = await supabase
      .from('orders')
      .select('*, listings(*)')
      .eq('id', params.id)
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
        })
        .eq('id', order.id)
        .eq('buyer_id', user?.id);

      if (error) throw error;

      toast.success('Transferência confirmada! Pagamento liberado.');
      fetchOrder();
    } catch (error: any) {
      toast.error('Erro ao confirmar transferência');
    } finally {
      setConfirming(false);
    }
  };

  if (authLoading || loading || !order) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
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
      <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/buyer/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Detalhes do Pedido</h1>
            <p className="text-xs text-muted-foreground font-mono">#{order.id.slice(0, 8)}</p>
          </div>
          <StatusBadge status={order.status} type="order" />
        </div>

        {listing && (
          <Card className="p-4">
            <h2 className="font-semibold truncate">{listing.event_title}</h2>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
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
        )}

        {showTransferDeadline && (
          <Card className="p-4 bg-warning/5 border-warning/20">
            <CountdownTimer
              deadline={order.seller_transfer_deadline_at}
              label="Vendedor deve transferir em:"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Se o vendedor nao transferir a tempo, seu pagamento sera devolvido automaticamente.
            </p>
          </Card>
        )}

        {showDisputeDeadline && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <CountdownTimer
              deadline={order.buyer_dispute_deadline_at}
              label="Prazo para contestar:"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Verifique seu e-mail na Ingresse. Se nao recebeu o ingresso, conteste antes do prazo.
            </p>
          </Card>
        )}

        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Seu e-mail Ingresse:</span>
          </div>
          <p className="text-sm font-medium bg-muted/50 px-3 py-2 rounded-lg font-mono">
            {order.buyer_ingresse_email}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-2 text-sm">
              <Ticket className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Qtd:</span>
              <span className="font-medium">{order.quantity}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Valor pago:</span>
              <span className="font-bold text-primary">R$ {order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4">Progresso</h3>
          <OrderTimeline status={order.status} />
        </Card>

        {showDisputeButton && (
          <div className="space-y-3">
            <Card className="p-4 bg-success/5 border-success/20">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-success">Transferencia marcada pelo vendedor</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Verifique se o ingresso chegou no seu e-mail Ingresse.
                  </p>
                </div>
              </div>
            </Card>

            <div className="space-y-2">
              <Button
                onClick={handleConfirmTransfer}
                disabled={confirming}
                className="w-full"
                size="lg"
              >
                {confirming ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Confirmando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirmar que Recebi a Transferência
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Recebeu o ingresso no seu e-mail? Confirme para liberar o pagamento ao vendedor imediatamente.
              </p>
            </div>

            <DisputeButton orderId={order.id} />
            <p className="text-xs text-center text-muted-foreground">
              Nao recebeu? Abra uma disputa. Caso contrario, o pagamento sera liberado automaticamente apos o prazo.
            </p>
          </div>
        )}

        {isComplete && (
          <Card className="p-4 bg-success/5 border-success/20">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-success" />
              <span className="font-semibold text-success">Transacao concluida</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Ingresso transferido e pagamento liberado. Aproveite o evento!
            </p>
          </Card>
        )}

        {order.status === 'cancelled' && (
          <Card className="p-4 bg-destructive/5 border-destructive/20">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <span className="font-medium text-destructive">Pedido cancelado</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              O vendedor nao realizou a transferencia a tempo. Seu pagamento foi devolvido.
            </p>
          </Card>
        )}

        {order.status === 'dispute_opened' && (
          <Card className="p-4 bg-warning/5 border-warning/20">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-warning" />
              <span className="font-medium text-warning">Disputa em analise</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Nossa equipe esta analisando sua contestacao. Voce sera notificado quando houver uma resolucao.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
