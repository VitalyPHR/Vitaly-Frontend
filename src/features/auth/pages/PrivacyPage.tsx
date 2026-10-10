import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { Button } from '@/components/ui/Button';

export function PrivacyPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      window.close();
    }
  };

  return (
    <div className="min-h-screen bg-surface-bg text-text-main font-sans selection:bg-vitaly-primary selection:text-white">
      {/* Cabeçalho Fixo / Superior */}
      <header className="sticky top-0 z-20 bg-surface-card/80 backdrop-blur-md border-b border-border-subtle px-4 sm:px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="p-2 rounded-lg hover:bg-surface-bg text-text-muted hover:text-text-main transition cursor-pointer"
              aria-label="Voltar"
              title="Voltar"
            >
              ← Voltar
            </button>
            <span className="h-4 w-px bg-border-subtle hidden sm:inline-block" />
            <h1 className="text-base sm:text-lg font-bold text-vitaly-primary truncate">
              Política de Privacidade — VITALY
            </h1>
          </div>
          <span className="text-xs text-text-muted font-medium shrink-0">
            v1.4 (28/08/2026)
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 leading-relaxed">
        {/* Cabeçalho do Documento */}
        <div className="mb-10 pb-6 border-b border-border-subtle">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-text-main tracking-tight mb-3">
            POLÍTICA DE PRIVACIDADE — VITALY
          </h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-text-muted">
            <p><strong>Versão:</strong> 1.4</p>
            <p><strong>Última atualização:</strong> 28 de agosto de 2026</p>
          </div>
        </div>

        {/* Introdução */}
        <div className="space-y-4 mb-10 text-sm sm:text-base text-text-main/90">
          <p>
            Esta Política de Privacidade descreve como a Plataforma VITALY
            ("VITALY" ou "Plataforma"), gerida pela equipe Health Track,
            coleta, utiliza, armazena, compartilha e protege dados pessoais
            e dados pessoais sensíveis de seus Usuários.
          </p>
          <p>
            O tratamento de dados pessoais realizado pelo VITALY observará
            a legislação brasileira aplicável, especialmente a Lei nº
            13.709/2018 — Lei Geral de Proteção de Dados Pessoais (LGPD),
            o Marco Civil da Internet (Lei nº 12.965/2014), o Código de
            Defesa do Consumidor (Lei nº 8.078/1990) e demais normas
            aplicáveis.
          </p>
          <p>
            Esta Política deve ser lida em conjunto com os Termos e
            Condições Gerais de Uso e Serviço do VITALY.
          </p>
        </div>

        {/* Seções da Política de Privacidade */}
        <div className="space-y-10 text-sm sm:text-base text-text-main/90">
          {/* 1. CONTROLADOR */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              1. CONTROLADOR, OPERADORES E ENCARREGADO PELO TRATAMENTO DE DADOS
            </h2>
            <p>
              <strong>Controlador dos Dados:</strong> Equipe VITALY (Health Track).
            </p>
            <p>
              O VITALY poderá contratar fornecedores e prestadores de serviços
              para realizar determinadas operações de tratamento de dados
              pessoais em seu nome. Quando esses terceiros atuarem na condição
              de operadores, deverão seguir as instruções aplicáveis do VITALY
              e observar as obrigações legais, contratuais e de segurança
              pertinentes.
            </p>
            <div>
              <p className="font-semibold mb-2">Entre os possíveis operadores e fornecedores encontram-se serviços de:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                <li>hospedagem;</li>
                <li>armazenamento;</li>
                <li>banco de dados;</li>
                <li>infraestrutura em nuvem;</li>
                <li>autenticação;</li>
                <li>envio de comunicações;</li>
                <li>processamento de IA;</li>
                <li>OCR;</li>
                <li>monitoramento e segurança;</li>
                <li>integração com dispositivos e APIs.</li>
              </ul>
            </div>
            <p>
              A utilização de determinado fornecedor dependerá da arquitetura
              e das funcionalidades efetivamente disponibilizadas em cada
              versão da Plataforma.
            </p>
            <p>
              <strong>Encarregado pelo Tratamento de Dados Pessoais:</strong>{' '}
              pessoa ou estrutura formalmente designada pelo Controlador para
              exercer as atribuições previstas na legislação aplicável.
            </p>
            <div className="p-4 rounded-xl bg-surface-card border border-border-subtle space-y-2 text-sm">
              <p><strong>Canal de Privacidade:</strong>{' '}
                <a href="mailto:dpo@vitaly.com.br" className="text-vitaly-primary underline">dpo@vitaly.com.br</a>
              </p>
              <p><strong>Suporte Geral:</strong>{' '}
                <a href="mailto:suporte@vitaly.com.br" className="text-vitaly-primary underline">suporte@vitaly.com.br</a>
              </p>
            </div>
            <p>
              O Encarregado atua como canal de comunicação entre o Controlador,
              os Titulares dos Dados e a Autoridade Nacional de Proteção de
              Dados (ANPD), nos termos da legislação e regulamentação aplicáveis.
            </p>
            <p>
              Quando a estrutura do projeto estiver em fase acadêmica ou de
              desenvolvimento, a identificação nominal do responsável pelo
              canal de privacidade poderá ser realizada nos documentos
              institucionais correspondentes, conforme a designação
              efetivamente realizada pelo Controlador.
            </p>
          </section>

          {/* 2. PRINCÍPIOS */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              2. PRINCÍPIOS DE PROTEÇÃO DE DADOS
            </h2>
            <p>
              O tratamento de dados pessoais realizado pelo VITALY observará,
              conforme aplicável, os princípios previstos na LGPD, incluindo:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>a) finalidade;</li>
              <li>b) adequação;</li>
              <li>c) necessidade;</li>
              <li>d) livre acesso;</li>
              <li>e) qualidade dos dados;</li>
              <li>f) transparência;</li>
              <li>g) segurança;</li>
              <li>h) prevenção;</li>
              <li>i) não discriminação;</li>
              <li>j) responsabilização e prestação de contas.</li>
            </ul>
            <p>
              O VITALY buscará incorporar esses princípios ao desenvolvimento
              e à operação da Plataforma, priorizando a coleta mínima
              necessária, controles de acesso, transparência, segurança e
              autonomia do Usuário sobre suas informações.
            </p>
          </section>

          {/* 3. DADOS COLETADOS */}
          <section className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              3. DADOS PESSOAIS COLETADOS E MINIMIZAÇÃO
            </h2>
            <p>
              O VITALY busca coletar somente os dados necessários para fornecer
              suas funcionalidades e cumprir as finalidades informadas nesta
              Política.
            </p>

            <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-vitaly-primary/30">
              <div>
                <h3 className="font-semibold text-text-main">3.1. Dados Cadastrais e de Identificação</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">Podem ser coletados:</p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>nome completo;</li>
                  <li>endereço de e-mail;</li>
                  <li>data de nascimento;</li>
                  <li>telefone;</li>
                  <li>informações necessárias para autenticação;</li>
                  <li>endereço IP;</li>
                  <li>registros relacionados à conta e ao acesso à Plataforma.</li>
                </ul>
                <p className="text-sm text-text-muted mt-2">
                  As credenciais de acesso deverão ser armazenadas utilizando
                  mecanismos de proteção adequados, incluindo técnicas de
                  proteção de senhas compatíveis com boas práticas de segurança.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">3.2. Dados Pessoais Sensíveis de Saúde</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">
                  Dependendo das funcionalidades utilizadas, o VITALY poderá tratar:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>histórico e informações de saúde fornecidas pelo Usuário;</li>
                  <li>doenças e condições de saúde informadas;</li>
                  <li>alergias;</li>
                  <li>tipo sanguíneo;</li>
                  <li>contatos de emergência;</li>
                  <li>tratamentos em andamento;</li>
                  <li>medicamentos, dosagens e horários;</li>
                  <li>imagens de receitas médicas enviadas para processamento por OCR;</li>
                  <li>informações inseridas em conversas com recursos de IA;</li>
                  <li>dados de peso, altura, pressão arterial e frequência cardíaca;</li>
                  <li>informações provenientes de dispositivos vestíveis compatíveis, quando autorizadas.</li>
                </ul>
                <p className="text-sm text-text-muted mt-2">
                  A coleta e utilização desses dados serão limitadas às
                  finalidades específicas informadas ao Usuário.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">3.3. Dados de Crianças e Adolescentes</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">
                  Quando o VITALY for utilizado para gerenciamento de informações
                  de Dependentes menores de idade, serão coletados apenas os
                  dados necessários às funcionalidades utilizadas. Podem incluir:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>a) nome completo;</li>
                  <li>b) data de nascimento;</li>
                  <li>c) alergias conhecidas;</li>
                  <li>d) medicamentos em uso;</li>
                  <li>e) condições de saúde relevantes;</li>
                  <li>f) informações do responsável legal;</li>
                  <li>g) outras informações estritamente necessárias para determinada funcionalidade.</li>
                </ul>
                <p className="text-sm text-text-muted mt-2">
                  O tratamento de dados de crianças e adolescentes observará
                  seu melhor interesse e as disposições específicas da
                  legislação aplicável. Quando o tratamento depender de
                  consentimento, este será solicitado de forma específica e
                  destacada ao responsável legal.
                </p>
                <p className="text-sm text-text-muted mt-2">
                  O responsável que cadastrar ou administrar dados de um
                  Dependente declara possuir autorização, representação ou
                  responsabilidade legal suficiente para realizar essa operação.
                </p>
                <p className="text-sm text-text-muted mt-2">
                  O VITALY não realizará coleta de dados de menores para fins
                  incompatíveis com as finalidades informadas ou com seu
                  melhor interesse.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">3.4. Dados de Dispositivo e Navegação</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">
                  Podem ser coletadas informações técnicas necessárias ao
                  funcionamento, segurança e melhoria da Plataforma, incluindo:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>tipo de dispositivo;</li>
                  <li>sistema operacional;</li>
                  <li>navegador;</li>
                  <li>endereço IP;</li>
                  <li>data e hora de acesso;</li>
                  <li>registros de interação;</li>
                  <li>informações de sessão;</li>
                  <li>registros de erros e eventos de segurança.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">3.5. Geolocalização e Wearables</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">
                  Quando o Usuário autorizar funcionalidades que dependam
                  desses dados, o VITALY poderá tratar:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>localização aproximada ou precisa para funcionalidades de emergência;</li>
                  <li>dados de movimento;</li>
                  <li>aceleração;</li>
                  <li>eventos provenientes de dispositivos vestíveis compatíveis;</li>
                  <li>dados relacionados à saúde obtidos de dispositivos vestíveis, quando autorizados.</li>
                </ul>
                <p className="text-sm text-text-muted mt-2">
                  Os dados provenientes de wearables não serão classificados
                  automaticamente como dados biométricos. Sua classificação
                  dependerá da natureza concreta do dado tratado e da
                  finalidade de seu uso.
                </p>
              </div>
            </div>
          </section>

          {/* 4. FINALIDADES E BASES LEGAIS */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              4. FINALIDADES E BASES LEGAIS DO TRATAMENTO
            </h2>
            <p>
              As bases legais utilizadas pelo VITALY dependerão da finalidade
              e da categoria de dados tratados.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-surface-card border-b border-border-subtle">
                    <th className="text-left p-3 font-semibold">Finalidade</th>
                    <th className="text-left p-3 font-semibold">Dados utilizados</th>
                    <th className="text-left p-3 font-semibold">Base legal aplicável</th>
                  </tr>
                </thead>
                <tbody className="text-text-muted">
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Gestão do prontuário pessoal</td>
                    <td className="p-3">Dados cadastrais e sensíveis de saúde</td>
                    <td className="p-3">Hipóteses do art. 11 da LGPD, incluindo consentimento</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Digitalização de receitas (OCR)</td>
                    <td className="p-3">Imagens de receitas</td>
                    <td className="p-3">Hipótese legal aplicável ao tratamento de dados sensíveis</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Triagem por IA</td>
                    <td className="p-3">Sintomas e informações fornecidas</td>
                    <td className="p-3">Hipótese legal aplicável, inclusive consentimento</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Emergência e QR Code</td>
                    <td className="p-3">Alergias, medicamentos, contatos</td>
                    <td className="p-3">Hipótese legal aplicável, inclusive consentimento</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Geolocalização para SOS</td>
                    <td className="p-3">Dados de localização</td>
                    <td className="p-3">Consentimento ou outra hipótese legal</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Detecção de quedas</td>
                    <td className="p-3">Dados de sensores e wearables</td>
                    <td className="p-3">Consentimento ou outra hipótese legal</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Gestão de Dependentes</td>
                    <td className="p-3">Dados do Dependente e responsável</td>
                    <td className="p-3">Art. 14 da LGPD (melhor interesse)</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Segurança e prevenção de fraude</td>
                    <td className="p-3">IP, logs e dados técnicos</td>
                    <td className="p-3">Legítimo interesse quando cabível</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Obrigação legal ou regulatória</td>
                    <td className="p-3">Dados e registros necessários</td>
                    <td className="p-3">Obrigação legal ou regulatória</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Exercício regular de direitos</td>
                    <td className="p-3">Dados e registros necessários</td>
                    <td className="p-3">Exercício regular de direitos</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Comunicações promocionais</td>
                    <td className="p-3">Nome, e-mail e preferências</td>
                    <td className="p-3">Consentimento, quando exigido</td>
                  </tr>
                  <tr>
                    <td className="p-3">Prestação dos serviços contratados</td>
                    <td className="p-3">Dados necessários à execução</td>
                    <td className="p-3">Execução de contrato (dados não sensíveis)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-text-muted">
              O VITALY não utilizará a execução de contrato como fundamento
              para tratamento de dados pessoais sensíveis quando a hipótese
              legal aplicável estiver sujeita ao art. 11 da LGPD.
            </p>
            <p className="text-sm text-text-muted">
              A base legal será analisada de acordo com a finalidade concreta
              do tratamento.
            </p>
          </section>

          {/* 5. MAPA DE TRATAMENTO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              5. MAPA DE TRATAMENTO DE DADOS
            </h2>
            <p>
              Para facilitar a compreensão pelo Usuário, o VITALY adota o
              seguinte resumo das principais operações de tratamento:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-surface-card border-b border-border-subtle">
                    <th className="text-left p-3 font-semibold">Categoria</th>
                    <th className="text-left p-3 font-semibold">Finalidade principal</th>
                    <th className="text-left p-3 font-semibold">Critério de retenção</th>
                  </tr>
                </thead>
                <tbody className="text-text-muted">
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados cadastrais</td>
                    <td className="p-3">Criação e manutenção da conta</td>
                    <td className="p-3">Enquanto a conta estiver ativa</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados de saúde</td>
                    <td className="p-3">Gestão das informações de saúde</td>
                    <td className="p-3">Enquanto houver fundamento legal</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Medicamentos e alergias</td>
                    <td className="p-3">Gestão farmacológica e emergência</td>
                    <td className="p-3">Enquanto necessários</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Receitas médicas</td>
                    <td className="p-3">OCR e organização</td>
                    <td className="p-3">Pelo período necessário</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Informações de IA</td>
                    <td className="p-3">Triagem e assistência</td>
                    <td className="p-3">Pelo período necessário</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Geolocalização</td>
                    <td className="p-3">SOS e emergência</td>
                    <td className="p-3">Pelo período necessário</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados de wearables</td>
                    <td className="p-3">Detecção de eventos</td>
                    <td className="p-3">Conforme configuração</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">IP e logs</td>
                    <td className="p-3">Segurança e auditoria</td>
                    <td className="p-3">Conforme legislação</td>
                  </tr>
                  <tr>
                    <td className="p-3">Dados de marketing</td>
                    <td className="p-3">Comunicação promocional</td>
                    <td className="p-3">Enquanto houver base legal</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-text-muted">
              Esse quadro possui caráter resumido. Em caso de conflito entre
              esta tabela e uma disposição específica desta Política,
              prevalecerá a disposição específica.
            </p>
          </section>

          {/* 6. USO DE IA */}
          <section className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              6. USO DE INTELIGÊNCIA ARTIFICIAL (IA)
            </h2>
            <p>
              O VITALY utiliza recursos de Inteligência Artificial para
              funcionalidades específicas, incluindo:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>a) triagem informativa de sintomas;</li>
              <li>b) extração de informações de receitas médicas por OCR;</li>
              <li>c) organização e interpretação auxiliar de informações;</li>
              <li>d) tradução de termos médicos para linguagem mais acessível.</li>
            </ul>
            <div>
              <h3 className="font-semibold text-text-main mb-2">6.1. Limitações</h3>
              <p>A Inteligência Artificial do VITALY:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted mt-2">
                <li>não realiza diagnóstico médico oficial;</li>
                <li>não prescreve medicamentos;</li>
                <li>não substitui profissionais de saúde;</li>
                <li>pode apresentar erros, omissões ou interpretações incorretas;</li>
                <li>não deve ser utilizada isoladamente para decisões médicas relevantes.</li>
              </ul>
              <p className="text-sm text-text-muted mt-2">
                O Usuário deve conferir informações críticas com fontes
                confiáveis e profissionais de saúde habilitados.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-text-main mb-2">6.2. Processamento por Fornecedores Tecnológicos</h3>
              <p className="text-sm">
                Quando necessário para o funcionamento de determinada
                funcionalidade, os dados poderão ser processados por
                fornecedores tecnológicos que atuem em nome do VITALY.
              </p>
              <p className="text-sm mt-2">
                O VITALY não autoriza o uso dos dados de saúde do Usuário
                para finalidades próprias do fornecedor que sejam
                incompatíveis com as finalidades informadas.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-text-main mb-2">6.3. Decisões Automatizadas</h3>
              <p className="text-sm">
                Os recursos de IA do VITALY possuem finalidade auxiliar e
                informativa. Quando houver tratamento automatizado capaz de
                produzir decisões que afetem os interesses do titular, serão
                observados os direitos previstos na LGPD.
              </p>
            </div>
          </section>

          {/* 7. COMPARTILHAMENTO */}
          <section className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              7. COMPARTILHAMENTO DE DADOS E QR CODE DE EMERGÊNCIA
            </h2>
            <p className="font-semibold text-vitaly-primary">O VITALY não vende dados pessoais.</p>
            <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-vitaly-primary/30">
              <div>
                <h3 className="font-semibold">7.1. Provedores de Infraestrutura e Tecnologia</h3>
                <p className="text-sm text-text-muted mt-1">
                  Dados poderão ser compartilhados com fornecedores que prestem
                  serviços necessários ao funcionamento da Plataforma.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">7.2. Cuidadores e Familiares Autorizados</h3>
                <p className="text-sm text-text-muted mt-1">
                  Dados poderão ser compartilhados com pessoas autorizadas pelo
                  Usuário através da funcionalidade de Cuidado Compartilhado.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">7.3. Autoridades Públicas</h3>
                <p className="text-sm text-text-muted mt-1">
                  Os dados poderão ser disponibilizados quando houver obrigação
                  legal, ordem judicial ou requisição de autoridade competente.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">7.4. QR Code de Emergência</h3>
                <p className="text-sm text-text-muted mt-1">
                  Ao ativar o QR Code de Emergência, o Usuário reconhece que as
                  informações selecionadas poderão ser acessadas por terceiros
                  que obtenham acesso ao QR Code.
                </p>
                <div className="mt-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/30">
                  <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">
                    O Usuário NÃO deverá utilizar o QR Code para disponibilizar:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                    <li>senhas;</li>
                    <li>dados de autenticação;</li>
                    <li>informações financeiras;</li>
                    <li>documentos pessoais completos;</li>
                    <li>endereço residencial, salvo quando estritamente necessário;</li>
                    <li>histórico médico completo;</li>
                    <li>informações que não sejam relevantes para emergência.</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 8. TRANSFERÊNCIA INTERNACIONAL */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              8. TRANSFERÊNCIA INTERNACIONAL DE DADOS
            </h2>
            <p>
              Alguns fornecedores tecnológicos utilizados pelo VITALY poderão
              realizar tratamento de dados pessoais fora do território brasileiro.
            </p>
            <p>
              Quando houver transferência internacional, o VITALY observará a
              LGPD e o Regulamento de Transferência Internacional de Dados da
              ANPD, utilizando mecanismo válido conforme aplicável.
            </p>
          </section>

          {/* 9. RETENÇÃO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              9. RETENÇÃO E ELIMINAÇÃO DOS DADOS
            </h2>
            <p>
              O VITALY conservará os dados pessoais somente pelo período
              necessário para cumprir as finalidades informadas ou enquanto
              houver fundamento legal que autorize sua conservação.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-surface-card border-b border-border-subtle">
                    <th className="text-left p-3 font-semibold">Tipo de dado</th>
                    <th className="text-left p-3 font-semibold">Critério de retenção</th>
                  </tr>
                </thead>
                <tbody className="text-text-muted">
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados de marketing</td>
                    <td className="p-3">Enquanto houver consentimento</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados de OCR e IA</td>
                    <td className="p-3">Pelo período necessário à finalidade</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Registros de consentimento</td>
                    <td className="p-3">Pelo período necessário à comprovação</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Informações de saúde</td>
                    <td className="p-3">Enquanto houver fundamento legal</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Logs de acesso</td>
                    <td className="p-3">Conforme Marco Civil da Internet</td>
                  </tr>
                  <tr className="border-b border-border-subtle/50">
                    <td className="p-3">Dados cadastrais</td>
                    <td className="p-3">Enquanto a conta estiver ativa</td>
                  </tr>
                  <tr>
                    <td className="p-3">Registros de incidentes</td>
                    <td className="p-3">Conforme legislação aplicável</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-text-muted">
              O VITALY não adota um prazo geral de 20 anos para todos os
              registros de saúde. Eventuais prazos específicos decorrentes de
              legislação ou regulamentação aplicável serão observados caso a caso.
            </p>
          </section>

          {/* 10. DIREITOS DO TITULAR */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              10. DIREITOS DO TITULAR, REVOGAÇÃO E FORMA DE EXERCÍCIO
            </h2>
            <p>
              Nos termos da LGPD, o titular poderá exercer direitos como:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>a) confirmação da existência de tratamento;</li>
              <li>b) acesso aos dados;</li>
              <li>c) correção de dados;</li>
              <li>d) anonimização, bloqueio ou eliminação;</li>
              <li>e) portabilidade, quando aplicável;</li>
              <li>f) informação sobre compartilhamentos;</li>
              <li>g) informação sobre consequências de não fornecer consentimento;</li>
              <li>h) revogação do consentimento;</li>
              <li>i) eliminação de dados tratados com base no consentimento;</li>
              <li>j) revisão de decisões automatizadas;</li>
              <li>k) oposição ao tratamento;</li>
              <li>l) peticionamento perante a ANPD;</li>
              <li>m) demais direitos previstos na legislação.</li>
            </ul>
            <div className="mt-4 p-4 rounded-xl bg-surface-card border border-border-subtle">
              <p className="text-sm font-semibold mb-2">Prazos de Atendimento:</p>
              <p className="text-sm text-text-muted">
                Resposta imediata em formato simplificado ou declaração
                completa em até 15 (quinze) dias, conforme aplicável.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-card border border-border-subtle">
              <p className="text-sm font-semibold mb-2">Formato de Entrega:</p>
              <p className="text-sm text-text-muted">
                PDF, CSV ou JSON, conforme preferência e viabilidade técnica.
              </p>
            </div>
          </section>

          {/* 11. SEGURANÇA */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              11. SEGURANÇA DA INFORMAÇÃO E PRIVACIDADE DESDE A CONCEPÇÃO
            </h2>
            <p>
              O VITALY busca incorporar princípios de privacidade desde a
              concepção de suas funcionalidades, incluindo minimização,
              limitação de acesso, segurança, transparência e controle do Usuário.
            </p>
            <p>
              Entre as medidas que poderão ser utilizadas encontram-se:
              criptografia em trânsito, proteção de dados armazenados,
              controle de acesso (RBAC), autenticação adicional (2FA),
              monitoramento, gerenciamento de vulnerabilidades, backups,
              auditoria e treinamento da equipe.
            </p>
          </section>

          {/* 12. INCIDENTES */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              12. INCIDENTES DE SEGURANÇA
            </h2>
            <p>
              O VITALY manterá procedimentos para identificação, avaliação e
              tratamento de incidentes. Quando obrigatório, comunicará a ANPD
              e os titulares afetados nos prazos regulamentares.
            </p>
          </section>

          {/* 13. COOKIES */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              13. POLÍTICA DE COOKIES E TECNOLOGIAS SIMILARES
            </h2>
            <div className="space-y-2">
              <p><strong>13.1. Cookies Essenciais:</strong> Necessários para autenticação e segurança.</p>
              <p><strong>13.2. Cookies de Preferências:</strong> Memorizam escolhas do Usuário.</p>
              <p><strong>13.3. Cookies Analíticos:</strong> Utilizados apenas quando autorizados.</p>
              <p><strong>13.4. Cookies de Marketing:</strong> Utilizados apenas mediante consentimento prévio.</p>
            </div>
          </section>

          {/* 14. ALTERAÇÕES */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              14. ALTERAÇÕES NESTA POLÍTICA
            </h2>
            <p>
              O VITALY poderá atualizar esta Política para refletir alterações
              na legislação, regulamentações da ANPD, mudanças nas
              funcionalidades ou melhorias de segurança. Alterações relevantes
              serão comunicadas pelos canais adequados.
            </p>
            <p>
              A simples continuidade de uso da Plataforma não será utilizada
              como substituto de consentimento específico quando a legislação
              exigir manifestação expressa do titular.
            </p>
          </section>

          {/* 15. CONTATO */}
          <section className="space-y-4 bg-surface-card border border-border-subtle rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              15. CONTATO, CANAL DE PRIVACIDADE E ANPD
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
              <div className="p-4 rounded-xl bg-surface-bg border border-border-subtle">
                <strong className="block text-vitaly-primary mb-1">Canal de Privacidade (DPO)</strong>
                <a href="mailto:dpo@vitaly.com.br" className="text-vitaly-primary font-semibold hover:underline">
                  dpo@vitaly.com.br
                </a>
              </div>
              <div className="p-4 rounded-xl bg-surface-bg border border-border-subtle">
                <strong className="block text-vitaly-primary mb-1">Suporte Geral</strong>
                <a href="mailto:suporte@vitaly.com.br" className="text-vitaly-primary font-semibold hover:underline">
                  suporte@vitaly.com.br
                </a>
              </div>
            </div>
            <p className="text-sm text-text-muted">
              Caso o titular entenda que seus direitos não foram adequadamente
              atendidos, poderá utilizar os canais oficiais da ANPD e dos
              organismos de defesa do consumidor.
            </p>
          </section>

          {/* 16. GOVERNANÇA */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              16. PRIVACIDADE E GOVERNANÇA DO PROJETO
            </h2>
            <p>
              O VITALY busca manter práticas de governança compatíveis com a
              natureza dos dados tratados, incluindo registro das operações,
              avaliação de riscos, revisão de permissões, gestão de
              fornecedores e treinamento da equipe.
            </p>
          </section>

          {/* 17. VERSÃO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              17. VERSÃO E VIGÊNCIA
            </h2>
            <p>VITALY — Health Track</p>
            <p>Política de Privacidade: V1.4</p>
            <p>Última atualização: 28 de agosto de 2026</p>
            <p className="text-sm text-text-muted">
              Esta Política de Privacidade entra em vigor na data indicada
              acima e permanecerá válida enquanto não for substituída por
              versão posterior.
            </p>
          </section>
        </div>

        {/* Rodapé Interno do Documento */}
        <footer className="mt-12 pt-8 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <div>
            <p className="font-bold text-text-main">VITALY — Health Track</p>
            <p>Política de Privacidade: V1.4 | Data: 28 de agosto de 2026</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={handleBack} className="text-sm px-6">
              Entendido / Voltar
            </Button>
          </div>
        </footer>
      </main>
    </div>
  );
}