import { Navbar } from '@/components/shared/navbar';
import { PLATFORM_CONFIG } from '@/lib/config';

export default function TermsPage() {
  const serviceFeePercent = Math.round(PLATFORM_CONFIG.SERVICE_FEE_PERCENT * 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10 pb-24">
        <article className="space-y-6">
          <header className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Legal</p>
            <h1 className="text-3xl font-bold">Termos de Uso</h1>
            <p className="text-sm text-muted-foreground">
              Regras basicas para comprar e vender ingressos com seguranca no IngressoSeguro.
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Definicoes</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              O IngressoSeguro intermedia a revenda de ingressos com pagamento protegido e transferencia oficial pela plataforma do evento.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Responsabilidades do vendedor</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              O vendedor deve anunciar apenas ingressos validos, informar corretamente quantidade, setor e tipo, e concluir a transferencia dentro do prazo definido no pedido.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Responsabilidades do comprador</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              O comprador deve informar corretamente o e-mail da conta Ingresse, acompanhar os prazos do pedido e confirmar ou contestar a transferencia dentro da janela exibida no app.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Taxa de servico</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Cada compra pode incluir taxa de servico de {serviceFeePercent}% para custear verificacao, operacao da
              plataforma e suporte em disputas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Reembolso automatico</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Se o vendedor nao transferir o ingresso no prazo, o pedido pode ser cancelado automaticamente e o comprador recebe reembolso pelo mesmo meio de pagamento.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Disputas</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Quando houver divergencia, o pagamento permanece retido ate analise administrativa. A decisao pode resultar em reembolso ao comprador ou liberacao ao vendedor.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
