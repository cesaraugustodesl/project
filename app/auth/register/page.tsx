'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function isValidCPF(cpf: string) {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let index = 0; index < 9; index += 1) sum += parseInt(digits[index], 10) * (10 - index);
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(digits[9], 10)) return false;

  sum = 0;
  for (let index = 0; index < 10; index += 1) sum += parseInt(digits[index], 10) * (11 - index);
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(digits[10], 10)) return false;

  return true;
}

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    cpf: '',
    phone: '',
    birthDate: '',
    email: '',
    password: '',
  });

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2');
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    }
    return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  };

  const handleChange = (field: string, value: string) => {
    if (field === 'cpf') value = formatCPF(value);
    if (field === 'phone') value = formatPhone(value);
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!isValidCPF(formData.cpf)) {
      toast.error('CPF invalido. Verifique os numeros digitados.');
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      toast.error('Telefone invalido.');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Erro ao criar usuario');

      if (!authData.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (signInError) throw signInError;
      }

      const { error: profileError } = await supabase.from('users').insert({
        id: authData.user.id,
        full_name: formData.fullName,
        cpf: formData.cpf.replace(/\D/g, ''),
        phone: phoneDigits,
        birth_date: formData.birthDate,
        role: 'buyer',
        kyc_status: 'basic_ok',
      });

      if (profileError) {
        await supabase.auth.signOut();
        throw profileError;
      }

      toast.success('Conta criada com sucesso.');
      window.location.href = '/profile';
    } catch (error: any) {
      if (error.message?.includes('already registered')) {
        toast.error('Este e-mail ja esta cadastrado.');
      } else if (error.message?.includes('duplicate key') || error.code === '23505') {
        toast.error('CPF ja cadastrado.');
      } else {
        toast.error(error.message || 'Erro ao criar conta. Tente novamente.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <Link href="/" className="text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <span className="text-lg font-bold">IngressoSeguro</span>
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center px-4 pb-24 pt-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="mb-1 text-2xl font-bold">Criar conta</h1>
            <p className="text-sm text-muted-foreground">Compre e venda ingressos com seguranca</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Seu nome completo"
                value={formData.fullName}
                onChange={(event) => handleChange('fullName', event.target.value)}
                required
                className="mt-1.5"
                autoComplete="name"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  type="text"
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(event) => handleChange('cpf', event.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="birthDate">Data de nascimento</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(event) => handleChange('birthDate', event.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="phone">Celular (WhatsApp)</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                placeholder="(11) 99999-9999"
                value={formData.phone}
                onChange={(event) => handleChange('phone', event.target.value)}
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(event) => handleChange('email', event.target.value)}
                required
                className="mt-1.5"
                autoComplete="email"
              />
            </div>

            <div>
              <Label htmlFor="password">Senha</Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimo 6 caracteres"
                  value={formData.password}
                  onChange={(event) => handleChange('password', event.target.value)}
                  required
                  className="pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={loading} className="h-12 w-full text-base font-semibold" size="lg">
                {loading ? 'Criando conta...' : 'Criar conta'}
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Ao criar uma conta, voce concorda com nossos{' '}
                <Link href="/termos" className="text-primary underline">
                  Termos de Uso
                </Link>{' '}
                e{' '}
                <Link href="/privacidade" className="text-primary underline">
                  Politica de Privacidade
                </Link>
                .
              </p>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Ja tem conta?{' '}
              <Link href="/auth/login" className="font-medium text-primary hover:underline">
                Entrar
              </Link>
            </p>
          </div>

          <Card className="mt-6 border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Seus dados sao protegidos e usados apenas para verificacao de identidade e seguranca das transacoes.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
