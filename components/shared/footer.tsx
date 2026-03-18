import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border px-4 py-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} IngressoSeguro</span>
        <div className="flex items-center gap-4">
          <Link href="/termos" className="transition-colors hover:text-foreground">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="transition-colors hover:text-foreground">
            Privacidade
          </Link>
        </div>
      </div>
    </footer>
  );
}
