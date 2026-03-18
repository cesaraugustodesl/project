'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Calendar,
  Check,
  CreditCard as Edit2,
  LogOut,
  Package,
  Phone,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  User,
  Wallet,
  X,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/context';
import { supabase } from '@/lib/supabase/client';
import { ApprovalPanel } from '@/components/admin/approval-panel';
import { Navbar } from '@/components/shared/navbar';
import { ScoreBadge } from '@/components/shared/score-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function CircleScore({
  value,
  colorClass,
}: {
  value: number;
  colorClass: string;
}) {
  const circumference = 175.9;
  const dashArray = `${(value / 100) * circumference} ${circumference}`;

  return (
    <div className="relative mx-auto mb-2 h-16 w-16">
      <svg className="-rotate-90 h-16 w-16" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="currentColor"
          className={colorClass}
          strokeWidth="6"
          strokeDasharray={dashArray}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const [editingPix, setEditingPix] = useState(false);
  const [pixKey, setPixKey] = useState(profile?.pix_key || '');
  const [savingPix, setSavingPix] = useState(false);

  const handleSignOut = async () => {
    toast.success('Voce saiu da sua conta.');
    await signOut();
  };

  const handleSavePix = async () => {
    if (!user) return;

    setSavingPix(true);
    try {
      const { error } = await supabase.from('users').update({ pix_key: pixKey }).eq('id', user.id);
      if (error) throw error;

      await refreshProfile();
      toast.success('Chave PIX atualizada.');
      setEditingPix(false);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar chave PIX.');
    } finally {
      setSavingPix(false);
    }
  };

  const handleCancelPix = () => {
    setPixKey(profile?.pix_key || '');
    setEditingPix(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <User className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mb-2 text-xl font-bold">Area do usuario</h1>
          <p className="mb-6 text-sm text-muted-foreground">Entre na sua conta para acessar seu perfil.</p>
          <div className="flex flex-col gap-3">
            <Link href="/auth/login">
              <Button className="h-12 w-full" size="lg">
                Entrar
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" className="h-12 w-full" size="lg">
                Criar conta
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <User className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mb-2 text-xl font-bold">Perfil incompleto</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Seu perfil ainda nao foi configurado. Crie uma nova conta para continuar.
          </p>
          <Button className="h-12 w-full" size="lg" onClick={handleSignOut}>
            Sair e criar nova conta
          </Button>
        </div>
      </div>
    );
  }

  const formatCPF = (cpf: string) => {
    const digits = cpf.replace(/\D/g, '');
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const kycLabel =
    profile.kyc_status === 'basic_ok' ? 'Verificado' : profile.kyc_status === 'blocked' ? 'Bloqueado' : 'Pendente';
  const kycColor =
    profile.kyc_status === 'basic_ok'
      ? 'text-success'
      : profile.kyc_status === 'blocked'
        ? 'text-destructive'
        : 'text-warning';
  const canSeeApprovalTab = profile.role === 'admin';

  const accountSections = (
    <>
      <Card className="overflow-hidden">
        <div className="border-b border-border px-5 py-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dados pessoais</h3>
        </div>
        <div className="divide-y divide-border">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">CPF</span>
            </div>
            <span className="text-sm font-medium">{formatCPF(profile.cpf)}</span>
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Telefone</span>
            </div>
            <span className="text-sm font-medium">{formatPhone(profile.phone)}</span>
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Nascimento</span>
            </div>
            <span className="text-sm font-medium">{formatDate(profile.birth_date)}</span>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-border px-5 py-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sua reputacao</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 p-5">
          <div className="rounded-xl border border-border/60 bg-background p-4 text-center">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Como vendedor</p>
            <CircleScore value={profile.seller_score ?? 50} colorClass="text-primary" />
            <ScoreBadge tier={(profile.seller_tier || 'new') as any} score={profile.seller_score || 50} type="seller" />
          </div>
          <div className="rounded-xl border border-border/60 bg-background p-4 text-center">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Como comprador</p>
            <CircleScore value={profile.buyer_score ?? 50} colorClass="text-success" />
            <ScoreBadge tier={(profile.buyer_tier || 'new') as any} score={profile.buyer_score || 50} type="buyer" />
          </div>
        </div>
        <div className="px-5 pb-4">
          <p className="text-center text-[11px] text-muted-foreground">
            Score atualizado periodicamente. Transfira no prazo, confirme rapidamente e evite disputas para melhorar sua reputacao.
          </p>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dados de pagamento</h3>
          {!editingPix ? (
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditingPix(true)}>
              <Edit2 className="mr-1 h-3 w-3" />
              Editar
            </Button>
          ) : null}
        </div>
        <div className="px-5 py-4">
          {editingPix ? (
            <div className="space-y-3">
              <div>
                <Label htmlFor="pix_key" className="text-xs">
                  Chave PIX
                </Label>
                <Input
                  id="pix_key"
                  type="text"
                  placeholder="CPF, e-mail, telefone ou chave aleatoria"
                  value={pixKey}
                  onChange={(event) => setPixKey(event.target.value)}
                  className="mt-1"
                />
                <p className="mt-1 text-[10px] text-muted-foreground">Necessaria para receber pagamentos como vendedor.</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSavePix} disabled={savingPix} className="flex-1">
                  <Check className="mr-1 h-3 w-3" />
                  {savingPix ? 'Salvando...' : 'Salvar'}
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancelPix} disabled={savingPix}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wallet className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Chave PIX</span>
              </div>
              <span className="text-sm font-medium">
                {profile.pix_key || <span className="italic text-muted-foreground">Nao cadastrada</span>}
              </span>
            </div>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-border px-5 py-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Atividade</h3>
        </div>
        <div className="divide-y divide-border">
          <Link href="/buyer/dashboard">
            <div className="flex cursor-pointer items-center justify-between px-5 py-4 transition-colors hover:bg-accent/30">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Minhas compras</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
          <Link href="/seller/dashboard">
            <div className="flex cursor-pointer items-center justify-between px-5 py-4 transition-colors hover:bg-accent/30">
              <div className="flex items-center gap-3">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Minhas vendas</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
          <Link href="/seller/listings/create">
            <div className="flex cursor-pointer items-center justify-between px-5 py-4 transition-colors hover:bg-accent/30">
              <div className="flex items-center gap-3">
                <Plus className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Vender ingresso</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
          <Link href="/profile/notifications">
            <div className="flex cursor-pointer items-center justify-between px-5 py-4 transition-colors hover:bg-accent/30">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Notificacoes WhatsApp</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-5 py-4 text-destructive transition-colors hover:bg-destructive/5"
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Sair da conta</span>
        </button>
      </Card>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className={`${canSeeApprovalTab ? 'max-w-2xl' : 'max-w-md'} mx-auto space-y-4 px-4 py-6 pb-24`}>
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <span className="text-xl font-bold text-primary">{profile.full_name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-bold">{profile.full_name}</h2>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              <div className={`mt-1 flex items-center gap-1 text-xs font-medium ${kycColor}`}>
                {profile.kyc_status === 'basic_ok' ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                <span>{kycLabel}</span>
              </div>
            </div>
            <Badge variant="outline" className="flex-shrink-0 capitalize">
              {profile.role === 'buyer' ? 'Comprador' : profile.role === 'seller' ? 'Vendedor' : 'Admin'}
            </Badge>
          </div>
        </Card>

        {canSeeApprovalTab ? (
          <Tabs defaultValue="account" className="space-y-4">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="account">Conta</TabsTrigger>
              <TabsTrigger value="approvals" className="gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Aprovacoes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="space-y-4">
              {accountSections}
            </TabsContent>

            <TabsContent value="approvals" className="space-y-4">
              <Card className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Fila de aprovacao</h3>
                    <p className="text-sm text-muted-foreground">
                      Veja anuncios pendentes, disputas abertas e usuarios em risco sem sair do perfil.
                    </p>
                  </div>
                </div>
              </Card>
              <ApprovalPanel />
            </TabsContent>
          </Tabs>
        ) : (
          accountSections
        )}
      </div>
    </div>
  );
}
