'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { StatusBadge } from '@/components/shared/status-badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Package, Ticket, Calendar, MapPin, ChevronRight, DollarSign, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

export default function SellerDashboard() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; listingId: string | null; hasActiveOrders: boolean }>({
    open: false,
    listingId: null,
    hasActiveOrders: false,
  });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchData();
  }, [user, authLoading]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    const [ordersRes, listingsRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, listings(*)')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('listings')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    setOrders(ordersRes.data || []);
    setListings(listingsRes.data || []);
    setLoading(false);
  };

  const handleDeleteClick = async (listingId: string) => {
    const { data: activeOrders, error } = await supabase
      .from('orders')
      .select('id')
      .eq('listing_id', listingId)
      .in('status', ['pending_payment', 'payment_confirmed', 'pending_transfer', 'transfer_confirmed', 'pending_review']);

    if (error) {
      toast.error('Erro ao verificar pedidos');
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
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', deleteDialog.listingId);

    if (error) {
      toast.error('Erro ao excluir anúncio');
    } else {
      toast.success('Anúncio excluído com sucesso');
      setListings(listings.filter(l => l.id !== deleteDialog.listingId));
    }

    setDeleting(false);
    setDeleteDialog({ open: false, listingId: null, hasActiveOrders: false });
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Minhas Vendas</h1>
            <p className="text-sm text-muted-foreground">Gerencie seus anuncios e pedidos</p>
          </div>
          <Link href="/seller/listings/create">
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Novo anuncio</span>
              <span className="sm:hidden">Novo</span>
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="orders" className="space-y-4">
          <TabsList className="w-full grid grid-cols-2">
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
                <Package className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">Nenhum pedido recebido ainda</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Seus pedidos aparecerão aqui quando alguem comprar
                </p>
              </Card>
            ) : (
              orders.map((order) => {
                const listing = order.listings;
                return (
                  <Link key={order.id} href={`/seller/orders/${order.id}`}>
                    <Card className="p-4 hover:bg-accent/30 transition-colors cursor-pointer mb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm truncate">
                            {listing?.event_title || 'Ingresso'}
                          </h3>
                          <div className="flex items-center gap-2 mt-2">
                            <StatusBadge status={order.status} type="order" />
                          </div>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Ticket className="h-3 w-3" />
                              {order.quantity}x
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              R$ {order.total_amount.toFixed(2)}
                            </span>
                            <span>
                              {new Date(order.created_at).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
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
                <Ticket className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground mb-3">Nenhum anuncio criado</p>
                <Link href="/seller/listings/create">
                  <Button size="sm" variant="outline">Criar primeiro anuncio</Button>
                </Link>
              </Card>
            ) : (
              listings.map((listing) => (
                <Card key={listing.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">{listing.event_title}</h3>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(listing.event_date_time).toLocaleDateString('pt-BR')}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {listing.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <StatusBadge status={listing.status} type="listing" />
                        <span className="text-xs text-muted-foreground">
                          {listing.quantity_available}/{listing.quantity_total} disponivel
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <p className="text-sm font-bold text-primary">
                        R$ {listing.price_per_ticket.toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteClick(listing.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !deleting && setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteDialog.hasActiveOrders ? 'Não é possível excluir' : 'Confirmar exclusão'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.hasActiveOrders ? (
                <>
                  Este anúncio não pode ser excluído porque possui negociações ativas em andamento.
                  Aguarde a conclusão de todos os pedidos antes de excluir.
                </>
              ) : (
                <>
                  Tem certeza que deseja excluir este anúncio? Esta ação não pode ser desfeita.
                </>
              )}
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
                  {deleting ? 'Excluindo...' : 'Excluir anúncio'}
                </AlertDialogAction>
              </>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
