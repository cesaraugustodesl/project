'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from '@/components/shared/navbar';
import { ListingCard } from '@/components/shared/listing-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Ticket, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];

export default function ListingsPage() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchQuery);

  useEffect(() => {
    fetchListings(searchQuery);
  }, [searchQuery]);

  const fetchListings = async (search: string) => {
    setLoading(true);
    let query = supabase
      .from('listings')
      .select('*')
      .eq('status', 'verified_published')
      .gt('quantity_available', 0)
      .order('created_at', { ascending: false });

    if (search) {
      query = query.ilike('event_title', `%${search}%`);
    }

    const { data } = await query;
    setListings(data || []);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings(searchTerm);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-6 pb-24">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">Ingressos Disponíveis</h1>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Buscar por evento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </form>
          {searchQuery && (
            <p className="text-sm text-muted-foreground mt-2">
              Buscando por: <span className="font-medium">{searchQuery}</span>
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 rounded-xl border border-dashed border-border">
            <Ticket className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">
              {searchQuery ? `Nenhum ingresso encontrado para "${searchQuery}"` : 'Nenhum ingresso disponível'}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {searchQuery ? 'Tente buscar por outro evento' : 'Volte em breve para ver novos anúncios'}
            </p>
            <Link href="/seller/listings/create">
              <Button variant="outline" size="sm" className="mt-4 gap-1.5">
                Vender ingresso
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
