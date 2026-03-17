import { notFound } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { PurchaseForm } from '@/components/listing/purchase-form';
import { supabase } from '@/lib/supabase/client';
import { MapPin, Calendar, Ticket, Shield, CheckCircle, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

export const revalidate = 0;

async function getListing(id: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const listing = await getListing(params.id);

  if (!listing) notFound();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="px-4 py-6 max-w-2xl mx-auto pb-24 space-y-5">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5">
              Ingresse
            </Badge>
            <Badge variant="outline" className="text-[10px] border-success/30 text-success bg-success/5">
              <CheckCircle className="h-2.5 w-2.5 mr-1" />
              Verificado
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-3">
            {listing.event_title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(listing.event_date_time).toLocaleString('pt-BR', {
                dateStyle: 'long',
                timeStyle: 'short',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {listing.city}
            </span>
          </div>
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-background rounded-lg border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Acesso</p>
              <p className="text-sm font-semibold">
                {listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia Unico'}
              </p>
            </div>
            <div className="p-3 bg-background rounded-lg border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Tipo</p>
              <p className="text-sm font-semibold">
                {listing.ticket_type === 'INTEIRA' ? 'Inteira' : 'Meia'}
              </p>
            </div>
            <div className="p-3 bg-background rounded-lg border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Disponivel</p>
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
                {listing.quantity_available} ingresso(s)
              </p>
            </div>
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Por ingresso</p>
              <p className="text-lg font-bold text-primary">
                R$ {listing.price_per_ticket.toFixed(2)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-success/5 border-success/20">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-4 w-4 text-success" />
            <h3 className="text-sm font-semibold text-success">Seguranca Garantida</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              'Prova de compra validada',
              'Prova de ingressos validada',
              'Transferencia oficial',
              'Pagamento protegido',
            ].map((item) => (
              <div key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Card>

        <PurchaseForm listing={listing} />

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Como funciona</h3>
          <div className="space-y-2.5">
            {[
              { n: '1', text: 'Voce paga com seguranca (escrow)' },
              { n: '2', text: 'Vendedor tem 1h para transferir via Ingresse' },
              { n: '3', text: 'Voce recebe e tem 2h para contestar' },
              { n: '4', text: 'Sem contestacao, pagamento liberado' },
            ].map((s) => (
              <div key={s.n} className="flex gap-3 items-center text-sm">
                <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-primary/8 text-primary flex items-center justify-center text-xs font-mono font-bold">
                  {s.n}
                </span>
                <span className="text-muted-foreground">{s.text}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
