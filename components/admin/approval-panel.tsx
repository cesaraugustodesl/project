'use client';

import { useEffect, useState } from 'react';
import { Calendar, Check, DollarSign, ExternalLink, Image, MapPin, ShieldAlert, Ticket, TriangleAlert as AlertTriangle, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { RiskFlag, ScoreBadge } from '@/components/shared/score-badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { getListingsVisibilityThresholdIso } from '@/lib/listing-dates';

function formatPublicName(fullName?: string | null) {
  if (!fullName) return 'Usuario';
  const [firstName, lastName] = fullName.trim().split(/\s+/);
  return lastName ? `${firstName} ${lastName.charAt(0)}.` : firstName;
}

function ProofImage({ fileUrl, signedUrl, alt }: { fileUrl: string; signedUrl?: string | null; alt: string }) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSignedUrl = async () => {
      if (signedUrl) {
        setImgSrc(signedUrl);
        return;
      }

      const { data, error: signError } = await supabase.storage.from('proofs').createSignedUrl(fileUrl, 3600);
      if (!active) return;

      if (signError || !data?.signedUrl) {
        setError(true);
        return;
      }

      setImgSrc(data.signedUrl);
    };

    void loadSignedUrl();
    return () => {
      active = false;
    };
  }, [fileUrl, signedUrl]);

  if (error) {
    return (
      <div className="rounded-lg border border-border/60 bg-background">
        <div className="flex h-32 items-center justify-center bg-muted text-xs text-muted-foreground">Imagem nao disponivel</div>
      </div>
    );
  }

  if (!imgSrc) {
    return (
      <div className="rounded-lg border border-border/60 bg-background">
        <div className="flex h-32 items-center justify-center bg-muted">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-background">
      <img src={imgSrc} alt={alt} className="h-auto max-h-48 w-full object-contain" onError={() => setError(true)} />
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
  const sellerName = formatPublicName(listing.seller?.full_name);

  const proofLabels: Record<string, string> = {
    PRINT_COMPRA: 'Print da compra',
    PRINT_INGRESSOS: 'Print dos ingressos',
    PRINT_TRANSFERENCIA: 'Print da transferencia',
  };

  return (
    <Card className="p-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold">{listing.event_title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{sellerName}</span>
              <ScoreBadge
                tier={(listing.seller?.seller_tier || 'new') as any}
                score={listing.seller?.seller_score || 50}
                type="seller"
              />
              <RiskFlag reason={listing.seller?.risk_flag ? listing.seller?.risk_reason : null} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(listing.event_date_time).toLocaleDateString('pt-BR')}
              </span>
              {listing.city ? (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {listing.city}
                </span>
              ) : null}
            </div>
          </div>
          <StatusBadge status={listing.status} type="listing" />
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <p className="text-muted-foreground">Tipo</p>
            <p className="font-medium">{listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia unico'}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <p className="text-muted-foreground">Qtd</p>
            <p className="font-medium">{listing.quantity_total}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <p className="text-muted-foreground">Preco</p>
            <p className="font-medium text-primary">R$ {Number(listing.price_per_ticket).toFixed(2)}</p>
          </div>
        </div>

        {proofs.length > 0 ? (
          <div>
            <button
              onClick={() => setShowProofs((current) => !current)}
              className="flex items-center gap-1.5 text-xs text-primary transition-colors hover:text-primary/80"
            >
              <Image className="h-3.5 w-3.5" />
              {showProofs ? 'Ocultar' : 'Ver'} prints anexados ({proofs.length})
            </button>

            {showProofs ? (
              <div className="mt-2 space-y-2">
                {proofs.map((proof: any) => (
                  <div key={proof.id} className="rounded-lg border border-border/60 bg-muted/30 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium">{proofLabels[proof.proof_type] || proof.proof_type}</span>
                      {proof.signed_url ? (
                        <a
                          href={proof.signed_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary transition-colors hover:text-primary/80"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Abrir imagem
                        </a>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <ExternalLink className="h-3 w-3" />
                          Arquivo assinado
                        </span>
                      )}
                    </div>
                    {proof.file_url ? (
                      <ProofImage
                        fileUrl={proof.file_url}
                        signedUrl={proof.signed_url}
                        alt={proofLabels[proof.proof_type] || 'Prova'}
                      />
                    ) : null}
                    {proof.extracted_json ? (
                      <pre className="mt-2 overflow-x-auto rounded border border-border/60 bg-background p-2 text-[10px] text-muted-foreground">
                        {typeof proof.extracted_json === 'string'
                          ? proof.extracted_json
                          : JSON.stringify(proof.extracted_json, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex gap-2">
          <Button size="sm" className="flex-1 gap-1" onClick={() => onApprove(listing.id)}>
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
                <AlertDialogDescription>Informe o motivo da rejeicao para o vendedor.</AlertDialogDescription>
              </AlertDialogHeader>
              <div>
                <Label>Motivo</Label>
                <Textarea
                  placeholder="Motivo da rejeicao..."
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-1.5"
                  rows={3}
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => onReject(listing.id, reason)} disabled={!reason.trim()}>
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
    <Card className="space-y-3 p-4">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <span className="text-sm font-semibold">{reasonLabels[dispute.reason] || dispute.reason}</span>
        </div>
        {dispute.notes ? (
          <p className="mt-1 rounded-lg bg-muted/30 p-2 text-xs text-muted-foreground">{dispute.notes}</p>
        ) : null}
      </div>

      {order ? (
        <div className="space-y-1 rounded-lg bg-muted/30 p-3">
          {listing ? <p className="text-xs font-medium">{listing.event_title}</p> : null}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>Pedido: #{order.id.slice(0, 8)}</span>
            <span>Valor: R$ {Number(order.total_amount).toFixed(2)}</span>
            <span>{order.quantity}x ingresso(s)</span>
          </div>
        </div>
      ) : null}

      <div className="flex gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="outline" className="flex-1 gap-1">
              <DollarSign className="h-3.5 w-3.5" />
              Reembolsar
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reembolsar comprador</AlertDialogTitle>
              <AlertDialogDescription>
                O pagamento sera devolvido ao comprador e o pedido sera cancelado.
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
            <Button size="sm" className="flex-1 gap-1">
              <Check className="h-3.5 w-3.5" />
              Liberar vendedor
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Liberar pagamento ao vendedor</AlertDialogTitle>
              <AlertDialogDescription>O pagamento sera liberado ao vendedor e o pedido sera concluido.</AlertDialogDescription>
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

function RiskUserCard({
  user,
  onClearRisk,
}: {
  user: any;
  onClearRisk: (userId: string) => void;
}) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{formatPublicName(user.full_name)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Atualizado em {user.score_updated_at ? new Date(user.score_updated_at).toLocaleString('pt-BR') : '-'}
          </p>
        </div>
        <ShieldAlert className="h-5 w-5 text-destructive" />
      </div>

      <div className="flex flex-wrap gap-2">
        <ScoreBadge tier={(user.seller_tier || 'new') as any} score={user.seller_score || 50} type="seller" />
        <ScoreBadge tier={(user.buyer_tier || 'new') as any} score={user.buyer_score || 50} type="buyer" />
      </div>

      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-muted-foreground">
        {user.risk_reason || 'Sem motivo informado'}
      </div>

      <Button size="sm" variant="outline" onClick={() => onClearRisk(user.id)}>
        Limpar flag
      </Button>
    </Card>
  );
}

export function ApprovalPanel() {
  const [listings, setListings] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [riskUsers, setRiskUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        toast.error('Sessao expirada.');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/admin/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token: session.access_token }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Nao foi possivel carregar a fila de aprovacoes.');
      }

      setListings(payload.listings || []);
      setDisputes(payload.disputes || []);
      setRiskUsers(payload.riskUsers || []);
    } catch (error: any) {
      console.error('Approval queue fetch error:', error);
      toast.error(error.message || 'Nao foi possivel carregar a fila de aprovacoes.');
      setListings([]);
      setDisputes([]);
      setRiskUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const withAdminToken = async (callback: (token: string) => Promise<void>) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Sessao expirada.');
      return;
    }

    await callback(session.access_token);
  };

  const handleApprove = async (listingId: string) => {
    const { data: currentListing, error: currentListingError } = await supabase
      .from('listings')
      .select('id, quantity_total, quantity_available, event_date_time')
      .eq('id', listingId)
      .maybeSingle();

    if (currentListingError || !currentListing) {
      toast.error('Nao foi possivel carregar o anuncio para aprovacao.');
      return;
    }

    const visibilityThreshold = getListingsVisibilityThresholdIso();
    if (currentListing.event_date_time < visibilityThreshold) {
      toast.error(
        `Esse anuncio esta com data passada (${new Date(currentListing.event_date_time).toLocaleDateString('pt-BR')}) e nao aparecera na home. Corrija a data antes de aprovar.`
      );
      return;
    }

    const nextQuantityAvailable =
      currentListing.quantity_available && currentListing.quantity_available > 0
        ? currentListing.quantity_available
        : Math.max(currentListing.quantity_total || 1, 1);

    const { error } = await supabase
      .from('listings')
      .update({
        status: 'verified_published',
        quantity_available: nextQuantityAvailable,
        rejection_reason: null,
      })
      .eq('id', listingId);

    if (error) {
      toast.error('Erro ao aprovar.');
      return;
    }

    await withAdminToken(async (token) => {
      await fetch('/api/admin/listings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, type: 'approved', auth_token: token }),
      }).catch(() => {});
    });

    toast.success('Anuncio aprovado e publicado.');
    await fetchData();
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

    await withAdminToken(async (token) => {
      await fetch('/api/admin/listings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, type: 'rejected', reason, auth_token: token }),
      }).catch(() => {});
    });

    toast.success('Anuncio rejeitado.');
    await fetchData();
  };

  const handleResolveDispute = async (disputeId: string, orderId: string, resolution: 'buyer' | 'seller') => {
    const disputeStatus = resolution === 'buyer' ? 'resolved_buyer_refund' : 'resolved_seller_release';
    const orderStatus = resolution === 'buyer' ? 'cancelled' : 'completed';
    const escrowStatus = resolution === 'buyer' ? 'cancelled' : 'released_to_seller';
    const paymentStatus = resolution === 'buyer' ? 'refunded' : 'paid';

    const { error: disputeError } = await supabase.from('disputes').update({ status: disputeStatus }).eq('id', disputeId);
    if (disputeError) {
      toast.error('Erro ao resolver disputa.');
      return;
    }

    await supabase
      .from('orders')
      .update({ status: orderStatus, escrow_status: escrowStatus, payment_status: paymentStatus })
      .eq('id', orderId);

    toast.success(resolution === 'buyer' ? 'Reembolso aprovado.' : 'Pagamento liberado ao vendedor.');
    await fetchData();
  };

  const handleClearRisk = async (userId: string) => {
    const { error } = await supabase
      .from('users')
      .update({ risk_flag: false, risk_reason: null })
      .eq('id', userId);

    if (error) {
      toast.error('Erro ao limpar flag.');
      return;
    }

    toast.success('Flag de risco limpa.');
    await fetchData();
  };

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="listings" className="space-y-4">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="listings" className="gap-1.5">
          <Ticket className="h-4 w-4" />
          Anuncios ({listings.length})
        </TabsTrigger>
        <TabsTrigger value="disputes" className="gap-1.5">
          <AlertTriangle className="h-4 w-4" />
          Disputas ({disputes.length})
        </TabsTrigger>
        <TabsTrigger value="risk" className="gap-1.5">
          <ShieldAlert className="h-4 w-4" />
          Risco ({riskUsers.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="listings" className="space-y-3">
        {listings.length === 0 ? (
          <Card className="p-8 text-center">
            <Ticket className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">Nenhum anuncio pendente</p>
          </Card>
        ) : (
          listings.map((listing) => (
            <ListingReviewCard key={listing.id} listing={listing} onApprove={handleApprove} onReject={handleReject} />
          ))
        )}
      </TabsContent>

      <TabsContent value="disputes" className="space-y-3">
        {disputes.length === 0 ? (
          <Card className="p-8 text-center">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">Nenhuma disputa aberta</p>
          </Card>
        ) : (
          disputes.map((dispute) => (
            <DisputeReviewCard key={dispute.id} dispute={dispute} onResolve={handleResolveDispute} />
          ))
        )}
      </TabsContent>

      <TabsContent value="risk" className="space-y-3">
        {riskUsers.length === 0 ? (
          <Card className="p-8 text-center">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">Nenhum usuario com flag de risco</p>
          </Card>
        ) : (
          riskUsers.map((user) => <RiskUserCard key={user.id} user={user} onClearRisk={handleClearRisk} />)
        )}
      </TabsContent>
    </Tabs>
  );
}
