import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { AlertTriangle, Calendar, CheckCircle, MapPin, Shield, Ticket } from 'lucide-react';
import { PurchaseForm } from '@/components/listing/purchase-form';
import { Navbar } from '@/components/shared/navbar';
import { ScoreBadge } from '@/components/shared/score-badge';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { SCORE_CONFIG } from '@/lib/score-config';

export const revalidate = 0;

async function getListing(id: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data } = await supabase
    .from('listings')
    .select('*, seller:users!seller_id(full_name, seller_score, seller_tier, created_at)')
    .eq('id', id)
    .maybeSingle();

  return data;
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const listing = await getListing(params.id);
  if (!listing) notFound();

  const ticketTypeLabel =
    listing.ticket_type === 'INTEIRA'
      ? 'Inteira'
      : listing.ticket_type === 'MEIA'
        ? 'Meia'
        : 'Social';
  const disputeHours =
    SCORE_CONFIG.DISPUTE_WINDOW_BY_SELLER_TIER[(listing.seller?.seller_tier || 'new') as keyof typeof SCORE_CONFIG.DISPUTE_WINDOW_BY_SELLER_TIER];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 pb-24">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Badge variant="outline" className="border-primary/30 bg-primary/5 text-[10px] text-primary">
              Ingresse
            </Badge>
            <Badge variant="outline" className="border-success/30 bg-success/5 text-[10px] text-success">
              <CheckCircle className="mr-1 h-2.5 w-2.5" />
              Verificado
            </Badge>
          </div>
          <h1 className="mb-3 text-2xl font-bold leading-tight sm:text-3xl">{listing.event_title}</h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(listing.event_date_time).toLocaleDateString('pt-BR', {
                dateStyle: 'long',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {listing.city || 'Cidade a confirmar'}
            </span>
          </div>
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border/60 bg-background p-3">
              <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Acesso</p>
              <p className="text-sm font-semibold">{listing.access_type === 'PASSAPORTE' ? 'Passaporte' : 'Dia unico'}</p>
            </div>
            <div className="rounded-lg border border-border/60 bg-background p-3">
              <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Tipo</p>
              <p className="text-sm font-semibold">{ticketTypeLabel}</p>
            </div>
            <div className="rounded-lg border border-border/60 bg-background p-3">
              <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Disponivel</p>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
                {listing.quantity_available} ingresso(s)
              </p>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
              <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Por ingresso</p>
              <p className="text-lg font-bold text-primary">R$ {Number(listing.price_per_ticket).toFixed(2)}</p>
            </div>
          </div>
        </Card>

        {listing.seller ? (
          <>
            <Card className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">Vendedor</p>
                  <p className="text-sm font-semibold">{listing.seller.full_name.split(' ')[0]}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Membro desde{' '}
                    {new Date(listing.seller.created_at).toLocaleDateString('pt-BR', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <ScoreBadge
                  tier={(listing.seller.seller_tier || 'new') as any}
                  score={listing.seller.seller_score || 50}
                  type="seller"
                  showScore
                />
              </div>
            </Card>

            {['new', 'bronze'].includes(listing.seller.seller_tier || 'new') ? (
              <Card className="border-warning/30 bg-warning/5 p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning" />
                  <div>
                    <p className="text-xs font-semibold text-warning">Vendedor com historico limitado</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Poucas transacoes concluidas. Seu pagamento continua protegido pelo escrow.
                    </p>
                  </div>
                </div>
              </Card>
            ) : null}
          </>
        ) : null}

        <Card className="border-success/20 bg-success/5 p-4">
          <div className="mb-3 flex items-center gap-2">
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
                <CheckCircle className="h-3 w-3 flex-shrink-0 text-success" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Card>

        <PurchaseForm listing={listing} />

        <Card className="p-4">
          <h3 className="mb-3 text-sm font-semibold">Como funciona</h3>
          <div className="space-y-2.5">
            {[
              { n: '1', text: 'Voce paga com seguranca em escrow' },
              { n: '2', text: 'O vendedor tem ate 1h para transferir via Ingresse' },
              { n: '3', text: `Voce recebe e tem ${disputeHours}h para contestar` },
              { n: '4', text: 'Sem contestacao, o pagamento e liberado ao vendedor' },
            ].map((step) => (
              <div key={step.n} className="flex items-center gap-3 text-sm">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-primary/8 font-mono text-xs font-bold text-primary">
                  {step.n}
                </span>
                <span className="text-muted-foreground">{step.text}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
