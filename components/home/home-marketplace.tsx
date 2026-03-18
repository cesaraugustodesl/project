'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Clock, Lock, Search, Shield, Ticket } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import { ListingCard } from '@/components/shared/listing-card';
import { OrderBook } from '@/components/shared/order-book';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getListingsVisibilityThresholdIso } from '@/lib/listing-dates';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];

const PAGE_SIZE = 12;

async function getListings(page = 0, pageSize = PAGE_SIZE) {
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const threshold = getListingsVisibilityThresholdIso();

  const { data, count, error } = await supabase
    .from('listings')
    .select('*', { count: 'exact' })
    .eq('status', 'verified_published')
    .gt('quantity_available', 0)
    .gte('event_date_time', threshold)
    .order('event_date_time', { ascending: true })
    .range(from, to);

  if (error) {
    console.error('Error fetching listings:', error);
    return { listings: [] as Listing[], total: 0 };
  }

  return {
    listings: (data || []) as Listing[],
    total: count || 0,
  };
}

export function HomeMarketplace() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;

    const refreshListings = async () => {
      setLoading(true);
      const result = await getListings(0);

      if (!active) return;
      setListings(result.listings);
      setTotal(result.total);
      setPage(0);
      setLoading(false);
    };

    const handleWindowFocus = () => {
      void refreshListings();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshListings();
      }
    };

    void refreshListings();
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!searchTerm.trim()) return;
    router.push(`/listings?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const nextPage = page + 1;
    const result = await getListings(nextPage);
    setListings((current) => [...current, ...result.listings]);
    setTotal(result.total);
    setPage(nextPage);
    setLoadingMore(false);
  };

  const hasMore = listings.length < total;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="px-4 pb-8 pt-10 lg:pb-12 lg:pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-medium text-primary">
            <Shield className="h-3.5 w-3.5" />
            Transferencia oficial via Ingresse
          </div>

          <h1 className="mb-4 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl">
            Ingressos com <span className="text-primary">transferencia garantida</span>
          </h1>

          <p className="mx-auto mb-10 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            Compre e venda com seguranca. Pagamento protegido, entrega em ate 1 hora direto na sua conta Ingresse.
          </p>

          <div className="mx-auto grid max-w-md grid-cols-3 gap-3 sm:gap-6">
            {[
              { icon: Shield, label: 'Transferencia oficial', color: 'text-primary bg-primary/8' },
              { icon: Clock, label: 'Entrega em ate 1h', color: 'text-success bg-success/8' },
              { icon: Lock, label: 'Pagamento protegido', color: 'text-warning bg-warning/8' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${item.color}`}>
                  <item.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <p className="text-center text-[11px] leading-tight text-muted-foreground sm:text-xs">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <form onSubmit={handleSearch} className="mx-auto mb-8 flex max-w-md gap-2 px-4">
        <Input
          placeholder="Buscar evento..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="flex-1"
        />
        <Button type="submit" className="gap-1.5">
          <Search className="h-4 w-4" />
          Buscar
        </Button>
      </form>

      <section className="px-4 pb-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold sm:text-xl">Ingressos Disponiveis</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">Verificados com transferencia oficial</p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="h-56 rounded-xl bg-muted/40 animate-pulse" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-20 text-center">
              <Ticket className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
              <p className="font-medium text-muted-foreground">Nenhum ingresso disponivel</p>
              <p className="mt-1 text-sm text-muted-foreground/70">Volte em breve para ver novos anuncios</p>
              <Link href="/seller/listings/create">
                <Button variant="outline" size="sm" className="mt-4 gap-1.5">
                  Vender ingresso
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {hasMore ? (
                <div className="mt-8 flex justify-center">
                  <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="gap-2">
                    {loadingMore ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : null}
                    {loadingMore ? 'Carregando...' : `Carregar mais (${total - listings.length} restantes)`}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <div className="mx-auto mb-2 max-w-5xl px-4">
        <div className="h-px bg-border/60" />
      </div>

      <OrderBook />

      <section className="mt-4 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <h3 className="mb-8 text-center text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Como funciona
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-2">
            {[
              { step: '01', title: 'Escolha', desc: 'Selecione um ingresso verificado' },
              { step: '02', title: 'Pague', desc: 'Pagamento protegido em escrow' },
              { step: '03', title: 'Receba', desc: 'Transferencia oficial em ate 1h' },
              { step: '04', title: 'Confirme', desc: 'Verifique e aprove o recebimento' },
            ].map((item) => (
              <div key={item.step} className="flex items-center gap-3 rounded-xl p-3 text-center sm:flex-col sm:items-center sm:gap-2">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/8 text-xs font-bold font-mono text-primary">
                  {item.step}
                </span>
                <div className="sm:mt-1">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
