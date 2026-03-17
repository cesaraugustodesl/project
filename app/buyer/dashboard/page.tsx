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
import { ShoppingBag, ChevronRight, Ticket, DollarSign, Calendar, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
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

export default function BuyerDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [buyOrders, setBuyOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchOrders();
    fetchBuyOrders();
  }, [user, authLoading]);

  const fetchOrders = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('orders')
      .select('*, listings(*)')
      .eq('buyer_id', user.id)
      .order('created_at', { ascending: false });

    setOrders(data || []);
    setLoading(false);
  };

  const fetchBuyOrders = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('buy_orders')
      .select(`
        *,
        matches:buy_order_matches(count)
      `)
      .eq('buyer_id', user.id)
      .in('status', ['open', 'matched'])
      .order('created_at', { ascending: false });

    setBuyOrders(data || []);
  };

  const handleDeleteBuyOrder = async (buyOrderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      // First, delete related buy_order_matches explicitly
      const { error: matchesError } = await supabase
        .from('buy_order_matches')
        .delete()
        .eq('buy_order_id', buyOrderId);

      if (matchesError) {
        console.error('Error deleting matches:', matchesError);
        toast.error(`Erro ao excluir matches: ${matchesError.message}`);
        return;
      }

      // Then delete the buy order
      const { error } = await supabase
        .from('buy_orders')
        .delete()
        .eq('id', buyOrderId)
        .eq('buyer_id', user?.id);

      if (error) {
        console.error('Error deleting buy order:', error);
        toast.error(`Erro ao excluir: ${error.message}`);
        return;
      }

      toast.success('Pedido de compra excluído');
      fetchBuyOrders();
    } catch (error: any) {
      console.error('Unexpected error:', error);
      toast.error(`Erro inesperado: ${error.message || 'Tente novamente'}`);
    }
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
            <h1 className="text-2xl font-bold">Minhas Compras</h1>
            <p className="text-sm text-muted-foreground">Acompanhe seus pedidos</p>
          </div>
          <Link href="/">
            <Button size="sm" variant="outline" className="gap-1.5">
              <Search className="h-4 w-4" />
              Buscar
            </Button>
          </Link>
        </div>

        {buyOrders.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Seus Pedidos de Compra
            </h2>
            <div className="space-y-3">
              {buyOrders.map((buyOrder) => {
                const matchCount = buyOrder.matches?.[0]?.count || 0;
                return (
                  <div key={buyOrder.id} className="relative group">
                    <Link href={`/buyer/buy-order/${buyOrder.id}/matches`}>
                      <Card className="p-4 hover:bg-accent/30 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">
                              {buyOrder.event_name}
                            </h3>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Ticket className="h-3 w-3" />
                                {buyOrder.quantity}x
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                até R$ {buyOrder.max_price_per_ticket.toFixed(2)}
                              </span>
                            </div>
                            {matchCount > 0 && (
                              <div className="mt-2">
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-success bg-success/10 px-2 py-1 rounded-full">
                                  {matchCount} {matchCount === 1 ? 'oferta' : 'ofertas'}
                                </span>
                              </div>
                            )}
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                        </div>
                      </Card>
                    </Link>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir pedido de compra?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={(e) => handleDeleteBuyOrder(buyOrder.id, e)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {orders.length === 0 && buyOrders.length === 0 ? (
          <Card className="p-8 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground mb-1">Nenhuma compra realizada</p>
            <p className="text-sm text-muted-foreground/60 mb-4">
              Encontre ingressos verificados na pagina inicial
            </p>
            <Link href="/">
              <Button size="sm" variant="outline">Ver ingressos</Button>
            </Link>
          </Card>
        ) : orders.length > 0 ? (
          <>
            <h2 className="text-lg font-semibold mb-3">Pedidos em Andamento</h2>
          <div className="space-y-3">
            {orders.map((order) => {
              const listing = order.listings;
              return (
                <Link key={order.id} href={`/buyer/orders/${order.id}`}>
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
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(order.created_at).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
