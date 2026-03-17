import {
  ShoppingCart,
  Briefcase,
  Heart,
  FileText,
  Activity,
  Smartphone,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';

interface AreasProps {
  onNavigate: (page: string) => void;
}

export default function Areas({ onNavigate }: AreasProps) {
  const areas = [
    {
      icon: ShoppingCart,
      title: 'Direito do Consumidor',
      description:
        'Problemas com compras, cobranças indevidas, negativação no Serasa, produtos com defeito, cancelamento de serviços e contratos abusivos.',
      examples: [
        'Cobranças indevidas',
        'Nome negativado',
        'Produto com defeito',
        'Cancelamento negado',
        'Multa contratual abusiva',
      ],
      color: 'blue',
    },
    {
      icon: Briefcase,
      title: 'Direito Trabalhista',
      description:
        'Demissão sem justa causa, verbas rescisórias, horas extras, assédio moral, FGTS, seguro-desemprego e acidentes de trabalho.',
      examples: [
        'Demissão e verbas rescisórias',
        'Horas extras não pagas',
        'Assédio moral',
        'Acidente de trabalho',
        'FGTS não depositado',
      ],
      color: 'orange',
    },
    {
      icon: Heart,
      title: 'Direito de Família',
      description:
        'Pensão alimentícia, guarda de filhos, divórcio, partilha de bens, reconhecimento de paternidade e união estável.',
      examples: [
        'Pensão alimentícia',
        'Guarda de filhos',
        'Divórcio e partilha',
        'Reconhecimento de paternidade',
        'União estável',
      ],
      color: 'pink',
    },
    {
      icon: FileText,
      title: 'Direito Civil (Contratos)',
      description:
        'Contratos de aluguel, compra e venda, prestação de serviços, multas contratuais, inadimplência e descumprimento de acordos.',
      examples: [
        'Contrato de aluguel',
        'Multa contratual',
        'Inadimplência',
        'Descumprimento de acordo',
        'Renegociação de dívida',
      ],
      color: 'gray',
    },
    {
      icon: Activity,
      title: 'Saúde / Plano de Saúde',
      description:
        'Negativa de cobertura, reembolso, cirurgias, exames, internações, cancelamento unilateral e aumento abusivo de mensalidade.',
      examples: [
        'Negativa de cobertura',
        'Cirurgia negada',
        'Reembolso não pago',
        'Cancelamento do plano',
        'Aumento abusivo',
      ],
      color: 'green',
    },
    {
      icon: Smartphone,
      title: 'Digital (Golpes e Fraudes)',
      description:
        'Golpes online, fraudes bancárias, compras não reconhecidas, roubo de dados, clonagem de cartão e crimes virtuais.',
      examples: [
        'Golpe online',
        'Fraude bancária',
        'Compra não reconhecida',
        'Roubo de dados',
        'Clonagem de cartão',
      ],
      color: 'purple',
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; text: string }> = {
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600' },
      pink: { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-600' },
      gray: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-600' },
      green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-600' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600' },
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="pt-16 md:pt-20" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #2d3748 100%)', minHeight: '100vh' }}>
      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-white mb-6 drop-shadow-lg">Áreas de atuação</h1>
            <p className="text-xl text-gray-300 leading-relaxed drop-shadow">
              Atendemos diversas áreas do direito com orientação clara e objetiva. Conheça as
              principais situações em que podemos ajudar.
            </p>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {areas.map((area, index) => {
              const Icon = area.icon;
              const colorClasses = getColorClasses(area.color);
              return (
                <div
                  key={index}
                  className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 hover:border-blue-500 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all"
                >
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 mb-4 shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3 drop-shadow">
                    {area.title}
                  </h3>
                  <p className="text-gray-300 mb-4 leading-relaxed">{area.description}</p>
                  <div className="space-y-2 mb-6">
                    <p className="text-sm font-semibold text-gray-200">Exemplos comuns:</p>
                    {area.examples.map((example, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                        <span className="text-sm text-gray-300">{example}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => onNavigate('chat')}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-all w-full flex items-center justify-center gap-2 text-sm"
                  >
                    Perguntar no Chat
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-amber-500/50 p-10 rounded-2xl shadow-2xl">
            <h3 className="text-2xl font-semibold text-white mb-4 drop-shadow">
              Não encontrou sua área?
            </h3>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Atendemos também outras áreas do direito. Use o Chat IA para descrever seu caso e
              receber orientação inicial, ou entre em contato diretamente para agendar uma
              consulta.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => onNavigate('chat')}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                Conversar no Chat
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-xl font-bold border-4 border-slate-600 hover:border-blue-500 shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                Entrar em contato
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-white mb-6 drop-shadow-lg">Como a IA pode ajudar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-blue-500/50 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                <h4 className="font-semibold text-white mb-2 drop-shadow">
                  Entenda seu caso rapidamente
                </h4>
                <p className="text-gray-300">
                  Receba um resumo claro em 5 linhas, sem juridiquês. Saiba do que se trata
                  sua situação.
                </p>
              </div>
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-emerald-500/50 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                <h4 className="font-semibold text-white mb-2 drop-shadow">
                  Saiba o que pode acontecer
                </h4>
                <p className="text-gray-300">
                  Veja cenários possíveis (A, B, C) e entenda os caminhos prováveis para seu
                  caso.
                </p>
              </div>
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-amber-500/50 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                <h4 className="font-semibold text-white mb-2 drop-shadow">
                  Organize documentos
                </h4>
                <p className="text-gray-300">
                  Receba uma checklist de documentos necessários, prazos e evidências.
                </p>
              </div>
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-red-500/50 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                <h4 className="font-semibold text-white mb-2 drop-shadow">
                  Identifique urgências
                </h4>
                <p className="text-gray-300">
                  A IA detecta situações urgentes e orienta quando procurar ajuda imediata.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-spacing bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 border-t-4 border-blue-500/50">
        <div className="container-custom text-center">
          <h2 className="mb-6 text-white drop-shadow-lg">Comece agora</h2>
          <p className="text-xl mb-8 text-gray-300 max-w-2xl mx-auto drop-shadow">
            Descreva seu caso no Chat IA e receba orientação inicial em minutos
          </p>
          <button
            onClick={() => onNavigate('chat')}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-2xl hover:scale-105 transition-all inline-flex items-center gap-2 text-lg"
          >
            Ir para o Chat IA
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}
