'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Copy,
  DollarSign,
  Mail,
  MapPin,
  Shield,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { CountdownTimer } from '@/components/shared/countdown-timer';
import { MarkTransferredButton } from '@/components/seller/mark-transferred-button';
import { Navbar } from '@/components/shared/navbar';
import { OrderTimeline } from '@/components/shared/order-timeline';
import { StatusBadge } from '@/components/shared/status-badge';
import { Card } from '@/components/ui/card';

export default function SellerOrderPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const orderId = params?.id;
  const [order, setOrder] = useState<any>(null);
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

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
      .channel(`seller-order-${order.id}`)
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
          toast.info('Status do pedido atualizado');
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
      .eq('seller_id', user.id)
      .maybeSingle();

    if (error || !data) {
      router.push('/seller/dashboard');
      return;
    }

    setOrder(data);
    setListing(data.listings);
    setLoading(false);
  };

  const copyEmail = () => {
    if (!order?.buyer_ingresse_email) return;
    void navigator.clipboard.writeText(order.buyer_ingresse_email);
    setCopied(true);
    toast.success('E-mail copiado.');
    setTimeout(() => setCopied(false), 2000);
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

  const showTransferButton = order.status === 'awaiting_transfer';
  const showTransferDeadline = order.status === 'awaiting_transfer' && order.seller_transfer_deadline_at;
  const showDisputeDeadline = order.status === 'transfer_marked' && order.buyer_dispute_deadline_at;
  const isComplete = order.status === 'completed' || order.status === 'auto_confirmed';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-lg space-y-4 px-4 py-6 pb-24">
        <div className="flex items-center gap-3">
          <Link href="/seller/dashboard" className="text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">Detalhes do Pedido</h1>
            <p className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</p>
          </div>
          <StatusBadge status={order.status} type="order" />
        </div>

        {order.status === 'pending_payment' ? (
          <Card className="border-muted bg-muted/20 p-4">
            <p className="text-sm font-medium">Pagamento em processamento</p>
            <p className="mt-1 text-xs text-muted-foreground">
              O pedido sera liberado para transferencia assim que o pagamento do comprador for confirmado.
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
            <CountdownTimer deadline={order.seller_transfer_deadline_at} label="Prazo para transferir:" />
            <p className="mt-2 text-xs text-muted-foreground">
              Transfira o ingresso antes do prazo ou o pedido sera cancelado automaticamente.
            </p>
          </Card>
        ) : null}

        {showDisputeDeadline ? (
          <Card className="border-primary/20 bg-primary/5 p-4">
            <CountdownTimer deadline={order.buyer_dispute_deadline_at} label="Prazo de contestacao:" />
            <p className="mt-2 text-xs text-muted-foreground">
              Aguardando o comprador confirmar recebimento. O pagamento sera liberado automaticamente apos o prazo.
            </p>
          </Card>
        ) : null}

        <Card className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">E-mail Ingresse:</span>
            </div>
            <button
              onClick={copyEmail}
              className="flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
            >
              {copied ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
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
              <span className="text-muted-foreground">Valor:</span>
              <span className="font-bold text-primary">R$ {Number(order.seller_amount || order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="mb-4 text-sm font-semibold">Progresso</h3>
          <OrderTimeline status={order.status} />
        </Card>

        {showTransferButton ? (
          <div className="space-y-3">
            <MarkTransferredButton orderId={order.id} />

            <Card className="bg-card/80 p-4">
              <h4 className="mb-3 text-sm font-semibold">Como transferir via Ingresse:</h4>
              <ol className="space-y-2.5">
                {[
                  'Acesse sua conta na Ingresse',
                  'Va em "Meus Ingressos"',
                  'Clique em "Transferir"',
                  `Insira o e-mail: ${order.buyer_ingresse_email}`,
                  'Confirme e depois marque como transferido no app',
                ].map((step, index) => (
                  <li key={index} className="flex items-start gap-3 text-xs text-muted-foreground">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md bg-primary/8 font-mono text-[10px] font-bold text-primary">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        ) : null}

        {isComplete ? (
          <Card className="border-success/20 bg-success/5 p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-success" />
              <span className="font-semibold text-success">Transacao concluida</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Ingresso transferido e pagamento liberado para voce.
            </p>
          </Card>
        ) : null}

        {order.status === 'cancelled' ? (
          <Card className="border-destructive/20 bg-destructive/5 p-4">
            <p className="text-sm font-medium text-destructive">Pedido cancelado</p>
            <p className="mt-1 text-xs text-muted-foreground">
              O prazo de transferencia expirou ou o pedido foi cancelado.
            </p>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
