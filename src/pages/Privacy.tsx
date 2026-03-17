import { Shield, Lock, Eye, FileText, Mail } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="pt-16 md:pt-20">
      <section className="bg-gradient-to-b from-[var(--gray-50)] to-white py-12">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--navy)] text-white mb-6">
              <Shield className="w-8 h-8" />
            </div>
            <h1 className="text-[var(--navy)] mb-4">Política de Privacidade</h1>
            <p className="text-gray-600">
              Última atualização: Janeiro de 2026 | Conforme LGPD (Lei 13.709/2018)
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="card bg-blue-50 border-l-4 border-blue-500 mb-8">
              <div className="flex items-start gap-4">
                <Lock className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-[var(--navy)] mb-2">
                    Seu compromisso com a privacidade
                  </h3>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    Levamos sua privacidade a sério. Esta política explica como coletamos,
                    usamos, armazenamos e protegemos suas informações pessoais, em total
                    conformidade com a Lei Geral de Proteção de Dados (LGPD).
                  </p>
                </div>
              </div>
            </div>

            <div className="prose max-w-none space-y-8">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  1. Quem é o Controlador dos Dados
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    <strong>Razão Social:</strong> [Nome completo do escritório / empresa]
                    <br />
                    <strong>CNPJ:</strong> [XX.XXX.XXX/XXXX-XX]
                    <br />
                    <strong>Endereço:</strong> Av. Exemplo, 1234 - Centro, São Paulo - SP
                    <br />
                    <strong>E-mail para privacidade:</strong> privacidade@exemplo.com.br
                    <br />
                    <strong>DPO (Encarregado de Dados):</strong> [Nome do responsável]
                  </p>
                  <p>
                    O controlador é responsável por tomar decisões sobre o tratamento dos seus
                    dados pessoais e garantir que isso seja feito de forma legal, transparente e
                    segura.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  2. Quais Dados Coletamos
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>Coletamos as seguintes categorias de dados pessoais:</p>

                  <div className="card bg-gray-50">
                    <h4 className="font-semibold text-[var(--navy)] mb-2">
                      Dados fornecidos por você:
                    </h4>
                    <ul className="list-disc pl-6 space-y-1 text-sm">
                      <li>Nome completo</li>
                      <li>E-mail</li>
                      <li>Número de telefone/WhatsApp</li>
                      <li>
                        Descrição do caso jurídico (informações que você compartilha no Chat IA
                        ou formulários)
                      </li>
                      <li>Área jurídica do interesse</li>
                    </ul>
                  </div>

                  <div className="card bg-gray-50">
                    <h4 className="font-semibold text-[var(--navy)] mb-2">
                      Dados coletados automaticamente:
                    </h4>
                    <ul className="list-disc pl-6 space-y-1 text-sm">
                      <li>
                        Endereço IP, tipo de navegador, sistema operacional (dados técnicos)
                      </li>
                      <li>Cookies e identificadores de sessão (para melhorar sua experiência)</li>
                      <li>Páginas visitadas, tempo de navegação e origem do acesso</li>
                    </ul>
                  </div>

                  <p>
                    <strong>Importante:</strong> Não solicitamos dados sensíveis como CPF
                    completo, RG, dados bancários ou informações médicas detalhadas através do
                    site. Esses dados, se necessários, serão solicitados apenas em atendimento
                    formal e com consentimento específico.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  3. Como Usamos Seus Dados
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>Utilizamos seus dados pessoais exclusivamente para as seguintes finalidades:</p>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-blue)] text-white flex items-center justify-center text-sm font-bold">
                        1
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">
                          Prestação do serviço de Chat IA
                        </h4>
                        <p className="text-sm">
                          Analisar seu caso e fornecer orientações jurídicas iniciais, sugestões
                          de documentos e próximos passos.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-blue)] text-white flex items-center justify-center text-sm font-bold">
                        2
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">
                          Agendamento de consultas
                        </h4>
                        <p className="text-sm">
                          Entrar em contato para confirmar horários e prestar atendimento
                          jurídico formal.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-blue)] text-white flex items-center justify-center text-sm font-bold">
                        3
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">
                          Melhoria dos serviços
                        </h4>
                        <p className="text-sm">
                          Analisar padrões de uso (de forma agregada e anônima) para aprimorar o
                          Chat IA e a experiência do usuário.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-blue)] text-white flex items-center justify-center text-sm font-bold">
                        4
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--navy)] mb-1">
                          Comunicação institucional
                        </h4>
                        <p className="text-sm">
                          Enviar atualizações sobre seu caso, lembretes de agendamento e
                          informações relevantes (apenas quando necessário).
                        </p>
                      </div>
                    </div>
                  </div>

                  <p>
                    <strong>Base legal (LGPD):</strong> Consentimento explícito do usuário,
                    execução de contrato e legítimo interesse para melhoria dos serviços.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  4. Compartilhamento de Dados
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    <strong>Não vendemos, alugamos ou compartilhamos seus dados pessoais com
                    terceiros para fins comerciais ou de marketing.</strong>
                  </p>
                  <p>Seus dados podem ser compartilhados apenas nas seguintes situações:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      <strong>Com prestadores de serviços essenciais:</strong> hospedagem do
                      site, ferramentas de e-mail, processamento de pagamentos (quando
                      aplicável), sempre sob contratos de confidencialidade.
                    </li>
                    <li>
                      <strong>Por determinação legal:</strong> quando exigido por ordem judicial,
                      autoridades competentes ou cumprimento de obrigações legais.
                    </li>
                    <li>
                      <strong>Com seu consentimento explícito:</strong> em situações específicas
                      onde você autoriza o compartilhamento.
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  5. Armazenamento e Segurança
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    <strong>Tempo de retenção:</strong> Armazenamos seus dados pelo tempo
                    necessário para cumprir as finalidades descritas ou conforme exigido por lei.
                    Após esse período, os dados são anonimizados ou eliminados de forma segura.
                  </p>
                  <p>
                    <strong>Medidas de segurança:</strong> Implementamos medidas técnicas e
                    organizacionais para proteger seus dados:
                  </p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Criptografia de dados em trânsito (HTTPS/SSL)</li>
                    <li>Acesso restrito a dados pessoais (apenas pessoal autorizado)</li>
                    <li>Monitoramento de segurança e backups regulares</li>
                    <li>Política de senhas fortes e autenticação</li>
                  </ul>
                  <p>
                    Apesar de todos os esforços, nenhum sistema é 100% seguro. Encorajamos você a
                    também proteger suas credenciais e não compartilhar informações sensíveis por
                    canais inseguros.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  6. Seus Direitos (LGPD)
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>Você tem os seguintes direitos sobre seus dados pessoais:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card bg-gray-50">
                      <h4 className="font-semibold text-[var(--navy)] mb-2 flex items-center gap-2">
                        <Eye className="w-5 h-5 text-[var(--accent-blue)]" />
                        Acesso
                      </h4>
                      <p className="text-sm">
                        Confirmar se tratamos seus dados e solicitar uma cópia deles.
                      </p>
                    </div>
                    <div className="card bg-gray-50">
                      <h4 className="font-semibold text-[var(--navy)] mb-2 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[var(--accent-blue)]" />
                        Correção
                      </h4>
                      <p className="text-sm">
                        Corrigir dados incompletos, inexatos ou desatualizados.
                      </p>
                    </div>
                    <div className="card bg-gray-50">
                      <h4 className="font-semibold text-[var(--navy)] mb-2 flex items-center gap-2">
                        <Lock className="w-5 h-5 text-[var(--accent-blue)]" />
                        Eliminação
                      </h4>
                      <p className="text-sm">
                        Solicitar a exclusão dos seus dados (exceto quando houver obrigação
                        legal).
                      </p>
                    </div>
                    <div className="card bg-gray-50">
                      <h4 className="font-semibold text-[var(--navy)] mb-2 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-[var(--accent-blue)]" />
                        Revogação
                      </h4>
                      <p className="text-sm">
                        Revogar consentimento a qualquer momento (pode limitar acesso aos
                        serviços).
                      </p>
                    </div>
                  </div>
                  <p>
                    Para exercer seus direitos, entre em contato com nosso DPO através do e-mail{' '}
                    <strong>privacidade@exemplo.com.br</strong>. Responderemos em até 15 dias
                    úteis.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  7. Cookies
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Utilizamos cookies essenciais para o funcionamento do site e cookies
                    analíticos (anônimos) para entender como você usa o site e melhorar sua
                    experiência.
                  </p>
                  <p>
                    Você pode configurar seu navegador para bloquear cookies, mas isso pode
                    afetar a funcionalidade do site (ex: não conseguir usar o Chat IA).
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  8. Alterações nesta Política
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Podemos atualizar esta Política de Privacidade periodicamente para refletir
                    mudanças em nossas práticas ou na legislação. A versão atualizada será
                    publicada nesta página com a nova data de atualização.
                  </p>
                  <p>
                    Recomendamos que você revise esta política regularmente para estar informado
                    sobre como protegemos seus dados.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[var(--navy)] mb-4">
                  9. Contato e Reclamações
                </h2>
                <div className="text-gray-700 leading-relaxed space-y-3">
                  <p>
                    Se você tiver dúvidas, preocupações ou desejar exercer seus direitos, entre
                    em contato:
                  </p>
                  <div className="card bg-blue-50">
                    <div className="flex items-start gap-4">
                      <Mail className="w-6 h-6 text-[var(--accent-blue)] flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-sm space-y-1">
                          <strong>E-mail do DPO:</strong> privacidade@exemplo.com.br
                          <br />
                          <strong>E-mail geral:</strong> contato@exemplo.com.br
                          <br />
                          <strong>Telefone:</strong> (11) 9999-9999
                          <br />
                          <strong>Endereço:</strong> Av. Exemplo, 1234 - Centro, São Paulo - SP
                        </p>
                      </div>
                    </div>
                  </div>
                  <p>
                    Se não ficar satisfeito com nossa resposta, você também pode registrar uma
                    reclamação junto à{' '}
                    <strong>
                      Autoridade Nacional de Proteção de Dados (ANPD)
                    </strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="card bg-green-50 mt-12">
              <p className="text-gray-700 text-sm leading-relaxed">
                <strong>Compromisso:</strong> Respeitamos sua privacidade e estamos comprometidos
                em proteger seus dados pessoais. Esta política está em total conformidade com a
                Lei Geral de Proteção de Dados (LGPD - Lei 13.709/2018).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
