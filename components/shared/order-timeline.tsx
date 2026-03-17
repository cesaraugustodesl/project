'use client';

import { cn } from '@/lib/utils';
import { CheckCircle, Clock, Circle, AlertCircle } from 'lucide-react';

const steps = [
  { key: 'paid', label: 'Pagamento confirmado' },
  { key: 'awaiting_transfer', label: 'Aguardando transferência' },
  { key: 'transfer_marked', label: 'Transferência marcada' },
  { key: 'confirmed', label: 'Ingresso confirmado' },
  { key: 'completed', label: 'Concluído' },
];

function getStepIndex(status: string): number {
  switch (status) {
    case 'awaiting_transfer': return 1;
    case 'transfer_marked': return 2;
    case 'dispute_opened': return 2;
    case 'auto_confirmed': return 3;
    case 'completed': return 4;
    case 'cancelled': return -1;
    default: return 0;
  }
}

interface OrderTimelineProps {
  status: string;
  className?: string;
}

export function OrderTimeline({ status, className }: OrderTimelineProps) {
  const currentIndex = getStepIndex(status);
  const isCancelled = status === 'cancelled';
  const isDispute = status === 'dispute_opened';

  return (
    <div className={cn('space-y-0', className)}>
      {steps.map((step, i) => {
        const isCompleted = currentIndex > i;
        const isCurrent = currentIndex === i;

        let Icon = Circle;
        let iconColor = 'text-muted-foreground/40';
        let lineColor = 'bg-border';
        let textColor = 'text-muted-foreground/60';

        if (isCancelled) {
          Icon = AlertCircle;
          iconColor = 'text-destructive/40';
          textColor = 'text-muted-foreground/40';
        } else if (isCompleted) {
          Icon = CheckCircle;
          iconColor = 'text-green-500';
          lineColor = 'bg-green-500';
          textColor = 'text-foreground';
        } else if (isCurrent) {
          Icon = isDispute ? AlertCircle : Clock;
          iconColor = isDispute ? 'text-destructive' : 'text-primary';
          textColor = 'text-foreground font-medium';
        }

        return (
          <div key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <Icon className={cn('h-5 w-5 flex-shrink-0', iconColor)} />
              {i < steps.length - 1 && (
                <div className={cn('w-0.5 h-8 mt-1', isCompleted ? lineColor : 'bg-border')} />
              )}
            </div>
            <div className="pb-8 last:pb-0">
              <span className={cn('text-sm', textColor)}>
                {isCurrent && isDispute ? 'Em disputa' : step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
