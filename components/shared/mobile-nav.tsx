'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Chrome as Home, ShoppingBag, Package, User, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth/context';

export function MobileNav() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const currentPath = pathname ?? '';

  const baseNavItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/buyer/dashboard', label: 'Compras', icon: ShoppingBag },
    { href: '/seller/dashboard', label: 'Vendas', icon: Package },
    { href: '/profile', label: 'Perfil', icon: User },
  ];

  const navItems = profile?.role === 'admin'
    ? [...baseNavItems, { href: '/admin', label: 'Admin', icon: ShieldCheck }]
    : baseNavItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/60 lg:hidden">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = item.href === '/'
            ? currentPath === '/'
            : currentPath === item.href || currentPath.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-all',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
              <Icon className={cn('h-5 w-5 transition-transform', isActive && 'scale-105')} />
              <span className={cn('text-[10px]', isActive ? 'font-semibold' : 'font-medium')}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
