'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const orderStatusMap: Record<string, { label: string; className: string }> = {
  pending_payment: { label: 'Aguardando pagamento', className: 'bg-muted text-muted-foreground border-border' },
  awaiting_transfer: { label: 'Aguardando transferencia', className: 'bg-warning/15 text-warning border-warning/30' },
  transfer_marked: { label: 'Transferencia marcada', className: 'bg-primary/15 text-primary border-primary/30' },
  dispute_opened: { label: 'Em disputa', className: 'bg-destructive/15 text-destructive border-destructive/30' },
  auto_confirmed: { label: 'Confirmado', className: 'bg-green-500/15 text-green-500 border-green-500/30' },
  completed: { label: 'Concluido', className: 'bg-green-500/15 text-green-500 border-green-500/30' },
  cancelled: { label: 'Cancelado', className: 'bg-muted text-muted-foreground border-border' },
};

const listingStatusMap: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-muted text-muted-foreground border-border' },
  awaiting_proof_1: { label: 'Enviar prova 1', className: 'bg-warning/15 text-warning border-warning/30' },
  awaiting_proof_2: { label: 'Enviar prova 2', className: 'bg-warning/15 text-warning border-warning/30' },
  under_review: { label: 'Em analise', className: 'bg-primary/15 text-primary border-primary/30' },
  rejected: { label: 'Rejeitado', className: 'bg-destructive/15 text-destructive border-destructive/30' },
  verified_published: { label: 'Publicado', className: 'bg-green-500/15 text-green-500 border-green-500/30' },
  sold_out: { label: 'Esgotado', className: 'bg-muted text-muted-foreground border-border' },
  paused: { label: 'Pausado', className: 'bg-muted text-muted-foreground border-border' },
};

interface StatusBadgeProps {
  status: string;
  type: 'order' | 'listing';
  className?: string;
}

export function StatusBadge({ status, type, className }: StatusBadgeProps) {
  const map = type === 'order' ? orderStatusMap : listingStatusMap;
  const config = map[status] || { label: status, className: 'bg-muted text-muted-foreground border-border' };

  return (
    <Badge variant="outline" className={cn('font-medium', config.className, className)}>
      {config.label}
    </Badge>
  );
}
