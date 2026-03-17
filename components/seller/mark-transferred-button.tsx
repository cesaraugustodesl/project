'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { Send } from 'lucide-react';
import { toast } from 'sonner';

interface MarkTransferredButtonProps {
  orderId: string;
}

export function MarkTransferredButton({ orderId }: MarkTransferredButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleMarkTransferred = async () => {
    setLoading(true);
    try {
      const buyerDeadline = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

      const { error } = await supabase
        .from('orders')
        .update({
          status: 'transfer_marked',
          buyer_dispute_deadline_at: buyerDeadline,
        })
        .eq('id', orderId);

      if (error) throw error;

      toast.success('Transferência marcada! O comprador tem 2h para verificar.');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao marcar transferência.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="w-full h-12 gap-2" size="lg" disabled={loading}>
          <Send className="h-4 w-4" />
          {loading ? 'Marcando...' : 'Marcar como Transferido'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar transferência</AlertDialogTitle>
          <AlertDialogDescription>
            Você confirma que já realizou a transferência oficial do ingresso pela plataforma Ingresse para o e-mail do comprador?
            O comprador terá 2 horas para verificar e contestar, se necessário.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleMarkTransferred}>
            Confirmar transferência
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
