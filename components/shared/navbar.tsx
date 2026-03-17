'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { Button } from '@/components/ui/button';
import { Shield, Plus, ShieldCheck } from 'lucide-react';

export function Navbar() {
  const { user, profile } = useAuth();

  return (
    <nav className="border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Shield className="h-4.5 w-4.5 text-primary" />
          </div>
          <span className="text-lg font-bold tracking-tight hidden sm:inline">IngressoSeguro</span>
          <span className="text-lg font-bold tracking-tight sm:hidden">IS</span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {profile?.role === 'admin' && (
                <Link href="/admin" className="hidden sm:block">
                  <Button size="sm" variant="ghost" className="gap-1.5 text-muted-foreground hover:text-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Button>
                </Link>
              )}
              <Link href="/seller/listings/create" className="hidden sm:block">
                <Button size="sm" variant="ghost" className="gap-1.5 text-muted-foreground hover:text-foreground">
                  <Plus className="h-4 w-4" />
                  Vender
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  Entrar
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">Cadastrar</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
