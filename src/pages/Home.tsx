import {
  MessageSquare,
  Calendar,
  Shield,
  Clock,
  CheckCircle,
  ChevronDown,
  ArrowRight,
  FileText,
  Target,
  Users,
} from 'lucide-react';
import { useState } from 'react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const features = [
    {
      icon: Clock,
      title: 'Respostas em minutos',
      description: 'Entenda seu caso rapidamente, sem esperar dias por um retorno',
    },
    {
      icon: FileText,
      title: 'Linguagem clara',
      description: 'Zero juridiquês. Explicamos tudo em português simples e direto',
    },
    {
      icon: Target,
      title: 'Orientação objetiva',
      description: 'Saiba exatamente quais documentos reunir e próximos passos',
    },
    {
      icon: Shield,
      title: 'Seguro e confidencial',
      description: 'Suas informações são protegidas e tratadas com total sigilo',
    },
  ];

  const testimonials = [
    {
      text: 'Atendimento claro e direto ao ponto',
      attribute: 'Foco em orientação inicial',
    },
    {
      text: 'Consegui entender meu caso sem juridiquês',
      attribute: 'Linguagem acessível',
    },
    {
      text: 'A IA me ajudou a organizar tudo antes da consulta',
      attribute: 'Preparação eficiente',
    },
  ];

  const faqs = [
    {
      question: 'A IA substitui um advogado?',
      answer:
        'Não. A IA oferece informação geral e educacional para você entender melhor seu caso. Para decisões importantes e representação legal, você sempre deve consultar um advogado habilitado.',
    },
    {
      question: 'As informações que forneço são seguras?',
      answer:
        'Sim. Tratamos seus dados com segurança e confidencialidade, em conformidade com a LGPD. Não compartilhamos suas informações com terceiros sem seu consentimento.',
    },
    {
      question: 'Quanto custa usar o Chat IA?',
      answer:
        'O chat inicial é gratuito para você entender seu caso e receber orientações básicas. Para atendimento jurídico formal, entre em contato para agendar uma consulta.',
    },
    {
      question: 'Em quanto tempo tenho uma resposta?',
      answer:
        'A IA responde instantaneamente. Em poucos minutos você terá um resumo do seu caso, documentos necessários e próximos passos recomendados.',
    },
    {
      question: 'Posso confiar nas informações da IA?',
      answer:
        'A IA fornece informações baseadas em conhecimento jurídico geral e atualizado. No entanto, cada caso é único. Por isso, sempre recomendamos validar com um advogado antes de tomar decisões importantes.',
    },
    {
      question: 'Que tipo de casos a IA pode ajudar?',
      answer:
        'A IA pode orientar sobre casos de consumidor, trabalhista, família, contratos, saúde e outros. Ela identifica urgências e sempre recomenda atendimento humano quando necessário.',
    },
    {
      question: 'Como funciona o agendamento de consulta?',
      answer:
        'Após usar o Chat IA, você pode solicitar agendamento diretamente. Entraremos em contato para confirmar data e horário da sua consulta com nossos advogados.',
    },
    {
      question: 'E se meu caso for urgente?',
      answer:
        'A IA identifica situações de urgência (prazos, violência, ameaças) e orienta a procurar atendimento imediato. Nesses casos, também disponibilizamos contato direto prioritário.',
    },
  ];

  return (
    <div className="pt-16 md:pt-20" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #2d3748 100%)', minHeight: '100vh' }}>
      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-white mb-6 drop-shadow-lg">
              Entenda seu caso em minutos — com clareza e sem juridiquês
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 md:mb-12 leading-relaxed drop-shadow">
              Você descreve. A IA organiza. A advogada confirma.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => onNavigate('chat')}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-2xl hover:scale-105 transition-all w-full sm:w-auto flex items-center justify-center gap-2 text-lg"
              >
                <MessageSquare className="w-5 h-5" />
                Tirar dúvida agora
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-xl font-bold border-4 border-slate-600 hover:border-blue-500 shadow-2xl hover:scale-105 transition-all w-full sm:w-auto flex items-center justify-center gap-2 text-lg"
              >
                <Calendar className="w-5 h-5" />
                Agendar consulta
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">Por que usar nosso serviço?</h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Em poucos minutos, você entende caminhos possíveis e documentos necessários
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 hover:border-blue-500 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 text-white mb-4 shadow-lg">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 drop-shadow">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">Como funciona</h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Processo simples em 3 passos
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="relative">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-emerald-500/50 p-8 rounded-2xl shadow-2xl text-center h-full">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 text-white font-bold text-xl mb-4 shadow-lg">
                  1
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 drop-shadow">
                  Você descreve
                </h3>
                <p className="text-gray-300">
                  Conte seu caso em poucas linhas no Chat IA. Sem pressa, sem complicação
                </p>
              </div>
              <ArrowRight className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 text-emerald-400 drop-shadow-lg" />
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-blue-500/50 p-8 rounded-2xl shadow-2xl text-center h-full">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 text-white font-bold text-xl mb-4 shadow-lg">
                  2
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 drop-shadow">
                  IA organiza
                </h3>
                <p className="text-gray-300">
                  Receba resumo claro, documentos necessários e próximos passos
                </p>
              </div>
              <ArrowRight className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 text-blue-400 drop-shadow-lg" />
            </div>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-amber-500/50 p-8 rounded-2xl shadow-2xl text-center h-full">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-white font-bold text-xl mb-4 shadow-lg">
                3
              </div>
              <h3 className="text-xl font-semibold text-white mb-3 drop-shadow">
                Advogada confirma
              </h3>
              <p className="text-gray-300">
                Agende uma consulta para validar as informações e seguir em frente
              </p>
            </div>
          </div>
          <div className="text-center mt-8">
            <button
              onClick={() => onNavigate('how-it-works')}
              className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-xl font-bold border-4 border-slate-600 hover:border-blue-500 shadow-xl hover:scale-105 transition-all"
            >
              Saiba mais detalhes
            </button>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">O que as pessoas dizem</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 hover:border-blue-500 p-8 rounded-2xl shadow-xl hover:scale-105 transition-all">
                <Users className="w-10 h-10 text-blue-400 mb-4 drop-shadow-lg" />
                <p className="text-gray-300 mb-4 italic">"{testimonial.text}"</p>
                <p className="text-sm text-white font-medium drop-shadow">
                  {testimonial.attribute}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-white mb-4 drop-shadow-lg">Perguntas frequentes</h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 rounded-2xl overflow-hidden shadow-xl">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-700/50 transition-colors"
                >
                  <span className="font-semibold text-white pr-4 drop-shadow">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-blue-400 flex-shrink-0 transition-transform ${
                      openFaq === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4 text-gray-300 leading-relaxed border-t-2 border-slate-700 pt-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-spacing bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 border-t-4 border-blue-500/50">
        <div className="container-custom text-center">
          <h2 className="mb-6 text-white drop-shadow-lg">Pronto para entender seu caso?</h2>
          <p className="text-xl mb-8 md:mb-12 text-gray-300 max-w-2xl mx-auto drop-shadow">
            Comece agora com o Chat IA ou agende uma consulta diretamente
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => onNavigate('chat')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-2xl hover:scale-105 transition-all w-full sm:w-auto flex items-center justify-center gap-2 text-lg"
            >
              <MessageSquare className="w-5 h-5" />
              Começar agora
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-xl font-bold border-4 border-slate-600 hover:border-blue-500 shadow-2xl hover:scale-105 transition-all w-full sm:w-auto flex items-center justify-center gap-2 text-lg"
            >
              <Calendar className="w-5 h-5" />
              Agendar consulta
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
