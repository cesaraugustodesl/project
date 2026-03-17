'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { StatusBadge } from '@/components/shared/status-badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Check, X, Ticket, TriangleAlert as AlertTriangle, DollarSign, Image, ExternalLink, Calendar, MapPin } from 'lucide-react';
import { toast } from 'sonner';

function ProofImage({ fileUrl, alt }: { fileUrl: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadSignedUrl = async () => {
      const { data: signedData, error: signError } = await supabase.storage
        .from('proofs')
        .createSignedUrl(fileUrl, 3600);

      if (signError || !signedData?.signedUrl) {
        setError(true);
        return;
      }

      setImgSrc(signedData.signedUrl);
    };

    loadSignedUrl();
  }, [fileUrl]);

  if (error) {
    return (
      <div className="rounded-lg overflow-hidden border border-border/60 bg-background">
        <div className="flex items-center justify-center h-32 bg-muted text-xs text-muted-foreground">
          Imagem não disponível
        </div>
      </div>
    );
  }

  if (!imgSrc) {
    return (
      <div className="rounded-lg overflow-hidden border border-border/60 bg-background">
        <div className="flex items-center justify-center h-32 bg-muted">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden border border-border/60 bg-background">
      <img
        src={imgSrc}
        alt={alt}
        className="w-full h-auto max-h-48 object-contain"
        onError={() => setError(true)}
      />
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/auth/login'); return; }
    if (profile && profile.role !== 'admin') { router.push('/'); return; }
    if (profile && profile.role === 'admin') fetchData();
  }, [user, profile, authLoading]);

  const fetchData = async () => {
    const [listingsRes, disputesRes] = await Promise.all([
      supabase
        .from('listings')
        .select('*, listing_proofs(*)')
        .in('status', ['under_review', 'draft'])
        .order('created_at', { ascending: false }),
      supabase
        .from('disputes')
        .select('*, orders(*, listings(*))')
        .eq('status', 'open')
        .order('created_at', { ascending: false }),
    ]);

    setListings(listingsRes.data || []);
    setDisputes(disputesRes.data || []);
    setLoading(false);
  };

  const handleApprove = async (listingId: string) => {
    const { error } = await supabase
      .from('listings')
      .update({ status: 'verified_published' })
      .eq('id', listingId);

    if (error) {
      toast.error('Erro ao aprovar.');
      return;
    }

    toast.success('Anuncio aprovado e publicado.');
    fetchData();
  };

  const handleReject = async (listingId: string, reason: string) => {
    const { error } = await supabase
      .from('listings')
      .update({ status: 'rejected', rejection_reason: reason })
      .eq('id', listingId);

    if (error) {
      toast.error('Erro ao rejeitar.');
      return;
    }

    toast.success('Anuncio rejeitado.');
    fetchData();
  };

  const handleResolveDispute = async (disputeId: string, orderId: string, resolution: 'buyer' | 'seller') => {
    const disputeStatus = resolution === 'buyer' ? 'resolved_buyer_refund' : 'resolved_seller_release';
    const orderStatus = resolution === 'buyer' ? 'cancelled' : 'completed';
    const escrowStatus = resolution === 'buyer' ? 'cancelled' : 'released_to_seller';
    const paymentStatus = resolution === 'buyer' ? 'refunded' : 'paid';

    const { error: disputeError } = await supabase
      .from('disputes')
      .update({ status: disputeStatus })
      .eq('id', disputeId);

    if (disputeError) {
      toast.error('Erro ao resolver disputa.');
      return;
    }

    await supabase
      .from('orders')
      .update({ status: orderStatus, escrow_status: escrowStatus, payment_status: paymentStatus })
      .eq('id', orderId);

    toast.success(resolution === 'buyer' ? 'Reembolso aprovado.' : 'Pagamento liberado ao vendedor.');
    fetchData();
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Painel Admin</h1>
            <p className="text-sm text-muted-foreground">Gerenciar anuncios e disputas</p>
          </div>
        </div>

        <Tabs defaultValue="listings" className="space-y-4">
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="listings" className="gap-1.5">
              <Ticket className="h-4 w-4" />
              Anuncios ({listings.length})
            </TabsTrigger>
            <TabsTrigger value="disputes" className="gap-1.5">
              <AlertTriangle className="h-4 w-4" />
              Disputas ({disputes.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listings" className="space-y-3">
            {listings.length === 0 ? (
              <Card className="p-8 text-center">
                <Ticket className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">Nenhum anuncio pendente</p>
              </Card>
            ) : (
              listings.map((listing) => (
                <ListingReviewCard
                  key={listing.id}
                  listing={listing}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="disputes" className="space-y-3">
            {disputes.length === 0 ? (
              <Card className="p-8 text-center">
                <AlertTriangle className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">Nenhuma disputa aberta</p>
              </Card>
            ) : (
              disputes.map((dispute) => (
                <DisputeReviewCard
                  key={dispute.id}
                  dispute={dispute}
                  onResolve={handleResolveDispute}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ListingReviewCard({
  listing,
  onApprove,
  onReject,
}: {
  listing: any;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [showProofs, setShowProofs] = useState(false);
  const proofs = listing.listing_proofs || [];

  const proofLabels: Record<string, string> = {
    PRINT_COMPRA: 'Print da compra',
    PRINT_INGRESSOS: 'Print dos ingressos',
    PRINT_TRANSFERENCIA: 'Print da transferencia',
  };

  return (
    <Card className="p-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{listing.event_title}</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(listing.event_date_time).toLocaleDateString('pt-BR')}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {listing.city}
              </span>
            </div>
          </div>
          <StatusBadge status={listing.status} type="listing" />
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2 bg-muted/50 rounded-lg text-center">
            <p className="text-muted-foreground">Tipo</p>
            <p className="font-medium">{listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia Unico'}</p>
          </div>
          <div className="p-2 bg-muted/50 rounded-lg text-center">
            <p className="text-muted-foreground">Qtd</p>
            <p className="font-medium">{listing.quantity_total}</p>
          </div>
          <div className="p-2 bg-muted/50 rounded-lg text-center">
            <p className="text-muted-foreground">Preco</p>
            <p className="font-medium text-primary">R$ {listing.price_per_ticket.toFixed(2)}</p>
          </div>
        </div>

        {proofs.length > 0 && (
          <div>
            <button
              onClick={() => setShowProofs(!showProofs)}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <Image className="h-3.5 w-3.5" />
              {showProofs ? 'Ocultar' : 'Ver'} provas ({proofs.length})
            </button>

            {showProofs && (
              <div className="mt-2 space-y-2">
                {proofs.map((proof: any) => (
                  <div key={proof.id} className="p-3 bg-muted/30 rounded-lg border border-border/60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium">
                        {proofLabels[proof.proof_type] || proof.proof_type}
                      </span>
                      {proof.file_url && (
                        <a
                          href={proof.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Abrir
                        </a>
                      )}
                    </div>
                    {proof.file_url && (
                      <ProofImage
                        fileUrl={proof.file_url}
                        alt={proofLabels[proof.proof_type] || 'Prova'}
                      />
                    )}
                    {proof.extracted_json && (
                      <pre className="mt-2 text-[10px] text-muted-foreground bg-background p-2 rounded border border-border/60 overflow-x-auto">
                        {typeof proof.extracted_json === 'string'
                          ? proof.extracted_json
                          : JSON.stringify(proof.extracted_json, null, 2)}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1 gap-1"
            onClick={() => onApprove(listing.id)}
          >
            <Check className="h-3.5 w-3.5" />
            Aprovar
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive" className="flex-1 gap-1">
                <X className="h-3.5 w-3.5" />
                Rejeitar
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Rejeitar anuncio</AlertDialogTitle>
                <AlertDialogDescription>
                  Informe o motivo da rejeicao para o vendedor.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div>
                <Label>Motivo</Label>
                <Textarea
                  placeholder="Motivo da rejeicao..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1.5"
                  rows={3}
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onReject(listing.id, reason)}
                  disabled={!reason.trim()}
                >
                  Confirmar rejeicao
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
}

function DisputeReviewCard({
  dispute,
  onResolve,
}: {
  dispute: any;
  onResolve: (disputeId: string, orderId: string, resolution: 'buyer' | 'seller') => void;
}) {
  const order = dispute.orders;
  const listing = order?.listings;
  const reasonLabels: Record<string, string> = {
    NOT_RECEIVED: 'Nao recebeu o ingresso',
    WRONG_TICKET: 'Ingresso errado',
    OTHER: 'Outro motivo',
  };

  return (
    <Card className="p-4 space-y-3">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <span className="font-semibold text-sm">{reasonLabels[dispute.reason] || dispute.reason}</span>
        </div>
        {dispute.notes && (
          <p className="text-xs text-muted-foreground mt-1 bg-muted/30 p-2 rounded-lg">{dispute.notes}</p>
        )}
      </div>

      {order && (
        <div className="p-3 bg-muted/30 rounded-lg space-y-1">
          {listing && (
            <p className="text-xs font-medium">{listing.event_title}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>Pedido: <span className="font-mono">#{order.id.slice(0, 8)}</span></span>
            <span>Valor: <span className="font-medium text-primary">R$ {order.total_amount.toFixed(2)}</span></span>
            <span>{order.quantity}x ingresso(s)</span>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-1"
            >
              <DollarSign className="h-3.5 w-3.5" />
              Reembolsar
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reembolsar comprador</AlertDialogTitle>
              <AlertDialogDescription>
                O pagamento sera devolvido ao comprador e o pedido sera cancelado. Esta acao nao pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => onResolve(dispute.id, dispute.order_id, 'buyer')}>
                Confirmar reembolso
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="sm"
              className="flex-1 gap-1"
            >
              <Check className="h-3.5 w-3.5" />
              Liberar vendedor
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Liberar pagamento ao vendedor</AlertDialogTitle>
              <AlertDialogDescription>
                O pagamento sera liberado ao vendedor e o pedido sera concluido. Esta acao nao pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => onResolve(dispute.id, dispute.order_id, 'seller')}>
                Confirmar liberacao
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
}
