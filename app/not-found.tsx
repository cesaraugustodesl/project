import Link from 'next/link';
import { ArrowLeft, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
        <Ticket className="h-10 w-10 text-primary" />
      </div>
      <h1 className="mb-2 text-4xl font-bold">404</h1>
      <p className="mb-1 text-xl font-semibold">Pagina nao encontrada</p>
      <p className="mb-8 max-w-xs text-sm text-muted-foreground">
        O conteudo que voce procura nao existe mais ou foi removido.
      </p>
      <Link href="/">
        <Button className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar para a home
        </Button>
      </Link>
    </div>
  );
}
