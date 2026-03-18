'use client';

import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Tier } from '@/lib/score-config';

const BADGE_CONFIG: Record<
  Tier,
  {
    label: string;
    className: string;
    description: string;
    icon: ReactNode;
  }
> = {
  new: {
    label: 'Novo',
    className: 'bg-muted/60 text-muted-foreground border-muted',
    description: 'Usuario novo, ainda com pouco historico.',
    icon: <Shield className="h-3.5 w-3.5 text-muted-foreground" />,
  },
  bronze: {
    label: 'Bronze',
    className: 'bg-orange-950/30 text-orange-300 border-orange-800/50',
    description: 'Historico inicial. Prefira transacoes de menor valor.',
    icon: <Shield className="h-3.5 w-3.5 text-orange-400" />,
  },
  silver: {
    label: 'Prata',
    className: 'bg-slate-800/60 text-slate-300 border-slate-600/50',
    description: 'Bom historico e risco controlado.',
    icon: <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />,
  },
  gold: {
    label: 'Ouro',
    className: 'bg-yellow-950/30 text-yellow-300 border-yellow-700/50',
    description: 'Alta confiabilidade no marketplace.',
    icon: <ShieldCheck className="h-3.5 w-3.5 text-yellow-400" />,
  },
  platinum: {
    label: 'Platina',
    className: 'bg-cyan-950/30 text-cyan-300 border-cyan-700/50',
    description: 'Reputacao excelente e historico consistente.',
    icon: <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />,
  },
};

interface ScoreBadgeProps {
  tier: Tier;
  score: number;
  type: 'seller' | 'buyer';
  showScore?: boolean;
}

export function ScoreBadge({ tier, score, type, showScore = false }: ScoreBadgeProps) {
  const config = BADGE_CONFIG[tier] || BADGE_CONFIG.new;
  const typeLabel = type === 'seller' ? 'Vendedor' : 'Comprador';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="outline" className={`gap-1 text-[10px] font-semibold ${config.className}`}>
            {config.icon}
            <span>{config.label}</span>
            {showScore ? <span className="font-mono opacity-75">{score}</span> : null}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-[220px] text-xs">
          <p className="font-semibold">
            {typeLabel} {config.label} ({score}/100)
          </p>
          <p className="text-muted-foreground mt-1">{config.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ScoreIcon({ tier, score }: { tier: Tier; score: number }) {
  const config = BADGE_CONFIG[tier] || BADGE_CONFIG.new;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">{config.icon}</span>
        </TooltipTrigger>
        <TooltipContent className="text-xs">Score {score}/100</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function RiskFlag({ reason }: { reason: string | null }) {
  if (!reason) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <ShieldAlert className="h-4 w-4 text-destructive" />
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-[220px] text-xs">{reason}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
