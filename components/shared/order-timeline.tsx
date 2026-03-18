'use client';

import { AlertCircle, CheckCircle, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

const steps = [
  { key: 'payment', label: 'Pagamento confirmado' },
  { key: 'awaiting_transfer', label: 'Aguardando transferencia' },
  { key: 'transfer_marked', label: 'Transferencia marcada' },
  { key: 'confirmed', label: 'Ingresso confirmado' },
  { key: 'completed', label: 'Concluido' },
];

function getStepIndex(status: string): number {
  switch (status) {
    case 'pending_payment':
      return 0;
    case 'awaiting_transfer':
      return 1;
    case 'transfer_marked':
      return 2;
    case 'dispute_opened':
      return 2;
    case 'auto_confirmed':
      return 3;
    case 'completed':
      return 4;
    case 'cancelled':
      return -1;
    default:
      return 0;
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
      {steps.map((step, index) => {
        const isCompleted = currentIndex > index;
        const isCurrent = currentIndex === index;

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
          textColor = 'font-medium text-foreground';
        }

        return (
          <div key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <Icon className={cn('h-5 w-5 flex-shrink-0', iconColor)} />
              {index < steps.length - 1 ? (
                <div className={cn('mt-1 h-8 w-0.5', isCompleted ? lineColor : 'bg-border')} />
              ) : null}
            </div>
            <div className="pb-8 last:pb-0">
              <span className={cn('text-sm', textColor)}>
                {isCurrent && isDispute
                  ? 'Em disputa'
                  : isCurrent && status === 'pending_payment' && index === 0
                    ? 'Pagamento em processamento'
                    : step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
