import { Navbar } from '@/components/shared/navbar';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10 pb-24">
        <article className="space-y-6">
          <header className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">LGPD</p>
            <h1 className="text-3xl font-bold">Politica de Privacidade</h1>
            <p className="text-sm text-muted-foreground">
              Como tratamos dados pessoais para operar o marketplace com seguranca.
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Dados coletados</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Coletamos nome, CPF, telefone, data de nascimento, e-mail, chaves de pagamento opcionais e dados operacionais dos pedidos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Finalidade</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Esses dados sao usados para autenticacao, prevencao a fraude, cumprimento de prazos de transferencia, processamento de pagamentos e suporte.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Parceiros e operadores</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Podemos compartilhar dados estritamente necessarios com Mercado Pago, Supabase, OpenAI e provedores de notificacao para operar o produto.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Direitos do titular</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Voce pode solicitar acesso, correcao e exclusao de dados, quando aplicavel, respeitando obrigacoes legais e de seguranca.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Contato</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Em caso de duvidas sobre privacidade, entre em contato pelo canal oficial informado pela operacao do IngressoSeguro.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
