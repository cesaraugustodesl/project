'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Package, Shield, Plus, ShieldCheck, ShoppingBag, User } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const currentPath = pathname ?? '';
  const desktopNavItems = user
    ? [
        { href: '/buyer/dashboard', label: 'Compras', icon: ShoppingBag },
        { href: '/seller/dashboard', label: 'Vendas', icon: Package },
        { href: '/profile', label: 'Perfil', icon: User },
      ]
    : [];

  return (
    <nav className="border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Shield className="h-4.5 w-4.5 text-primary" />
          </div>
          <span className="text-lg font-bold tracking-tight hidden sm:inline">IngressoSeguro</span>
          <span className="text-lg font-bold tracking-tight sm:hidden">IS</span>
        </Link>

        <div className="hidden lg:flex items-center gap-2 flex-1 justify-center">
          {desktopNavItems.map((item) => {
            const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/');
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href}>
                <Button
                  size="sm"
                  variant="ghost"
                  className={cn(
                    'gap-1.5 rounded-full px-4 text-muted-foreground hover:text-foreground',
                    isActive && 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
