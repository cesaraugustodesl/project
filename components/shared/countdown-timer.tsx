'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  deadline: string;
  label?: string;
  onExpired?: () => void;
  className?: string;
}

export function CountdownTimer({ deadline, label, onExpired, className }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);
  const [urgency, setUrgency] = useState<'normal' | 'warning' | 'danger'>('normal');

  useEffect(() => {
    const update = () => {
      const now = new Date().getTime();
      const target = new Date(deadline).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft('00:00:00');
        setExpired(true);
        setUrgency('danger');
        onExpired?.();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );

      if (diff < 10 * 60 * 1000) {
        setUrgency('danger');
      } else if (diff < 30 * 60 * 1000) {
        setUrgency('warning');
      } else {
        setUrgency('normal');
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [deadline, onExpired]);

  const colorClass = urgency === 'danger'
    ? 'text-destructive'
    : urgency === 'warning'
      ? 'text-warning'
      : 'text-primary';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Clock className={cn('h-4 w-4', colorClass)} />
      {label && <span className="text-sm text-muted-foreground">{label}</span>}
      <span className={cn('font-mono text-sm font-bold tabular-nums', colorClass)}>
        {expired ? 'Expirado' : timeLeft}
      </span>
    </div>
  );
}
