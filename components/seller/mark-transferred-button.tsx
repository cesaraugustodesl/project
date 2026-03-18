'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { SCORE_CONFIG } from '@/lib/score-config';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface MarkTransferredButtonProps {
  orderId: string;
}

export function MarkTransferredButton({ orderId }: MarkTransferredButtonProps) {
  const router = useRouter();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleMarkTransferred = async () => {
    setLoading(true);

    try {
      const hours = SCORE_CONFIG.DISPUTE_WINDOW_BY_SELLER_TIER[profile?.seller_tier || 'new'];
      const buyerDeadline = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

      const { error } = await supabase
        .from('orders')
        .update({
          status: 'transfer_marked',
          buyer_dispute_deadline_at: buyerDeadline,
        })
        .eq('id', orderId);

      if (error) throw error;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        fetch('/api/notify/transfer-marked', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_id: orderId, auth_token: session.access_token }),
        }).catch(() => {});
      }

      toast.success(`Transferencia marcada. O comprador tem ${hours}h para verificar.`);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao marcar transferencia.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="h-12 w-full gap-2" size="lg" disabled={loading}>
          <Send className="h-4 w-4" />
          {loading ? 'Marcando...' : 'Marcar como Transferido'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar transferencia</AlertDialogTitle>
          <AlertDialogDescription>
            Confirme apenas depois de concluir a transferencia oficial do ingresso na Ingresse para o e-mail do comprador.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleMarkTransferred}>Confirmar transferencia</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
