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
import { MarkTransferredButton } from '@/components/seller/mark-transferred-button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Mail, Ticket, DollarSign, Calendar, MapPin, Copy, CheckCircle, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function SellerOrderPage() {
  const router = useRouter();
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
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
    fetchOrder();
  }, [user, authLoading, params.id]);

  const fetchOrder = async () => {
    if (!user || !params.id) return;

    const { data, error } = await supabase
      .from('orders')
      .select('*, listings(*)')
      .eq('id', params.id)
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
    if (order?.buyer_ingresse_email) {
      navigator.clipboard.writeText(order.buyer_ingresse_email);
      setCopied(true);
      toast.success('E-mail copiado!');
      setTimeout(() => setCopied(false), 2000);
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

  const showTransferButton = order.status === 'awaiting_transfer';
  const showTransferDeadline = order.status === 'awaiting_transfer' && order.seller_transfer_deadline_at;
  const showDisputeDeadline = order.status === 'transfer_marked' && order.buyer_dispute_deadline_at;
  const isComplete = order.status === 'completed' || order.status === 'auto_confirmed';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/seller/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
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
              label="Prazo para transferir:"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Transfira o ingresso antes do prazo ou o pedido sera cancelado automaticamente.
            </p>
          </Card>
        )}

        {showDisputeDeadline && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <CountdownTimer
              deadline={order.buyer_dispute_deadline_at}
              label="Prazo de contestacao:"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Aguardando comprador confirmar recebimento. Pagamento sera liberado automaticamente apos o prazo.
            </p>
          </Card>
        )}

        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">E-mail Ingresse:</span>
            </div>
            <button
              onClick={copyEmail}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              {copied ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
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
              <span className="text-muted-foreground">Valor:</span>
              <span className="font-bold text-primary">R$ {order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4">Progresso</h3>
          <OrderTimeline status={order.status} />
        </Card>

        {showTransferButton && (
          <div className="space-y-3">
            <MarkTransferredButton orderId={order.id} />

            <Card className="p-4 bg-card/80">
              <h4 className="text-sm font-semibold mb-3">Como transferir via Ingresse:</h4>
              <ol className="space-y-2.5">
                {[
                  'Acesse sua conta na Ingresse',
                  'Va em "Meus Ingressos"',
                  'Clique em "Transferir"',
                  `Insira o e-mail: ${order.buyer_ingresse_email}`,
                  'Confirme e clique em "Marcar como Transferido" acima',
                ].map((step, i) => (
                  <li key={i} className="flex gap-3 items-start text-xs text-muted-foreground">
                    <span className="flex-shrink-0 w-5 h-5 rounded-md bg-primary/8 text-primary flex items-center justify-center text-[10px] font-mono font-bold">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        )}

        {isComplete && (
          <Card className="p-4 bg-success/5 border-success/20">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-success" />
              <span className="font-semibold text-success">Transacao concluida</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Ingresso transferido e pagamento liberado para voce.
            </p>
          </Card>
        )}

        {order.status === 'cancelled' && (
          <Card className="p-4 bg-destructive/5 border-destructive/20">
            <p className="text-sm text-destructive font-medium">Pedido cancelado</p>
            <p className="text-xs text-muted-foreground mt-1">
              O prazo de transferencia expirou ou o pedido foi cancelado.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
