import Link from 'next/link';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const ticketTypeLabel =
    listing.ticket_type === 'INTEIRA'
      ? 'Inteira'
      : listing.ticket_type === 'MEIA'
        ? 'Meia'
        : 'Social';

  return (
    <Link href={`/listing/${listing.id}`}>
      <Card className="group cursor-pointer overflow-hidden transition-all duration-200 hover:border-primary/40 hover:shadow-md">
        <div className="p-3">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 flex-1 text-sm font-semibold leading-tight transition-colors group-hover:text-primary">
              {listing.event_title}
            </h3>
            <Badge
              variant="outline"
              className={`flex-shrink-0 px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${
                listing.access_type === 'PASSAPORTE'
                  ? 'border-primary/40 bg-primary/5 text-primary'
                  : 'border-border text-muted-foreground'
              }`}
            >
              {listing.access_type === 'PASSAPORTE' ? 'Pass' : 'Dia'}
            </Badge>
          </div>

          <div className="mb-2.5 flex items-center gap-2.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(listing.event_date_time).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'short',
              })}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {listing.city || 'Cidade a confirmar'}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-border/50 pt-2.5">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{ticketTypeLabel}</p>
              <p className="mt-0.5 text-lg font-bold text-primary">R$ {Number(listing.price_per_ticket).toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Ticket className="h-3 w-3" />
              <span className="font-medium">{listing.quantity_available}x</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
