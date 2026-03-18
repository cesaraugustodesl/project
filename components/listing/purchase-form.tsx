'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Info, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { PLATFORM_CONFIG, calculateOrderAmounts } from '@/lib/config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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

  const { subtotal, serviceFee, totalAmount, sellerAmount } = calculateOrderAmounts(
    Number(listing.price_per_ticket),
    quantity
  );
  const emailsMatch = ingresseEmail && confirmEmail && ingresseEmail === confirmEmail;

  const handlePurchase = async () => {
    if (!user || !profile) {
      toast.error('Voce precisa estar logado para comprar.');
      router.push('/auth/login');
      return;
    }

    if (!emailsMatch) {
      toast.error('Os e-mails Ingresse nao conferem.');
      return;
    }

    setLoading(true);

    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          listing_id: listing.id,
          seller_id: listing.seller_id,
          buyer_id: user.id,
          platform_id: listing.platform_id,
          quantity,
          price_per_ticket: Number(listing.price_per_ticket),
          subtotal_amount: subtotal,
          service_fee_amount: serviceFee,
          total_amount: totalAmount,
          seller_amount: sellerAmount,
          payment_status: 'pending',
          escrow_status: 'holding',
          status: 'pending_payment',
          buyer_ingresse_email: ingresseEmail,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error('Sessao expirada, faca login novamente.');
      }

      const paymentResponse = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

      await supabase
        .from('listings')
        .update({ quantity_available: listing.quantity_available - quantity })
        .eq('id', listing.id);

      toast.success('Redirecionando para pagamento...');

      const checkoutUrl =
        process.env.NODE_ENV === 'development'
          ? paymentData.sandbox_url || paymentData.checkout_url
          : paymentData.checkout_url || paymentData.sandbox_url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }

      router.push(`/buyer/orders/${order.id}`);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao processar compra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="space-y-4 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Lock className="h-4 w-4 text-primary" />
        Comprar com seguranca
      </div>

      <div>
        <Label htmlFor="quantity" className="text-xs">
          Quantidade
        </Label>
        <Input
          id="quantity"
          type="number"
          min={1}
          max={listing.quantity_available}
          value={quantity}
          onChange={(event) =>
            setQuantity(Math.max(1, Math.min(listing.quantity_available, parseInt(event.target.value, 10) || 1)))
          }
          className="mt-1"
        />
      </div>

      <div>
        <TooltipProvider>
          <Label htmlFor="ingresseEmail" className="flex items-center gap-1.5 text-xs">
            E-mail da conta Ingresse
            <Tooltip>
              <TooltipTrigger type="button">
                <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[220px] text-xs">
                Use o e-mail cadastrado na sua conta da Ingresse. O vendedor transfere o ingresso diretamente para ela.
              </TooltipContent>
            </Tooltip>
          </Label>
        </TooltipProvider>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="ingresseEmail"
            type="email"
            placeholder="seu@email.com"
            value={ingresseEmail}
            onChange={(event) => setIngresseEmail(event.target.value)}
            className="pl-9"
          />
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Nao tem conta?{' '}
          <a href="https://ingresse.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">
            Crie gratuitamente em ingresse.com
          </a>
        </p>
      </div>

      <div>
        <Label htmlFor="confirmEmail" className="text-xs">
          Confirme o e-mail Ingresse
        </Label>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="confirmEmail"
            type="email"
            placeholder="confirme seu@email.com"
            value={confirmEmail}
            onChange={(event) => setConfirmEmail(event.target.value)}
            className="pl-9"
          />
        </div>
        {confirmEmail && !emailsMatch ? (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-destructive">
            <AlertCircle className="h-3 w-3" />
            E-mails nao conferem
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5 border-t border-border/60 pt-3">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Preco por ingresso</span>
          <span>R$ {Number(listing.price_per_ticket).toFixed(2)}</span>
        </div>
        {quantity > 1 ? (
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subtotal ({quantity}x)</span>
            <span>R$ {subtotal.toFixed(2)}</span>
          </div>
        ) : null}
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{PLATFORM_CONFIG.SERVICE_FEE_LABEL}</span>
          <span>R$ {serviceFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between border-t border-border/40 pt-1 text-base font-bold">
          <span>Total</span>
          <span className="text-primary">R$ {totalAmount.toFixed(2)}</span>
        </div>
      </div>

      <Button
        onClick={handlePurchase}
        disabled={loading || quantity > listing.quantity_available || !emailsMatch}
        className="h-12 w-full"
        size="lg"
      >
        {loading ? 'Processando...' : 'Pagar com Mercado Pago'}
      </Button>

      <p className="text-center text-[10px] text-muted-foreground">
        Pagamento protegido. O valor so e liberado ao vendedor depois da confirmacao da transferencia.
      </p>
    </Card>
  );
}
