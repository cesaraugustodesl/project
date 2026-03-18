'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search, SlidersHorizontal, Ticket, X } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { ListingCard } from '@/components/shared/listing-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getListingsVisibilityThresholdIso } from '@/lib/listing-dates';
import type { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];

interface Filters {
  search: string;
  city: string;
  accessType: string;
  ticketType: string;
  minPrice: string;
  maxPrice: string;
  sortBy: string;
  page: number;
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  city: '',
  accessType: 'all',
  ticketType: 'all',
  minPrice: '',
  maxPrice: '',
  sortBy: 'event_date',
  page: 0,
};

export default function ListingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get('search') || '';
  const cityQuery = searchParams?.get('city') || '';
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeFilterCount = useMemo(
    () =>
      [
        filters.city,
        filters.accessType !== 'all' ? filters.accessType : '',
        filters.ticketType !== 'all' ? filters.ticketType : '',
        filters.minPrice,
        filters.maxPrice,
      ].filter(Boolean).length,
    [filters]
  );

  const syncUrl = (nextFilters: Filters) => {
    const params = new URLSearchParams();
    if (nextFilters.search) params.set('search', nextFilters.search);
    if (nextFilters.city) params.set('city', nextFilters.city);
    const query = params.toString();
    router.replace(query ? `/listings?${query}` : '/listings');
  };

  const fetchListings = useCallback(async (nextFilters: Filters, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    const threshold = getListingsVisibilityThresholdIso();

    let query = supabase
      .from('listings')
      .select('*', { count: 'exact' })
      .eq('status', 'verified_published')
      .gt('quantity_available', 0)
      .gte('event_date_time', threshold);

    if (nextFilters.search) query = query.ilike('event_title', `%${nextFilters.search}%`);
    if (nextFilters.city) query = query.ilike('city', `%${nextFilters.city}%`);
    if (nextFilters.accessType !== 'all') query = query.eq('access_type', nextFilters.accessType);
    if (nextFilters.ticketType !== 'all') query = query.eq('ticket_type', nextFilters.ticketType);
    if (nextFilters.minPrice) query = query.gte('price_per_ticket', parseFloat(nextFilters.minPrice));
    if (nextFilters.maxPrice) query = query.lte('price_per_ticket', parseFloat(nextFilters.maxPrice));

    switch (nextFilters.sortBy) {
      case 'price_asc':
        query = query.order('price_per_ticket', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price_per_ticket', { ascending: false });
        break;
      default:
        query = query.order('event_date_time', { ascending: true });
        break;
    }

    const from = nextFilters.page * 12;
    const { data, count } = await query.range(from, from + 11);

    setTotal(count || 0);
    setListings((current) => (append ? [...current, ...((data || []) as Listing[])] : ((data || []) as Listing[])));
    setLoading(false);
    setLoadingMore(false);
  }, []);

  useEffect(() => {
    const initialFilters = {
      ...DEFAULT_FILTERS,
      search: searchQuery,
      city: cityQuery,
    };

    setFilters(initialFilters);
    void fetchListings(initialFilters);
  }, [cityQuery, fetchListings, searchQuery]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextFilters = { ...filters, page: 0 };
    setFilters(nextFilters);
    syncUrl(nextFilters);
    void fetchListings(nextFilters);
  };

  const applyFilters = () => {
    const nextFilters = { ...filters, page: 0 };
    setFilters(nextFilters);
    syncUrl(nextFilters);
    void fetchListings(nextFilters);
    setDrawerOpen(false);
  };

  const clearFilters = () => {
    const cleared = { ...DEFAULT_FILTERS, search: filters.search };
    setFilters(cleared);
    syncUrl(cleared);
    void fetchListings(cleared);
  };

  const loadMore = async () => {
    const nextFilters = { ...filters, page: filters.page + 1 };
    setFilters(nextFilters);
    await fetchListings(nextFilters, true);
  };

  const hasMore = listings.length < total;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-6 pb-24">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <h1 className="mb-4 text-2xl font-bold">Ingressos Disponiveis</h1>

        <div className="mb-4 flex gap-2">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <Input
              placeholder="Buscar por evento..."
              value={filters.search}
              onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              className="flex-1"
            />
            <Button type="submit" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </form>

          <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
            <DrawerTrigger asChild>
              <Button variant="outline" className="relative gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                Filtros
                {activeFilterCount > 0 ? (
                  <Badge className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center p-0 text-[10px]">
                    {activeFilterCount}
                  </Badge>
                ) : null}
              </Button>
            </DrawerTrigger>
            <DrawerContent className="px-4 pb-8">
              <DrawerHeader>
                <DrawerTitle>Filtros</DrawerTitle>
              </DrawerHeader>

              <div className="space-y-4">
                <div>
                  <Label className="text-xs">Cidade</Label>
                  <Input
                    placeholder="Ex: Sao Paulo"
                    value={filters.city}
                    onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Tipo de acesso</Label>
                  <Select
                    value={filters.accessType}
                    onValueChange={(value) => setFilters((current) => ({ ...current, accessType: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="PASSAPORTE">Passaporte</SelectItem>
                      <SelectItem value="DIA_UNICO">Dia unico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs">Tipo de ingresso</Label>
                  <Select
                    value={filters.ticketType}
                    onValueChange={(value) => setFilters((current) => ({ ...current, ticketType: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="INTEIRA">Inteira</SelectItem>
                      <SelectItem value="MEIA">Meia</SelectItem>
                      <SelectItem value="SOCIAL">Social</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Preco min (R$)</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={(event) => setFilters((current) => ({ ...current, minPrice: event.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Preco max (R$)</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={filters.maxPrice}
                      onChange={(event) => setFilters((current) => ({ ...current, maxPrice: event.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs">Ordenar por</Label>
                  <Select
                    value={filters.sortBy}
                    onValueChange={(value) => setFilters((current) => ({ ...current, sortBy: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="event_date">Data do evento</SelectItem>
                      <SelectItem value="price_asc">Menor preco</SelectItem>
                      <SelectItem value="price_desc">Maior preco</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                {activeFilterCount > 0 ? (
                  <Button variant="outline" onClick={clearFilters} className="gap-1.5">
                    <X className="h-4 w-4" />
                    Limpar
                  </Button>
                ) : null}
                <Button onClick={applyFilters} className="flex-1">
                  Aplicar filtros
                </Button>
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? 'Buscando...' : `${total} ingresso${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`}
          </p>
          {activeFilterCount > 0 ? (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-xs">
              <X className="h-3 w-3" />
              Limpar filtros ({activeFilterCount})
            </Button>
          ) : null}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-64 animate-pulse rounded-xl bg-muted/40" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center">
            <Ticket className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="font-medium text-muted-foreground">Nenhum ingresso encontrado</p>
            {activeFilterCount > 0 ? (
              <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
                Limpar filtros
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    </div>
  );
}
