import { Mail, MapPin, Phone, Scale } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--navy-dark)] text-white">
      <div className="container-custom py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Scale className="w-8 h-8" />
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight">
                  Atendimento Jurídico
                </span>
                <span className="text-sm text-[var(--accent-blue)] font-medium leading-tight">
                  Inteligente
                </span>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Entenda seu caso em minutos — com clareza e sem juridiquês.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Navegação</h3>
            <ul className="space-y-2">
              {[
                { id: 'home', label: 'Home' },
                { id: 'how-it-works', label: 'Como funciona' },
                { id: 'areas', label: 'Áreas de atuação' },
                { id: 'chat', label: 'Chat IA' },
                { id: 'contact', label: 'Contato' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onNavigate(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-gray-300 hover:text-white transition-colors text-sm"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contato</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-gray-300">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Av. Exemplo, 1234 - Centro<br />São Paulo - SP</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-300">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <span>(11) 9999-9999</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-300">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <span>contato@exemplo.com.br</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => {
                    onNavigate('terms');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-gray-300 hover:text-white transition-colors text-sm"
                >
                  Termos de Uso
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('privacy');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-gray-300 hover:text-white transition-colors text-sm"
                >
                  Política de Privacidade
                </button>
              </li>
            </ul>
            <p className="text-gray-400 text-xs mt-4">
              OAB/SP 000.000
            </p>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>
            © {currentYear} Atendimento Jurídico Inteligente. Todos os direitos reservados.
          </p>
          <p className="mt-2 text-xs max-w-3xl mx-auto">
            Este site oferece informações gerais e educacionais sobre questões jurídicas.
            Não constitui aconselhamento jurídico formal. Para orientação específica sobre
            seu caso, consulte sempre um advogado.
          </p>
        </div>
      </div>
    </footer>
  );
}
