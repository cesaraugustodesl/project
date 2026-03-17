import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Database } from '@/lib/supabase/types';
import { MapPin, Calendar, Ticket } from 'lucide-react';

type Listing = Database['public']['Tables']['listings']['Row'];

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link href={`/listing/${listing.id}`}>
      <Card className="overflow-hidden hover:border-primary/40 transition-all duration-200 hover:shadow-md cursor-pointer group">
        <div className="p-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors flex-1">
              {listing.event_title}
            </h3>
            <Badge
              variant="outline"
              className={`flex-shrink-0 text-[9px] px-1.5 py-0.5 uppercase tracking-wider ${
                listing.access_type === 'PASSAPORTE'
                  ? 'border-primary/40 text-primary bg-primary/5'
                  : 'border-border text-muted-foreground'
              }`}
            >
              {listing.access_type === 'PASSAPORTE' ? 'Pass' : 'Dia'}
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground mb-2.5">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(listing.event_date_time).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'short',
              })}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {listing.city}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-border/50">
            <div>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">
                {listing.ticket_type === 'INTEIRA' ? 'Inteira' : 'Meia'}
              </p>
              <p className="text-lg font-bold text-primary mt-0.5">
                R$ {listing.price_per_ticket.toFixed(2)}
              </p>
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
