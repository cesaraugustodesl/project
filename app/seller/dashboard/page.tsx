'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, DollarSign, Lock, MapPin, Package, Plus, Ticket, Trash2, Calendar, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { ScoreBadge } from '@/components/shared/score-badge';
import { Navbar } from '@/components/shared/navbar';
import { StatusBadge } from '@/components/shared/status-badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function getUrgency(order: any) {
  if (!order.seller_transfer_deadline_at) return 'normal';
  const hoursLeft = (new Date(order.seller_transfer_deadline_at).getTime() - Date.now()) / 3600000;
  if (hoursLeft <= 0) return 'expired';
  if (hoursLeft <= 1) return 'critical';
  if (hoursLeft <= 3) return 'warning';
  return 'normal';
}

export default function SellerDashboard() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    listingId: string | null;
    hasActiveOrders: boolean;
  }>({
    open: false,
    listingId: null,
    hasActiveOrders: false,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    void fetchData();
  }, [authLoading, router, user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    const [ordersRes, listingsRes] = await Promise.all([
      supabase.from('orders').select('*, listings(*)').eq('seller_id', user.id).order('created_at', { ascending: false }),
      supabase.from('listings').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }),
    ]);

    setOrders(ordersRes.data || []);
    setListings(listingsRes.data || []);
    setLoading(false);
  };

  const metrics = useMemo(() => {
    const completed = orders.filter((order) => ['completed', 'auto_confirmed'].includes(order.status));
    const inEscrow = orders.filter((order) => order.escrow_status === 'holding');
    const pendingTransfer = orders.filter((order) => order.status === 'awaiting_transfer');
    const activeListings = listings.filter((listing) => listing.status === 'verified_published');

    return {
      totalEarned: completed.reduce((sum, order) => sum + Number(order.seller_amount || order.total_amount || 0), 0),
      inEscrow: inEscrow.reduce((sum, order) => sum + Number(order.seller_amount || order.total_amount || 0), 0),
      pendingTransfers: pendingTransfer.length,
      activeListings: activeListings.length,
    };
  }, [listings, orders]);

  const handleDeleteClick = async (listingId: string) => {
    const { data: activeOrders, error } = await supabase
      .from('orders')
      .select('id')
      .eq('listing_id', listingId)
      .in('status', ['pending_payment', 'awaiting_transfer', 'transfer_marked', 'dispute_opened']);

    if (error) {
      toast.error('Erro ao verificar pedidos ativos.');
      return;
    }

    setDeleteDialog({
      open: true,
      listingId,
      hasActiveOrders: (activeOrders?.length || 0) > 0,
    });
  };

  const confirmDelete = async () => {
    if (!deleteDialog.listingId || deleteDialog.hasActiveOrders) return;

    setDeleting(true);
    const { error } = await supabase.from('listings').delete().eq('id', deleteDialog.listingId);

    if (error) {
      toast.error('Erro ao excluir anuncio.');
      setDeleting(false);
      return;
    }

    toast.success('Anuncio excluido com sucesso.');
    setListings((current) => current.filter((listing) => listing.id !== deleteDialog.listingId));
    setDeleteDialog({ open: false, listingId: null, hasActiveOrders: false });
    setDeleting(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Minhas Vendas</h1>
            <p className="text-sm text-muted-foreground">Gerencie seus anuncios e pedidos</p>
          </div>
          <Link href="/seller/listings/create">
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Novo anuncio
            </Button>
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Card className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-success" />
              <span className="text-xs text-muted-foreground">Total ganho</span>
            </div>
            <p className="text-xl font-bold text-success">R$ {metrics.totalEarned.toFixed(2)}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">vendas concluidas</p>
          </Card>

          <Card className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Em escrow</span>
            </div>
            <p className="text-xl font-bold text-primary">R$ {metrics.inEscrow.toFixed(2)}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">aguardando liberacao</p>
          </Card>

          <Card className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <Clock className="h-4 w-4 text-warning" />
              <span className="text-xs text-muted-foreground">Ag. transferencia</span>
            </div>
            <p className="text-xl font-bold text-warning">{metrics.pendingTransfers}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {metrics.pendingTransfers === 1 ? 'pedido urgente' : 'pedidos urgentes'}
            </p>
          </Card>

          <Card className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <Ticket className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Anuncios ativos</span>
            </div>
            <p className="text-xl font-bold">{metrics.activeListings}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">publicados agora</p>
          </Card>

          <Card className="p-4 text-center">
            <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Seu score</p>
            <p className="text-2xl font-bold text-primary">{profile?.seller_score ?? 50}</p>
            <div className="mt-1.5 flex justify-center">
              <ScoreBadge
                tier={(profile?.seller_tier || 'new') as any}
                score={profile?.seller_score || 50}
                type="seller"
              />
            </div>
          </Card>
        </div>

        <Tabs defaultValue="orders" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="orders" className="gap-1.5">
              <Package className="h-4 w-4" />
              Pedidos ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="listings" className="gap-1.5">
              <Ticket className="h-4 w-4" />
              Anuncios ({listings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-3">
            {orders.length === 0 ? (
              <Card className="p-8 text-center">
                <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="text-muted-foreground">Nenhum pedido recebido ainda</p>
                <p className="mt-1 text-xs text-muted-foreground/60">Seus pedidos aparecerao aqui quando alguem comprar.</p>
              </Card>
            ) : (
              orders.map((order) => {
                const listing = order.listings;
                const urgency = getUrgency(order);
                const urgencyClass =
                  urgency === 'critical'
                    ? 'border-destructive/60 bg-destructive/5'
                    : urgency === 'warning'
                      ? 'border-warning/60 bg-warning/5'
                      : urgency === 'expired'
                        ? 'border-2 border-destructive'
                        : '';

                return (
                  <Link key={order.id} href={`/seller/orders/${order.id}`}>
                    <Card className={`mb-3 cursor-pointer p-4 transition-colors hover:bg-accent/30 ${urgencyClass}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold">{listing?.event_title || 'Ingresso'}</h3>
                          <div className="mt-2 flex items-center gap-2">
                            <StatusBadge status={order.status} type="order" />
                          </div>

                          {urgency === 'critical' ? (
                            <span className="mt-1 block text-[10px] font-medium text-destructive">
                              {Math.max(
                                0,
                                Math.round((new Date(order.seller_transfer_deadline_at).getTime() - Date.now()) / 60000)
                              )}{' '}
                              min restantes
                            </span>
                          ) : null}

                          {urgency === 'warning' ? (
                            <span className="mt-1 block text-[10px] font-medium text-warning">
                              {Math.max(
                                0,
                                Math.round(
                                  ((new Date(order.seller_transfer_deadline_at).getTime() - Date.now()) / 3600000) * 10
                                ) / 10
                              )}
                              h restantes
                            </span>
                          ) : null}

                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Ticket className="h-3 w-3" />
                              {order.quantity}x
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              R$ {Number(order.seller_amount || order.total_amount).toFixed(2)}
                            </span>
                            <span>{new Date(order.created_at).toLocaleDateString('pt-BR')}</span>
                          </div>
                        </div>
                        <ChevronRight className="mt-1 h-5 w-5 flex-shrink-0 text-muted-foreground" />
                      </div>
                    </Card>
                  </Link>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="listings" className="space-y-3">
            {listings.length === 0 ? (
              <Card className="p-8 text-center">
                <Ticket className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="mb-3 text-muted-foreground">Nenhum anuncio criado</p>
                <Link href="/seller/listings/create">
                  <Button size="sm" variant="outline">
                    Criar primeiro anuncio
                  </Button>
                </Link>
              </Card>
            ) : (
              listings.map((listing) => (
                <Card key={listing.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{listing.event_title}</h3>
                      <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(listing.event_date_time).toLocaleDateString('pt-BR')}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {listing.city || 'Cidade a confirmar'}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <StatusBadge status={listing.status} type="listing" />
                        <span className="text-xs text-muted-foreground">
                          {listing.quantity_available}/{listing.quantity_total} disponivel
                        </span>
                      </div>

                      {listing.status === 'rejected' && listing.rejection_reason ? (
                        <div className="mt-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2">
                          <p className="text-xs font-medium text-destructive">Motivo da rejeicao:</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{listing.rejection_reason}</p>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <p className="text-sm font-bold text-primary">R$ {Number(listing.price_per_ticket).toFixed(2)}</p>

                      {listing.status === 'rejected' ? (
                        <div className="flex gap-2">
                          <Link href={`/seller/listings/${listing.id}/edit`}>
                            <Button size="sm" className="h-8 text-xs">
                              Corrigir e reenviar
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleDeleteClick(listing.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => handleDeleteClick(listing.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => !deleting && setDeleteDialog((current) => ({ ...current, open }))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteDialog.hasActiveOrders ? 'Nao e possivel excluir' : 'Confirmar exclusao'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.hasActiveOrders
                ? 'Este anuncio possui negociacoes ativas em andamento. Aguarde a conclusao de todos os pedidos antes de excluir.'
                : 'Tem certeza que deseja excluir este anuncio? Esta acao nao pode ser desfeita.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {deleteDialog.hasActiveOrders ? (
              <AlertDialogAction onClick={() => setDeleteDialog({ open: false, listingId: null, hasActiveOrders: false })}>
                Entendi
              </AlertDialogAction>
            ) : (
              <>
                <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? 'Excluindo...' : 'Excluir anuncio'}
                </AlertDialogAction>
              </>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
