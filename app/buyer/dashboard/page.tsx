'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  ChevronRight,
  DollarSign,
  Search,
  ShoppingBag,
  Ticket,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { StatusBadge } from '@/components/shared/status-badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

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
    void fetchData();
  }, [authLoading, router, user]);

  const fetchData = async () => {
    if (!user) return;

    const [ordersRes, buyOrdersRes] = await Promise.all([
      supabase.from('orders').select('*, listings(*)').eq('buyer_id', user.id).order('created_at', { ascending: false }),
      supabase
        .from('buy_orders')
        .select('*, matches:buy_order_matches(count)')
        .eq('buyer_id', user.id)
        .in('status', ['open', 'matched'])
        .order('created_at', { ascending: false }),
    ]);

    setOrders(ordersRes.data || []);
    setBuyOrders(buyOrdersRes.data || []);
    setLoading(false);
  };

  const buyerMetrics = useMemo(() => {
    const completed = orders.filter((order) => ['completed', 'auto_confirmed'].includes(order.status));
    const active = orders.filter((order) => !['completed', 'auto_confirmed', 'cancelled'].includes(order.status));

    return {
      total: orders.length,
      completed: completed.length,
      active: active.length,
      totalSpent: completed.reduce((sum, order) => sum + Number(order.total_amount || 0), 0),
    };
  }, [orders]);

  const handleDeleteBuyOrder = async (buyOrderId: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    try {
      const { error: matchesError } = await supabase
        .from('buy_order_matches')
        .delete()
        .eq('buy_order_id', buyOrderId);

      if (matchesError) {
        toast.error(`Erro ao excluir matches: ${matchesError.message}`);
        return;
      }

      const { error } = await supabase.from('buy_orders').delete().eq('id', buyOrderId).eq('buyer_id', user?.id);
      if (error) {
        toast.error(`Erro ao excluir: ${error.message}`);
        return;
      }

      toast.success('Pedido de compra excluido.');
      await fetchData();
    } catch (error: any) {
      toast.error(`Erro inesperado: ${error.message || 'Tente novamente'}`);
    }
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
      <div className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <div className="mb-6 flex items-center justify-between">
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

        <div className="mb-6 grid grid-cols-2 gap-3">
          <Card className="p-4">
            <p className="mb-1 text-xs text-muted-foreground">Total de compras</p>
            <p className="text-xl font-bold">{buyerMetrics.total}</p>
          </Card>
          <Card className="p-4">
            <p className="mb-1 text-xs text-muted-foreground">Concluidas</p>
            <p className="text-xl font-bold text-success">{buyerMetrics.completed}</p>
          </Card>
          <Card className="p-4">
            <p className="mb-1 text-xs text-muted-foreground">Em andamento</p>
            <p className="text-xl font-bold text-warning">{buyerMetrics.active}</p>
          </Card>
          <Card className="p-4">
            <p className="mb-1 text-xs text-muted-foreground">Total gasto</p>
            <p className="text-xl font-bold">R$ {buyerMetrics.totalSpent.toFixed(2)}</p>
          </Card>
        </div>

        {buyOrders.length > 0 ? (
          <div className="mb-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <ShoppingBag className="h-5 w-5" />
              Seus Pedidos de Compra
            </h2>
            <div className="space-y-3">
              {buyOrders.map((buyOrder) => {
                const matchCount = buyOrder.matches?.[0]?.count || 0;

                return (
                  <div key={buyOrder.id} className="group relative">
                    <Link href={`/buyer/buy-order/${buyOrder.id}/matches`}>
                      <Card className="cursor-pointer p-4 transition-colors hover:bg-accent/30">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-semibold">{buyOrder.event_name}</h3>
                            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Ticket className="h-3 w-3" />
                                {buyOrder.quantity}x
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                ate R$ {Number(buyOrder.max_price_per_ticket).toFixed(2)}
                              </span>
                            </div>
                            {matchCount > 0 ? (
                              <div className="mt-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-medium text-success">
                                  {matchCount} {matchCount === 1 ? 'oferta' : 'ofertas'}
                                </span>
                              </div>
                            ) : null}
                          </div>
                          <ChevronRight className="mt-1 h-5 w-5 flex-shrink-0 text-muted-foreground" />
                        </div>
                      </Card>
                    </Link>

                    <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir pedido de compra?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir este pedido? Esta acao nao pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={(event) => handleDeleteBuyOrder(buyOrder.id, event)}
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
        ) : null}

        {orders.length === 0 && buyOrders.length === 0 ? (
          <Card className="p-8 text-center">
            <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="mb-1 text-muted-foreground">Nenhuma compra realizada</p>
            <p className="mb-4 text-sm text-muted-foreground/60">Encontre ingressos verificados na pagina inicial.</p>
            <Link href="/">
              <Button size="sm" variant="outline">
                Ver ingressos
              </Button>
            </Link>
          </Card>
        ) : orders.length > 0 ? (
          <>
            <h2 className="mb-3 text-lg font-semibold">Pedidos em Andamento</h2>
            <div className="space-y-3">
              {orders.map((order) => {
                const listing = order.listings;

                return (
                  <Link key={order.id} href={`/buyer/orders/${order.id}`}>
                    <Card className="mb-3 cursor-pointer p-4 transition-colors hover:bg-accent/30">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold">{listing?.event_title || 'Ingresso'}</h3>
                          <div className="mt-2 flex items-center gap-2">
                            <StatusBadge status={order.status} type="order" />
                          </div>
                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Ticket className="h-3 w-3" />
                              {order.quantity}x
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              R$ {Number(order.total_amount).toFixed(2)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(order.created_at).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="mt-1 h-5 w-5 flex-shrink-0 text-muted-foreground" />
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
