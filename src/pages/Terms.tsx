import { FileText, AlertCircle } from 'lucide-react';

export default function Terms() {
  return (
    <div className="pt-16 md:pt-20">
      <section className="bg-gradient-to-b from-[var(--gray-50)] to-white py-12">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--navy)] text-white mb-6">
              <FileText className="w-8 h-8" />
            </div>
            <h1 className="text-[var(--navy)] mb-4">Termos de Uso</h1>
            <p className="text-gray-600">Última atualização: Janeiro de 2026</p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="card bg-yellow-50 border-l-4 border-yellow-500 mb-8">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-[var(--navy)] mb-2">Importante</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    Ao utilizar este site e o Chat IA, você concorda com os termos descritos
                    abaixo. Leia atentamente antes de prosseguir.
                  </p>
                </div>
              </div>
            </div>

            <div className="prose max-w-none space-y-8">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  1. Natureza do Serviço
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    O site "Atendimento Jurídico Inteligente" oferece um serviço de orientação
                    inicial por meio de inteligência artificial (Chat IA). Este serviço tem
                    caráter <strong>informativo e educacional</strong>, não constituindo
                    aconselhamento jurídico formal ou definitivo.
                  </p>
                  <p>
                    As informações fornecidas pela IA são baseadas em conhecimento jurídico
                    geral e atualizado, mas <strong>não substituem a consulta com um advogado
                    habilitado</strong>. Cada caso é único e depende de circunstâncias
                    específicas que apenas um profissional pode avaliar adequadamente.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  2. Limitações de Responsabilidade
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    O uso do Chat IA <strong>não estabelece relação advogado-cliente</strong>.
                    Apenas após agendamento formal e contratação dos serviços jurídicos haverá
                    uma relação profissional estabelecida.
                  </p>
                  <p>
                    <strong>Não garantimos resultados específicos</strong> ou ganho de causa em
                    processos judiciais. As orientações fornecidas apresentam cenários
                    prováveis, mas cada caso possui particularidades que podem alterar os
                    resultados.
                  </p>
                  <p>
                    O usuário é responsável por validar todas as informações recebidas com um
                    advogado antes de tomar decisões jurídicas importantes.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  3. Uso Adequado do Serviço
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>Ao utilizar este site, você se compromete a:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Fornecer informações verdadeiras e precisas sobre seu caso</li>
                    <li>Não utilizar o serviço para fins ilícitos ou ilegais</li>
                    <li>
                      Não compartilhar informações de terceiros sem autorização expressa
                    </li>
                    <li>
                      Respeitar os direitos autorais e propriedade intelectual do conteúdo do
                      site
                    </li>
                    <li>
                      Não tentar burlar sistemas de segurança ou acessar áreas restritas
                    </li>
                  </ul>
                  <p>
                    O uso inadequado pode resultar na suspensão do acesso aos serviços e, em
                    casos graves, em medidas legais cabíveis.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  4. Situações de Urgência
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Em casos que envolvem <strong>urgência, violência, ameaças, risco à vida ou
                    prazos legais expirando</strong>, o Chat IA orientará a procurar atendimento
                    humano imediato.
                  </p>
                  <p>
                    <strong>Não utilize apenas o Chat IA em situações emergenciais.</strong>{' '}
                    Procure imediatamente um advogado, autoridades competentes (polícia,
                    Ministério Público) ou órgãos de proteção (defensorias, delegacias
                    especializadas).
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  5. Propriedade Intelectual
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Todo o conteúdo deste site, incluindo textos, imagens, design, logotipos e
                    código, é protegido por direitos autorais e pertence a "Atendimento Jurídico
                    Inteligente" ou seus licenciadores.
                  </p>
                  <p>
                    É proibida a reprodução, distribuição ou uso comercial do conteúdo sem
                    autorização prévia por escrito.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  6. Disponibilidade do Serviço
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Nos esforçamos para manter o site e o Chat IA sempre disponíveis, mas{' '}
                    <strong>não garantimos disponibilidade ininterrupta</strong>. Podemos
                    realizar manutenções, atualizações ou enfrentar problemas técnicos que
                    temporariamente impossibilitem o acesso.
                  </p>
                  <p>
                    Não nos responsabilizamos por prejuízos decorrentes de indisponibilidade
                    temporária dos serviços.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  7. Modificações nos Termos
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Reservamo-nos o direito de modificar estes Termos de Uso a qualquer momento.
                    Alterações entrarão em vigor imediatamente após publicação no site.
                  </p>
                  <p>
                    Recomendamos revisar periodicamente esta página para estar ciente de
                    eventuais mudanças.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  8. Lei Aplicável e Foro
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Estes Termos de Uso são regidos pelas leis da República Federativa do
                    Brasil. Quaisquer disputas decorrentes destes termos serão resolvidas no
                    foro da Comarca de São Paulo, SP, com exclusão de qualquer outro, por mais
                    privilegiado que seja.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  9. Contato
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Para dúvidas, sugestões ou reclamações sobre estes Termos de Uso, entre em
                    contato:
                  </p>
                  <ul className="list-none space-y-1">
                    <li>
                      <strong>E-mail:</strong> contato@exemplo.com.br
                    </li>
                    <li>
                      <strong>Telefone:</strong> (11) 9999-9999
                    </li>
                    <li>
                      <strong>Endereço:</strong> Av. Exemplo, 1234 - Centro, São Paulo - SP
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="card bg-blue-50 mt-12">
              <p className="text-gray-700 text-sm leading-relaxed">
                <strong>Última atualização:</strong> Janeiro de 2026. Ao utilizar este site,
                você declara ter lido, compreendido e concordado com todos os termos descritos
                acima.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
