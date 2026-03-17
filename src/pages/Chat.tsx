import { useState, useRef, useEffect } from 'react';
import {
  Send,
  MessageSquare,
  Calendar,
  Copy,
  CheckCircle,
  AlertTriangle,
  ShoppingCart,
  Briefcase,
  Heart,
  Activity,
  Smartphone,
  FileText,
  Plus,
  Shield,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { getCategoryKey, categoryQuestions, buildMessage, type Question } from '../utils/questionsTemplates';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatProps {
  onNavigate: (page: string) => void;
}

type FlowStep = 'consent' | 'category' | 'questions' | 'chat';

export default function Chat({ onNavigate }: ChatProps) {
  const [flowStep, setFlowStep] = useState<FlowStep>('consent');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickSuggestions = [
    { icon: ShoppingCart, text: 'Cobrança indevida', color: 'bg-blue-100', hoverColor: 'hover:bg-blue-200', textColor: 'text-blue-700' },
    { icon: Briefcase, text: 'Demissão e verbas', color: 'bg-orange-100', hoverColor: 'hover:bg-orange-200', textColor: 'text-orange-700' },
    { icon: Heart, text: 'Pensão alimentícia', color: 'bg-pink-100', hoverColor: 'hover:bg-pink-200', textColor: 'text-pink-700' },
    { icon: Activity, text: 'Plano de saúde', color: 'bg-green-100', hoverColor: 'hover:bg-green-200', textColor: 'text-green-700' },
    { icon: Smartphone, text: 'Golpe ou fraude', color: 'bg-purple-100', hoverColor: 'hover:bg-purple-200', textColor: 'text-purple-700' },
    { icon: FileText, text: 'Problema com contrato', color: 'bg-gray-100', hoverColor: 'hover:bg-gray-200', textColor: 'text-gray-700' },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, flowStep]);

  const handleCategorySelect = (categoryText: string) => {
    const key = getCategoryKey(categoryText);
    setSelectedCategory(key);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setFlowStep('questions');
  };

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNextQuestion = () => {
    const category = categoryQuestions[selectedCategory];
    if (currentQuestionIndex < category.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      submitToAI();
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitToAI = async () => {
    const messageText = buildMessage(selectedCategory, answers);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages([userMessage]);
    setFlowStep('chat');
    setIsLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-juridico`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ message: messageText }),
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao processar mensagem');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Erro:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const formatMessage = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        const title = line.replace(/\*\*/g, '');
        return (
          <h4 key={idx} className="text-2xl font-bold text-white mt-8 mb-4 flex items-center gap-3 drop-shadow">
            {title.includes('📋') && <FileText className="w-7 h-7 text-blue-400" />}
            {title.includes('❓') && <MessageSquare className="w-7 h-7 text-blue-400" />}
            {title.includes('⚠️') && <AlertTriangle className="w-7 h-7 text-red-400" />}
            {title.includes('✅') && <CheckCircle className="w-7 h-7 text-emerald-400" />}
            {title}
          </h4>
        );
      }
      if (line.trim() === '') return <div key={idx} className="h-3" />;
      return <p key={idx} className="text-xl text-gray-300 leading-relaxed mb-3">{line}</p>;
    });
  };

  const resetChat = () => {
    setFlowStep('category');
    setSelectedCategory('');
    setAnswers({});
    setCurrentQuestionIndex(0);
    setMessages([]);
    setIsLoading(false);
  };

  const currentQuestion = selectedCategory && categoryQuestions[selectedCategory]
    ? categoryQuestions[selectedCategory].questions[currentQuestionIndex]
    : null;

  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : '';
  const canProceed = currentAnswer && currentAnswer.trim().length > 0;

  return (
    <div className="pt-16 md:pt-20 min-h-screen flex flex-col" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #2d3748 100%)' }}>
      <div className="bg-gradient-to-r from-[var(--navy-dark)] via-[var(--navy)] to-[var(--navy-dark)] text-white py-12 shadow-2xl border-b-4 border-[var(--accent-blue)]">
        <div className="container-custom">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl mb-4 font-bold drop-shadow-lg">Converse com a IA Jurídica</h1>
            <p className="text-2xl text-gray-300 drop-shadow">
              {flowStep === 'consent' && 'Leia e aceite para começar'}
              {flowStep === 'category' && 'Escolha seu problema'}
              {flowStep === 'questions' && 'Responda algumas perguntas'}
              {flowStep === 'chat' && 'Orientação da IA'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-8">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">

            {/* TELA 1: CONSENTIMENTO */}
            {flowStep === 'consent' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-blue-500/50 p-10 rounded-2xl shadow-2xl backdrop-blur">
                  <div className="flex items-start gap-6">
                    <Shield className="w-16 h-16 text-blue-400 flex-shrink-0 drop-shadow-lg" />
                    <div className="flex-1">
                      <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-md">
                        📌 Passo 1: Leia com atenção
                      </h2>
                      <p className="text-2xl text-gray-300 leading-relaxed mb-6">
                        Esta IA dá orientação inicial sobre problemas jurídicos.
                      </p>
                      <p className="text-2xl text-gray-300 leading-relaxed mb-6">
                        <strong className="text-red-400">Não substitui um advogado.</strong>
                      </p>
                      <p className="text-xl text-gray-400 mb-6">
                        Para decisões importantes, sempre consulte um profissional.
                      </p>

                      <label className="flex items-start gap-5 cursor-pointer bg-slate-700/50 p-6 rounded-xl border-4 border-slate-600 hover:border-blue-500 transition-all backdrop-blur">
                        <input
                          type="checkbox"
                          checked={consentGiven}
                          onChange={(e) => setConsentGiven(e.target.checked)}
                          className="mt-2 w-8 h-8 accent-blue-500 cursor-pointer"
                        />
                        <span className="text-2xl text-gray-200 leading-relaxed">
                          <strong className="text-white">Li e compreendi.</strong> Concordo em usar este serviço e com a{' '}
                          <button
                            onClick={() => onNavigate('privacy')}
                            className="text-blue-400 hover:text-blue-300 hover:underline font-bold transition-colors"
                          >
                            Política de Privacidade
                          </button>
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {consentGiven && (
                  <div className="text-center">
                    <button
                      onClick={() => setFlowStep('category')}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white text-2xl py-6 px-12 rounded-xl shadow-2xl hover:scale-105 transition-all font-bold"
                    >
                      Continuar →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TELA 2: ESCOLHA DA CATEGORIA */}
            {flowStep === 'category' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-emerald-900/80 to-slate-800 border-4 border-emerald-500/50 p-8 rounded-2xl shadow-2xl">
                  <h2 className="text-3xl font-bold text-white mb-4 text-center drop-shadow-md">
                    ✅ Passo 2: Escolha seu problema
                  </h2>
                  <p className="text-xl text-gray-300 text-center">
                    Clique no card que melhor descreve sua situação
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {quickSuggestions.map((suggestion, index) => {
                    const Icon = suggestion.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleCategorySelect(suggestion.text)}
                        className={`bg-gradient-to-br from-slate-700 to-slate-800 ${suggestion.color} hover:from-slate-600 hover:to-slate-700 border-4 border-slate-600 hover:border-blue-500 p-8 text-left transition-all transform hover:scale-105 rounded-2xl shadow-xl`}
                      >
                        <Icon className={`w-20 h-20 mb-4 ${suggestion.textColor} drop-shadow-lg`} />
                        <span className="text-2xl font-bold text-white block drop-shadow">
                          {suggestion.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TELA 3: PERGUNTAS */}
            {flowStep === 'questions' && currentQuestion && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-amber-900/80 to-slate-800 border-4 border-amber-500/50 p-6 rounded-2xl shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white drop-shadow">
                      {categoryQuestions[selectedCategory].icon} {categoryQuestions[selectedCategory].category}
                    </h2>
                    <span className="text-xl font-semibold text-gray-300">
                      Pergunta {currentQuestionIndex + 1} de {categoryQuestions[selectedCategory].questions.length}
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-4 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all shadow-lg"
                      style={{
                        width: `${((currentQuestionIndex + 1) / categoryQuestions[selectedCategory].questions.length) * 100}%`
                      }}
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-600 p-10 rounded-2xl shadow-2xl">
                  <h3 className="text-3xl font-bold text-white mb-8 drop-shadow">
                    {currentQuestion.text}
                  </h3>

                  {currentQuestion.type === 'choice' && currentQuestion.options && (
                    <div className="space-y-4">
                      {currentQuestion.options.map((option, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleAnswer(currentQuestion.id, option)}
                          className={`w-full text-left p-6 rounded-xl text-xl font-medium transition-all border-4 shadow-lg ${
                            currentAnswer === option
                              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white border-blue-400'
                              : 'bg-slate-700/50 text-gray-200 border-slate-600 hover:border-blue-500 hover:bg-slate-600/50'
                          }`}
                        >
                          {currentAnswer === option && '✓ '}{option}
                        </button>
                      ))}
                    </div>
                  )}

                  {currentQuestion.type === 'yesno' && (
                    <div className="grid grid-cols-2 gap-6">
                      <button
                        onClick={() => handleAnswer(currentQuestion.id, 'Sim')}
                        className={`p-8 rounded-xl text-2xl font-bold transition-all border-4 shadow-xl ${
                          currentAnswer === 'Sim'
                            ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-emerald-400'
                            : 'bg-slate-700/50 text-gray-200 border-slate-600 hover:border-emerald-500'
                        }`}
                      >
                        {currentAnswer === 'Sim' && '✓ '}Sim
                      </button>
                      <button
                        onClick={() => handleAnswer(currentQuestion.id, 'Não')}
                        className={`p-8 rounded-xl text-2xl font-bold transition-all border-4 shadow-xl ${
                          currentAnswer === 'Não'
                            ? 'bg-gradient-to-br from-red-600 to-red-700 text-white border-red-400'
                            : 'bg-slate-700/50 text-gray-200 border-slate-600 hover:border-red-500'
                        }`}
                      >
                        {currentAnswer === 'Não' && '✓ '}Não
                      </button>
                    </div>
                  )}

                  {currentQuestion.type === 'text' && (
                    <textarea
                      value={currentAnswer}
                      onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                      placeholder="Digite sua resposta aqui..."
                      className="w-full p-6 border-4 border-slate-600 bg-slate-700/50 text-white placeholder-gray-400 rounded-xl text-xl focus:outline-none focus:ring-4 focus:ring-blue-500 focus:border-blue-500 resize-none shadow-inner"
                      rows={5}
                    />
                  )}
                </div>

                <div className="flex gap-4">
                  {currentQuestionIndex > 0 && (
                    <button
                      onClick={handlePrevQuestion}
                      className="bg-slate-700 hover:bg-slate-600 text-white border-4 border-slate-600 hover:border-slate-500 text-xl py-5 px-8 rounded-xl flex items-center gap-3 transition-all shadow-lg"
                    >
                      <ArrowLeft className="w-6 h-6" />
                      Voltar
                    </button>
                  )}

                  <button
                    onClick={handleNextQuestion}
                    disabled={!canProceed}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:from-slate-600 disabled:to-slate-700 text-white text-xl py-5 px-8 rounded-xl flex-1 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl font-bold"
                  >
                    {currentQuestionIndex < categoryQuestions[selectedCategory].questions.length - 1 ? (
                      <>
                        Próxima
                        <ArrowRight className="w-6 h-6" />
                      </>
                    ) : (
                      <>
                        Enviar para IA
                        <Send className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TELA 4: RESPOSTA DO CHAT */}
            {flowStep === 'chat' && (
              <div className="space-y-8">
                {messages.map((message) => (
                  <div key={message.id}>
                    {message.role === 'assistant' && (
                      <div className="bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl p-10 border-4 border-blue-500/50 rounded-2xl">
                        <div className="prose prose-invert max-w-none">
                          {formatMessage(message.content)}
                        </div>

                        <div className="mt-10 pt-8 border-t-4 border-slate-700">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <button
                              onClick={() => onNavigate('contact')}
                              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white flex items-center justify-center gap-3 text-2xl py-6 rounded-xl shadow-xl hover:scale-105 transition-all font-bold"
                            >
                              <Calendar className="w-8 h-8" />
                              Falar com Advogada
                            </button>
                            <button
                              onClick={() => handleCopyMessage(message.content)}
                              className="bg-slate-700 hover:bg-slate-600 text-white border-4 border-slate-600 hover:border-blue-500 flex items-center justify-center gap-3 text-2xl py-6 rounded-xl shadow-xl hover:scale-105 transition-all font-bold"
                            >
                              {copiedSummary ? (
                                <>
                                  <CheckCircle className="w-8 h-8" />
                                  Copiado!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-8 h-8" />
                                  Copiar Resposta
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="bg-gradient-to-br from-blue-900/80 to-slate-800 border-4 border-blue-500/50 p-8 rounded-2xl shadow-2xl">
                    <div className="flex items-center gap-6 text-white">
                      <div className="animate-spin w-16 h-16 border-8 border-blue-400 border-t-transparent rounded-full"></div>
                      <div>
                        <p className="text-3xl font-bold drop-shadow">Analisando seu caso...</p>
                        <p className="text-xl text-gray-300 mt-2">Isso pode levar alguns segundos</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-center">
                  <button
                    onClick={resetChat}
                    className="bg-slate-700 hover:bg-slate-600 text-white border-4 border-slate-600 hover:border-blue-500 text-xl py-5 px-8 rounded-xl flex items-center gap-3 mx-auto transition-all shadow-xl"
                  >
                    <Plus className="w-6 h-6" />
                    Nova Conversa
                  </button>
                </div>

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
