import { Navbar } from '@/components/shared/navbar';
import { ListingCard } from '@/components/shared/listing-card';
import { OrderBook } from '@/components/shared/order-book';
import { Shield, Clock, Lock, ArrowRight, Ticket } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const revalidate = 0;
export const dynamic = 'force-dynamic';

async function getListings() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'verified_published')
    .gt('quantity_available', 0)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data || [];
}

export default async function Home() {
  const listings = await getListings();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="px-4 pt-10 pb-8 lg:pt-20 lg:pb-12">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/8 border border-primary/20 rounded-full text-xs font-medium text-primary mb-6">
            <Shield className="h-3.5 w-3.5" />
            Transferencia oficial via Ingresse
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.15] tracking-tight mb-4">
            Ingressos com{' '}
            <span className="text-primary">transferencia garantida</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed mb-10">
            Compre e venda com seguranca. Pagamento protegido, entrega em ate 1 hora direto na sua conta Ingresse.
          </p>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-md mx-auto">
            {[
              { icon: Shield, label: 'Transferencia oficial', color: 'text-primary bg-primary/8' },
              { icon: Clock, label: 'Entrega em ate 1h', color: 'text-success bg-success/8' },
              { icon: Lock, label: 'Pagamento protegido', color: 'text-warning bg-warning/8' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                  <item.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground text-center leading-tight">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold">Ingressos Disponiveis</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Verificados com transferencia oficial
              </p>
            </div>
          </div>

          {listings.length === 0 ? (
            <div className="text-center py-20 rounded-xl border border-dashed border-border">
              <Ticket className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">Nenhum ingresso disponivel</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Volte em breve para ver novos anuncios
              </p>
              <Link href="/seller/listings/create">
                <Button variant="outline" size="sm" className="mt-4 gap-1.5">
                  Vender ingresso
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 mb-2">
        <div className="h-px bg-border/60" />
      </div>

      <OrderBook />

      <section className="px-4 py-10 mt-4">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8">
            Como funciona
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2">
            {[
              { step: '01', title: 'Escolha', desc: 'Selecione um ingresso verificado' },
              { step: '02', title: 'Pague', desc: 'Pagamento protegido (escrow)' },
              { step: '03', title: 'Receba', desc: 'Transferencia oficial em ate 1h' },
              { step: '04', title: 'Confirme', desc: 'Verifique e aprove o recebimento' },
            ].map((item) => (
              <div key={item.step} className="flex sm:flex-col items-center sm:items-center gap-3 sm:gap-2 text-center p-3 rounded-xl">
                <span className="text-xs font-mono font-bold text-primary bg-primary/8 w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
                  {item.step}
                </span>
                <div className="sm:mt-1">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
