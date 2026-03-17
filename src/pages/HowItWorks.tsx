import {
  MessageSquare,
  FileSearch,
  MapPin,
  CheckSquare,
  AlertTriangle,
  Calendar,
  ArrowRight,
  Shield,
  Clock,
  Target,
} from 'lucide-react';

interface HowItWorksProps {
  onNavigate: (page: string) => void;
}

export default function HowItWorks({ onNavigate }: HowItWorksProps) {
  const steps = [
    {
      icon: MessageSquare,
      title: 'Conte seu caso',
      description:
        'Descreva sua situação em poucas linhas no Chat IA. Não precisa usar termos técnicos, apenas conte o que aconteceu.',
    },
    {
      icon: FileSearch,
      title: 'IA analisa e resume',
      description:
        'Em segundos, você recebe um resumo claro em 5 linhas, sem juridiquês. Entenda rapidamente do que se trata seu caso.',
    },
    {
      icon: Target,
      title: 'Cenários possíveis',
      description:
        'Visualize os caminhos prováveis: A, B ou C. Cada cenário mostra o que pode acontecer, ajudando você a ter expectativas realistas.',
    },
    {
      icon: MapPin,
      title: 'Mapa do processo',
      description:
        'Veja uma linha do tempo com as etapas típicas: triagem, tentativa de acordo, petição, audiência, sentença e possíveis recursos.',
    },
    {
      icon: CheckSquare,
      title: 'Checklist de documentos',
      description:
        'Saiba exatamente quais documentos reunir, prazos importantes e evidências necessárias para seu caso.',
    },
    {
      icon: AlertTriangle,
      title: 'Alertas de urgência',
      description:
        'Se houver situação urgente (prazos, violência, ameaças), a IA avisa e recomenda procurar ajuda imediata.',
    },
    {
      icon: Calendar,
      title: 'Agende com advogada',
      description:
        'Quando quiser, clique em "Falar com advogada" para validar as informações e obter aconselhamento jurídico formal.',
    },
  ];

  const whatYouGet = [
    {
      icon: FileSearch,
      title: 'Resumo em 5 linhas',
      description: 'Entenda seu caso de forma clara e objetiva',
    },
    {
      icon: Target,
      title: 'Cenários prováveis',
      description: 'Saiba o que pode acontecer: mais comum, possível ou menos comum',
    },
    {
      icon: MapPin,
      title: 'Linha do tempo',
      description: 'Visualize as etapas típicas do processo jurídico',
    },
    {
      icon: CheckSquare,
      title: 'Checklist prático',
      description: 'Lista de documentos e evidências necessárias',
    },
  ];

  return (
    <div className="pt-16 md:pt-20" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #2d3748 100%)', minHeight: '100vh' }}>
      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-white mb-6 drop-shadow-lg">Como funciona</h1>
            <p className="text-xl text-gray-300 leading-relaxed drop-shadow">
              Um processo simples e transparente para você entender seu caso jurídico com
              clareza e tomar decisões informadas
            </p>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">Passo a passo</h2>
            <p className="text-lg text-gray-300 drop-shadow">
              Do primeiro contato até o agendamento com advogada
            </p>
          </div>
          <div className="max-w-4xl mx-auto space-y-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 hover:border-blue-500 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all flex gap-6 items-start">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center justify-center font-bold text-xl shadow-lg">
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 pt-2">
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="w-6 h-6 text-blue-400 drop-shadow-lg" />
                      <h3 className="text-xl font-semibold text-white drop-shadow">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-gray-300 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">O que você recebe</h2>
            <p className="text-lg text-gray-300 drop-shadow">
              Informações organizadas e práticas, não textos longos
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto">
            {whatYouGet.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 hover:border-emerald-500 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                  <Icon className="w-10 h-10 text-emerald-400 mb-4 drop-shadow-lg" />
                  <h3 className="text-xl font-semibold text-white mb-2 drop-shadow">
                    {item.title}
                  </h3>
                  <p className="text-gray-300">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-white mb-4 drop-shadow-lg">Importante saber</h2>
            </div>
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-900/80 to-slate-800 border-4 border-blue-500/50 p-8 rounded-2xl shadow-2xl">
                <div className="flex items-start gap-4">
                  <Shield className="w-8 h-8 text-blue-400 flex-shrink-0 mt-1 drop-shadow-lg" />
                  <div>
                    <h4 className="font-semibold text-white mb-2 drop-shadow">
                      Informação geral e educacional
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      A IA fornece orientação geral baseada em conhecimento jurídico amplo. Não
                      é aconselhamento jurídico definitivo. Para decisões importantes, sempre
                      valide com um advogado habilitado.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-900/80 to-slate-800 border-4 border-amber-500/50 p-8 rounded-2xl shadow-2xl">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="w-8 h-8 text-amber-400 flex-shrink-0 mt-1 drop-shadow-lg" />
                  <div>
                    <h4 className="font-semibold text-white mb-2 drop-shadow">
                      Não prometemos resultados
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      Cada caso é único e depende de diversos fatores. A IA apresenta cenários
                      prováveis, mas não pode garantir ganho de causa ou resultados específicos.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-900/80 to-slate-800 border-4 border-emerald-500/50 p-8 rounded-2xl shadow-2xl">
                <div className="flex items-start gap-4">
                  <Clock className="w-8 h-8 text-emerald-400 flex-shrink-0 mt-1 drop-shadow-lg" />
                  <div>
                    <h4 className="font-semibold text-white mb-2 drop-shadow">
                      Urgências são priorizadas
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      Se seu caso envolve violência, ameaças, prazos expirando ou risco à
                      saúde, a IA detecta e orienta a procurar ajuda imediata. Nesses casos,
                      também oferecemos contato prioritário com nossa equipe.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-spacing bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 border-t-4 border-blue-500/50">
        <div className="container-custom text-center">
          <h2 className="mb-6 text-white drop-shadow-lg">Pronto para começar?</h2>
          <p className="text-xl mb-8 md:mb-12 text-gray-300 max-w-2xl mx-auto drop-shadow">
            Experimente agora o Chat IA e entenda seu caso em minutos
          </p>
          <button
            onClick={() => onNavigate('chat')}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-2xl hover:scale-105 transition-all inline-flex items-center gap-2 text-lg"
          >
            <MessageSquare className="w-5 h-5" />
            Ir para o Chat IA
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}
