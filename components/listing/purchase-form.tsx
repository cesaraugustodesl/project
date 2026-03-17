'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Lock, Mail, AlertCircle } from 'lucide-react';

interface PurchaseFormProps {
  listing: any;
}

export function PurchaseForm({ listing }: PurchaseFormProps) {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [ingresseEmail, setIngresseEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const totalAmount = listing.price_per_ticket * quantity;
  const emailsMatch = ingresseEmail && confirmEmail && ingresseEmail === confirmEmail;

  const handlePurchase = async () => {
    if (!user || !profile) {
      toast.error('Voce precisa estar logado para comprar');
      router.push('/auth/login');
      return;
    }

    if (!emailsMatch) {
      toast.error('Os e-mails Ingresse nao conferem');
      return;
    }

    setLoading(true);

    try {
      // Create order first
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          listing_id: listing.id,
          seller_id: listing.seller_id,
          buyer_id: user.id,
          platform_id: listing.platform_id,
          quantity,
          total_amount: totalAmount,
          payment_status: 'pending',
          escrow_status: 'holding',
          status: 'awaiting_transfer',
          buyer_ingresse_email: ingresseEmail,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Get user's auth token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Sessão expirada, faça login novamente');
      }

      // Create Mercado Pago payment
      const paymentResponse = await fetch('/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: order.id,
          buyer_email: user.email,
          auth_token: session.access_token,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.error || 'Erro ao criar pagamento');
      }

      // Update listing quantity
      await supabase
        .from('listings')
        .update({ quantity_available: listing.quantity_available - quantity })
        .eq('id', listing.id);

      toast.success('Redirecionando para pagamento...');

      // In production, redirect to Mercado Pago checkout
      // For now, just redirect to order page
      router.push(`/buyer/orders/${order.id}`);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao processar compra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Lock className="h-4 w-4 text-primary" />
        Comprar com seguranca
      </div>

      <div>
        <Label htmlFor="quantity" className="text-xs">Quantidade</Label>
        <Input
          id="quantity"
          type="number"
          min={1}
          max={listing.quantity_available}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Math.min(listing.quantity_available, parseInt(e.target.value) || 1)))}
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="ingresseEmail" className="text-xs">E-mail da sua conta Ingresse</Label>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="ingresseEmail"
            type="email"
            placeholder="seu@email.com"
            value={ingresseEmail}
            onChange={(e) => setIngresseEmail(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="confirmEmail" className="text-xs">Confirme o e-mail Ingresse</Label>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirmEmail"
            type="email"
            placeholder="confirme seu@email.com"
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            className="pl-9"
          />
        </div>
        {confirmEmail && !emailsMatch && (
          <p className="flex items-center gap-1 text-[11px] text-destructive mt-1">
            <AlertCircle className="h-3 w-3" />
            E-mails nao conferem
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-border/60">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-muted-foreground">Total</span>
          <span className="text-xl font-bold text-primary">
            R$ {totalAmount.toFixed(2)}
          </span>
        </div>

        <Button
          onClick={handlePurchase}
          disabled={loading || quantity > listing.quantity_available || !emailsMatch}
          className="w-full h-12"
          size="lg"
        >
          {loading ? 'Processando...' : 'Pagar com Mercado Pago'}
        </Button>

        <p className="text-[10px] text-center text-muted-foreground mt-2">
          Pagamento protegido. Valor liberado apenas apos confirmacao.
        </p>
      </div>
    </Card>
  );
}
