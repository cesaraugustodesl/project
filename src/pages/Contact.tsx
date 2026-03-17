import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  MessageSquare,
  CheckCircle,
  Clock,
  Shield,
} from 'lucide-react';

interface ContactProps {
  onNavigate: (page: string) => void;
}

export default function Contact({ onNavigate }: ContactProps) {
  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    email: '',
    area: '',
    message: '',
    consent: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const areas = [
    'Direito do Consumidor',
    'Direito Trabalhista',
    'Direito de Família',
    'Direito Civil (Contratos)',
    'Saúde / Plano de Saúde',
    'Digital (Golpes e Fraudes)',
    'Outro',
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = 'WhatsApp é obrigatório';
    } else if (!/^\(\d{2}\)\s?\d{4,5}-?\d{4}$/.test(formData.whatsapp.replace(/\s/g, ''))) {
      newErrors.whatsapp = 'WhatsApp inválido (ex: (11) 99999-9999)';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }

    if (!formData.area) {
      newErrors.area = 'Selecione uma área';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Mensagem é obrigatória';
    }

    if (!formData.consent) {
      newErrors.consent = 'É necessário aceitar os termos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({
          name: '',
          whatsapp: '',
          email: '',
          area: '',
          message: '',
          consent: false,
        });
      }, 3000);
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Olá! Gostaria de agendar uma consulta.\n\nNome: ${formData.name || '[seu nome]'}\nÁrea: ${formData.area || '[área do caso]'}\nMensagem: ${formData.message || '[descreva brevemente seu caso]'}`
    );
    window.open(`https://wa.me/5511999999999?text=${text}`, '_blank');
  };

  return (
    <div className="pt-16 md:pt-20" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #2d3748 100%)', minHeight: '100vh' }}>
      <section className="section-spacing">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-white mb-6 drop-shadow-lg">Contato e Agendamento</h1>
            <p className="text-xl text-gray-300 leading-relaxed drop-shadow">
              Entre em contato para agendar uma consulta ou tirar dúvidas. Responderemos o mais
              breve possível.
            </p>
          </div>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
            <div>
              <h2 className="text-[var(--navy)] mb-6">Envie sua mensagem</h2>

              {submitted ? (
                <div className="card bg-green-50 border-2 border-green-500">
                  <div className="flex items-start gap-4">
                    <CheckCircle className="w-10 h-10 text-green-600 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-[var(--navy)] mb-2">
                        Mensagem enviada com sucesso!
                      </h3>
                      <p className="text-gray-700 leading-relaxed">
                        Recebemos sua solicitação e entraremos em contato em breve. Fique atento
                        ao seu WhatsApp e e-mail.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy)] ${
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Seu nome"
                    />
                    {errors.name && (
                      <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      WhatsApp *
                    </label>
                    <input
                      type="tel"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy)] ${
                        errors.whatsapp ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="(11) 99999-9999"
                    />
                    {errors.whatsapp && (
                      <p className="text-red-600 text-sm mt-1">{errors.whatsapp}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy)] ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="seuemail@exemplo.com"
                    />
                    {errors.email && (
                      <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Área do caso *
                    </label>
                    <select
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy)] ${
                        errors.area ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Selecione uma área</option>
                      {areas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                    {errors.area && <p className="text-red-600 text-sm mt-1">{errors.area}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descreva brevemente seu caso *
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      rows={5}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy)] ${
                        errors.message ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Conte em poucas linhas o que aconteceu..."
                    />
                    {errors.message && (
                      <p className="text-red-600 text-sm mt-1">{errors.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consent}
                        onChange={(e) =>
                          setFormData({ ...formData, consent: e.target.checked })
                        }
                        className="mt-1 w-4 h-4 accent-[var(--navy)]"
                      />
                      <span className="text-sm text-gray-700">
                        Concordo com o tratamento dos meus dados conforme a{' '}
                        <button
                          type="button"
                          onClick={() => onNavigate('privacy')}
                          className="text-[var(--accent-blue)] hover:underline"
                        >
                          Política de Privacidade
                        </button>{' '}
                        e{' '}
                        <button
                          type="button"
                          onClick={() => onNavigate('terms')}
                          className="text-[var(--accent-blue)] hover:underline"
                        >
                          Termos de Uso
                        </button>
                        . *
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="text-red-600 text-sm mt-1">{errors.consent}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                      <Mail className="w-5 h-5" />
                      Enviar mensagem
                    </button>
                    <button
                      type="button"
                      onClick={handleWhatsApp}
                      className="btn-secondary flex-1 flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-5 h-5" />
                      Falar no WhatsApp
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-[var(--navy)] mb-6">Informações de contato</h2>
                <div className="space-y-4">
                  <div className="card">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--navy)] flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">Endereço</h4>
                        <p className="text-gray-600">
                          Av. Exemplo, 1234 - Sala 56
                          <br />
                          Centro, São Paulo - SP
                          <br />
                          CEP 01000-000
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--navy)] flex items-center justify-center">
                        <Phone className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">Telefone</h4>
                        <p className="text-gray-600">(11) 9999-9999</p>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--navy)] flex items-center justify-center">
                        <Mail className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">E-mail</h4>
                        <p className="text-gray-600">contato@exemplo.com.br</p>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--navy)] flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">Horário</h4>
                        <p className="text-gray-600">
                          Segunda a Sexta: 9h às 18h
                          <br />
                          Sábado: 9h às 13h
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card bg-blue-50">
                <div className="flex items-start gap-4">
                  <Shield className="w-8 h-8 text-[var(--accent-blue)] flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-[var(--navy)] mb-2">
                      Seus dados estão seguros
                    </h4>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      Todas as informações enviadas são tratadas com confidencialidade e
                      segurança, em conformidade com a LGPD. Utilizamos seus dados apenas para
                      entrar em contato e avaliar seu caso.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card bg-yellow-50">
                <h4 className="font-semibold text-[var(--navy)] mb-2">
                  Antes de agendar sua consulta
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed mb-3">
                  Recomendamos usar o Chat IA para entender melhor seu caso e organizar os
                  documentos necessários. Isso tornará sua consulta mais produtiva.
                </p>
                <button
                  onClick={() => onNavigate('chat')}
                  className="btn-outline w-full text-sm"
                >
                  Ir para o Chat IA
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
