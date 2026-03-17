'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface DisputeButtonProps {
  orderId: string;
}

export function DisputeButton({ orderId }: DisputeButtonProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const handleDispute = async () => {
    if (!user || !reason) return;

    setLoading(true);
    try {
      const { error: disputeError } = await supabase
        .from('disputes')
        .insert({
          order_id: orderId,
          opened_by: 'buyer',
          reason: reason,
          notes: notes || null,
        });

      if (disputeError) throw disputeError;

      const { error: orderError } = await supabase
        .from('orders')
        .update({
          status: 'dispute_opened',
          escrow_status: 'in_dispute',
        })
        .eq('id', orderId);

      if (orderError) throw orderError;

      toast.success('Disputa aberta. Nossa equipe vai analisar.');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao abrir disputa.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="w-full h-12 gap-2" size="lg" disabled={loading}>
          <AlertTriangle className="h-4 w-4" />
          {loading ? 'Abrindo...' : 'Abrir Contestação'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Abrir contestação</AlertDialogTitle>
          <AlertDialogDescription>
            Informe o motivo da contestação. Nossa equipe analisará o caso e tomará as medidas necessárias.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label>Motivo</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Selecione o motivo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NOT_RECEIVED">Não recebi o ingresso</SelectItem>
                <SelectItem value="WRONG_TICKET">Ingresso errado</SelectItem>
                <SelectItem value="OTHER">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Detalhes (opcional)</Label>
            <Textarea
              placeholder="Descreva o que aconteceu..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5"
              rows={3}
            />
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDispute} disabled={!reason}>
            Confirmar contestação
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
