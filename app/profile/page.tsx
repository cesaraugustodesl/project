'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { Navbar } from '@/components/shared/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone, Calendar, ShieldCheck, ShieldAlert, LogOut, ChevronRight, ShoppingBag, Package, Plus, Wallet, CreditCard as Edit2, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();
  const [editingPix, setEditingPix] = useState(false);
  const [pixKey, setPixKey] = useState(profile?.pix_key || '');
  const [savingPix, setSavingPix] = useState(false);

  const handleSignOut = async () => {
    toast.success('Você saiu da sua conta.');
    await signOut();
  };

  const handleSavePix = async () => {
    if (!user) return;

    setSavingPix(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ pix_key: pixKey })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Chave PIX atualizada!');
      setEditingPix(false);
      router.refresh();
    } catch (error: any) {
      toast.error('Erro ao salvar chave PIX');
      console.error(error);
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
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold mb-2">Area do usuario</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Entre na sua conta para acessar seu perfil
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/auth/login">
              <Button className="w-full h-12" size="lg">Entrar</Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" className="w-full h-12" size="lg">Criar conta</Button>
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
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold mb-2">Perfil incompleto</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Seu perfil ainda nao foi configurado. Por favor, crie uma nova conta para continuar.
          </p>
          <div className="flex flex-col gap-3">
            <Button className="w-full h-12" size="lg" onClick={handleSignOut}>
              Sair e criar nova conta
            </Button>
          </div>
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
    if (digits.length === 11) {
      return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const kycLabel = profile.kyc_status === 'basic_ok' ? 'Verificado' : profile.kyc_status === 'blocked' ? 'Bloqueado' : 'Pendente';
  const kycColor = profile.kyc_status === 'basic_ok' ? 'text-success' : profile.kyc_status === 'blocked' ? 'text-destructive' : 'text-warning';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-primary">
                {profile.full_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-lg truncate">{profile.full_name}</h2>
              <p className="text-sm text-muted-foreground truncate">{user.email}</p>
              <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${kycColor}`}>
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

        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Dados pessoais
            </h3>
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
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Dados de pagamento
            </h3>
            {!editingPix && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => setEditingPix(true)}
              >
                <Edit2 className="h-3 w-3 mr-1" />
                Editar
              </Button>
            )}
          </div>
          <div className="px-5 py-4">
            {editingPix ? (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="pix_key" className="text-xs">Chave PIX</Label>
                  <Input
                    id="pix_key"
                    type="text"
                    placeholder="CPF, e-mail, telefone ou chave aleatória"
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                    className="mt-1"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Necessário para receber pagamentos como vendedor
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSavePix}
                    disabled={savingPix}
                    className="flex-1"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    {savingPix ? 'Salvando...' : 'Salvar'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelPix}
                    disabled={savingPix}
                  >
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
                  {profile.pix_key || (
                    <span className="text-muted-foreground italic">Não cadastrada</span>
                  )}
                </span>
              </div>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Atividade
            </h3>
          </div>
          <div className="divide-y divide-border">
            <Link href="/buyer/dashboard">
              <div className="flex items-center justify-between px-5 py-4 hover:bg-accent/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Minhas compras</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/seller/dashboard">
              <div className="flex items-center justify-between px-5 py-4 hover:bg-accent/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Minhas vendas</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/seller/listings/create">
              <div className="flex items-center justify-between px-5 py-4 hover:bg-accent/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <Plus className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Vender ingresso</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-5 py-4 text-destructive hover:bg-destructive/5 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Sair da conta</span>
          </button>
        </Card>
      </div>
    </div>
  );
}
