import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { Button } from '@/components/ui/Button';

export function TermsPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    // Se a página foi aberta numa nova aba, fecha a aba. Caso contrário, navega de volta.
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
              Termos de Uso — VITALY
            </h1>
          </div>
          <span className="text-xs text-text-muted font-medium shrink-0">
            v1.2 (28/08/2026)
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 leading-relaxed">
        {/* Cabeçalho do Documento */}
        <div className="mb-10 pb-6 border-b border-border-subtle">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-text-main tracking-tight mb-3">
            TERMOS E CONDIÇÕES GERAIS DE USO E SERVIÇO — VITALY
          </h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-text-muted">
            <p><strong>Versão:</strong> 1.2</p>
            <p><strong>Última atualização:</strong> 28 de agosto de 2026</p>
          </div>
        </div>

        {/* Introdução */}
        <div className="space-y-4 mb-10 text-sm sm:text-base text-text-main/90">
          <p className="font-semibold text-vitaly-primary">Seja bem-vindo ao VITALY.</p>
          <p>
            Estes Termos e Condições Gerais de Uso e Serviço ("Termos de Uso" ou "Termos") regem o acesso e a utilização da plataforma VITALY.
          </p>
          <p>
            Ao criar uma conta, utilizar o aplicativo móvel, a versão web ou integrar dispositivos vestíveis (wearables), o Usuário declara que leu, compreendeu e concorda com as disposições deste documento e com a Política de Privacidade do VITALY.
          </p>
          <p>
            O tratamento de dados pessoais realizado pelo VITALY observará a legislação aplicável, especialmente a Lei nº 13.709/2018 — Lei Geral de Proteção de Dados Pessoais (LGPD).
          </p>
        </div>

        {/* Seções de Termos */}
        <div className="space-y-10 text-sm sm:text-base text-text-main/90">
          {/* 1. DEFINIÇÕES GERAIS */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              1. DEFINIÇÕES GERAIS
            </h2>
            <p>Para os fins destes Termos, consideram-se as seguintes definições:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Plataforma VITALY:</strong> ecossistema de software composto por aplicativo móvel, portal web e serviços integrados voltados ao gerenciamento de informações pessoais de saúde (PHR — Personal Health Record).
              </li>
              <li>
                <strong>Usuário:</strong> pessoa física que realiza o cadastro e utiliza os serviços da Plataforma, observados os requisitos de idade e capacidade previstos nestes Termos.
              </li>
              <li>
                <strong>Dependente:</strong> pessoa física vinculada à conta do Usuário, cujas informações de saúde sejam gerenciadas pelo Usuário na qualidade de responsável legal, representante autorizado ou cuidador devidamente autorizado, conforme o caso.
              </li>
              <li>
                <strong>Dados Pessoais Sensíveis:</strong> dados pessoais relativos à saúde, histórico de tratamentos, exames, receitas, informações biométricas e demais dados classificados como sensíveis pela legislação aplicável.
              </li>
              <li>
                <strong>Recursos de Inteligência Artificial (IA):</strong> módulos automatizados utilizados para funções como extração de informações por OCR, organização de informações e suporte informativo à triagem de sintomas.
              </li>
              <li>
                <strong>QR Code de Emergência:</strong> recurso destinado à disponibilização de informações críticas de saúde previamente cadastradas pelo Usuário para consulta em situações de emergência, observadas as limitações técnicas descritas nestes Termos.
              </li>
              <li>
                <strong>Wearables:</strong> dispositivos vestíveis compatíveis com a Plataforma, tais como smartwatches e outros dispositivos capazes de fornecer informações ou eventos utilizados por determinadas funcionalidades do VITALY.
              </li>
            </ul>
          </section>

          {/* 2. ESCOPO DOS SERVIÇOS E FUNCIONALIDADES */}
          <section className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              2. ESCOPO DOS SERVIÇOS E FUNCIONALIDADES
            </h2>
            <p>
              O VITALY disponibiliza ferramentas destinadas à centralização, organização e consulta de informações pessoais de saúde, compreendendo, entre outras, as seguintes funcionalidades:
            </p>

            <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-vitaly-primary/30">
              <div>
                <h3 className="font-semibold text-text-main">2.1. Gestão Farmacológica</h3>
                <p className="text-sm text-text-muted mt-1">
                  Controle de tratamentos, alarmes de horários de medicação, acompanhamento de adesão, alertas de estoque e verificação automatizada de possíveis interações medicamentosas. As informações e alertas apresentados pela Plataforma possuem caráter auxiliar e informativo e não substituem avaliação de médico ou outro profissional de saúde habilitado.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">2.2. Assistência e Triagem via IA</h3>
                <p className="text-sm text-text-muted mt-1">
                  Leitura automatizada de receitas médicas por OCR e assistente virtual em formato de chat para auxílio na triagem de sintomas, organização de informações e tradução de termos técnicos. Os recursos de IA podem apresentar erros, omissões ou interpretações incorretas e não devem ser utilizados isoladamente para tomada de decisões médicas.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">2.3. Módulo de Emergência e Resgate</h3>
                <p className="text-sm text-text-muted mt-1">
                  Geração de QR Code contendo informações de emergência cadastradas pelo Usuário, inclusive com possibilidade de funcionamento offline conforme a arquitetura da funcionalidade. A Plataforma também poderá disponibilizar botão SOS, compartilhamento de geolocalização e integração com dispositivos compatíveis para detecção de quedas.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">2.4. Gestão de Cuidado Compartilhado</h3>
                <p className="text-sm text-text-muted mt-1">
                  Criação de perfis de cuidado para Dependentes, permitindo ao Usuário autorizado organizar informações e tratamentos, observadas as regras de acesso, privacidade e representação aplicáveis. A Plataforma poderá disponibilizar exportação de informações de saúde em arquivo PDF.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-text-main">2.5. Acessibilidade</h3>
                <p className="text-sm text-text-muted mt-1 mb-2">
                  O VITALY se compromete a buscar boas práticas de acessibilidade digital, incluindo:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
                  <li>interface adaptada para modo idoso, com fontes ampliadas e navegação simplificada;</li>
                  <li>interface adaptada para modo infantil, com linguagem apropriada e elementos visuais adequados;</li>
                  <li>leitura por voz de informações médicas (TTS — Text-to-Speech);</li>
                  <li>recursos de alto contraste e navegação por teclado, quando tecnicamente disponíveis.</li>
                </ul>
                <p className="text-sm text-text-muted mt-2">
                  Caso o Usuário identifique barreiras de acessibilidade, poderá reportá-las à equipe VITALY através do e-mail{' '}
                  <a href="mailto:suporte@vitaly.com.br" className="text-vitaly-primary underline">suporte@vitaly.com.br</a>.
                </p>
              </div>
            </div>
          </section>

          {/* 3. AVISO LEGAL E LIMITAÇÕES DA PLATAFORMA */}
          <section className="space-y-4 bg-amber-500/5 border border-amber-500/30 rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400 border-b border-amber-500/20 pb-2">
              3. AVISO LEGAL E LIMITAÇÕES DA PLATAFORMA
            </h2>
            <p className="font-bold text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400">
              POR FAVOR, LEIA ESTA SEÇÃO COM ESPECIAL ATENÇÃO.
            </p>

            <div className="space-y-3 text-sm">
              <p>
                <strong>3.1. Ausência de Diagnóstico Médico:</strong> O VITALY não é uma instituição médica, não realiza diagnóstico médico oficial e não substitui consultas, prescrições, exames ou tratamentos realizados por médicos e demais profissionais de saúde habilitados.
              </p>
              <p>
                <strong>3.2. Caráter Auxiliar da Inteligência Artificial:</strong> As respostas fornecidas pela Inteligência Artificial, os resultados de triagem e os textos extraídos por OCR possuem caráter exclusivamente informativo e auxiliar. O Usuário deve conferir informações importantes, especialmente medicamentos, dosagens, horários, alergias e demais dados clínicos, com fontes confiáveis e, quando necessário, com profissional de saúde habilitado. O VITALY não garante que os resultados produzidos por sistemas automatizados sejam completos, precisos ou livres de erros.
              </p>
              <p>
                <strong>3.3. Limitações do OCR:</strong> A funcionalidade de OCR poderá apresentar erros decorrentes da qualidade da imagem, iluminação, resolução, caligrafia, danos físicos, formato do documento ou outros fatores técnicos. O resultado obtido pelo OCR não deve ser considerado uma reprodução oficial da receita médica.
              </p>
              <p>
                <strong>3.4. Limitações em Situações de Emergência:</strong> O funcionamento do botão SOS, envio de alertas, compartilhamento de geolocalização e detecção de quedas depende de fatores como disponibilidade de internet, sinal de GPS, bateria, permissões concedidas pelo Usuário, funcionamento dos servidores, compatibilidade do dispositivo e disponibilidade dos serviços de terceiros. Por essa razão, o VITALY não deve ser considerado a única via de acionamento em uma situação de emergência.
              </p>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 space-y-1">
                <p><strong>3.5. Atendimento de Crise:</strong> O VITALY não presta atendimento médico, de urgência ou emergência. Em situações de grave risco à saúde ou perigo iminente à vida, o Usuário deverá procurar imediatamente atendimento profissional e/ou acionar os serviços públicos de emergência apropriados, incluindo:</p>
                <ul className="list-disc pl-5 font-bold">
                  <li>SAMU — 192</li>
                  <li>Corpo de Bombeiros — 193</li>
                </ul>
                <p className="text-xs mt-1">O funcionamento ou indisponibilidade da Plataforma não altera essa orientação.</p>
              </div>
              <p>
                <strong>3.6. Atualização das Informações de Emergência:</strong> O Usuário é responsável por manter atualizadas as informações disponibilizadas por meio do QR Code de Emergência, incluindo, quando aplicável: alergias; medicamentos; condições relevantes; contatos de emergência e informações médicas críticas. O VITALY não se responsabiliza pela utilização de informações que tenham sido fornecidas de maneira incorreta, incompleta ou que estejam desatualizadas por ação ou omissão do Usuário.
              </p>
            </div>
          </section>

          {/* 4. CADASTRO, CAPACIDADE E DEPENDENTES */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              4. CADASTRO, CAPACIDADE E DEPENDENTES
            </h2>
            <div className="space-y-2">
              <p>
                <strong>4.1. Elegibilidade:</strong> Para cadastrar uma conta individual, o Usuário deverá possuir capacidade para celebrar contratos de acordo com a legislação aplicável e, quando exigido pela Plataforma, possuir idade mínima de 18 (dezoito) anos.
              </p>
              <p>
                <strong>4.2. Dependentes:</strong> O Usuário poderá cadastrar Dependentes somente quando possuir autorização, representação ou responsabilidade legal suficiente para realizar o gerenciamento dessas informações. O Usuário declara ser responsável pela legitimidade da vinculação do Dependente à sua conta e pela exatidão das informações fornecidas.
              </p>
              <p>
                <strong>4.3. Crianças e Adolescentes:</strong> O tratamento de dados pessoais de crianças e adolescentes observará o melhor interesse do menor e as disposições específicas da legislação aplicável, especialmente a LGPD e o Estatuto da Criança e do Adolescente. Quando aplicável, será solicitado consentimento específico e destacado do responsável legal, sem prejuízo das demais hipóteses legais de tratamento previstas na legislação. O VITALY buscará limitar a coleta e utilização de informações ao mínimo necessário para as finalidades informadas.
              </p>
              <p>
                <strong>4.4. Credenciais de Acesso:</strong> O Usuário é responsável por manter o sigilo de suas credenciais de acesso e deverá comunicar ao VITALY qualquer suspeita de acesso não autorizado à sua conta. O Usuário não deverá compartilhar sua senha ou permitir que terceiros utilizem sua conta de maneira não autorizada.
              </p>
            </div>
          </section>

          {/* 5. PRIVACIDADE, TRATAMENTO DE DADOS E CONSENTIMENTOS */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              5. PRIVACIDADE, TRATAMENTO DE DADOS E CONSENTIMENTOS
            </h2>
            <div className="space-y-3 text-sm sm:text-base">
              <p>
                <strong>5.1. Tratamento de Dados Pessoais Sensíveis:</strong> O VITALY poderá realizar o tratamento de dados pessoais sensíveis, incluindo dados relacionados à saúde, observando as bases legais previstas no art. 11 da LGPD e demais normas aplicáveis. O consentimento será utilizado quando essa for a base legal adequada à finalidade específica do tratamento, sendo apresentado de maneira livre, informada, específica e destacada, quando exigido pela legislação. Nem todo tratamento realizado pelo VITALY dependerá necessariamente de consentimento, podendo existir outras bases legais aplicáveis conforme a finalidade e a operação de tratamento.
              </p>
              <p>
                <strong>5.2. Tratamento Tecnológico em Nuvem:</strong> Para a execução de determinadas funcionalidades, arquivos, imagens, textos e demais informações fornecidas pelo Usuário poderão ser processados por serviços de infraestrutura tecnológica e computação em nuvem utilizados pelo VITALY. Quando terceiros atuarem no processamento de dados pessoais em nome do VITALY, serão adotadas medidas contratuais, técnicas e administrativas compatíveis com a legislação aplicável.
              </p>
              <div>
                <strong>5.3. Direitos do Titular:</strong> Nos termos da legislação aplicável, o Usuário poderá exercer seus direitos relacionados aos dados pessoais, incluindo, conforme aplicável:
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-text-muted">
                  <li>a) confirmação da existência de tratamento;</li>
                  <li>b) acesso aos dados;</li>
                  <li>c) correção de dados incompletos, inexatos ou desatualizados;</li>
                  <li>d) anonimização, bloqueio ou eliminação de dados tratados em desconformidade com a legislação;</li>
                  <li>e) portabilidade, quando regulamentada e aplicável;</li>
                  <li>f) informação sobre compartilhamentos;</li>
                  <li>g) revogação do consentimento, quando essa for a base legal utilizada;</li>
                  <li>h) eliminação dos dados tratados com base no consentimento, observadas as exceções legais;</li>
                  <li>i) demais direitos previstos na LGPD.</li>
                </ul>
                <p className="text-sm text-text-muted mt-1">As solicitações poderão ser realizadas por meio do canal de privacidade disponibilizado pelo VITALY.</p>
              </div>

              <div>
                <strong>5.4. Consentimentos Específicos por Funcionalidade:</strong> Quando determinada funcionalidade depender de consentimento, este poderá ser solicitado e gerenciado de forma específica, conforme a arquitetura da Plataforma. Entre os possíveis consentimentos encontram-se:
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-text-muted">
                  <li><strong>a) DADOS_SENSIVEIS_SAUDE:</strong> autorização, quando aplicável, para armazenamento e processamento de dados de saúde no prontuário pessoal;</li>
                  <li><strong>b) EMERGENCIA_QRCODE:</strong> autorização, quando aplicável, para geração e disponibilização do QR Code de Emergência;</li>
                  <li><strong>c) COMUNICACAO_MARKETING:</strong> autorização opcional para recebimento de comunicações promocionais;</li>
                  <li><strong>d) IA_TRIAGEM:</strong> autorização, quando aplicável, para utilização do recurso de triagem baseado em Inteligência Artificial;</li>
                  <li><strong>e) OCR_RECEITAS:</strong> autorização, quando aplicável, para digitalização e processamento de receitas médicas;</li>
                  <li><strong>f) DETECCAO_QUEDAS:</strong> autorização para utilização de recursos de integração com wearables e envio de alertas relacionados à detecção de quedas;</li>
                  <li><strong>g) CUIDADO_COMPARTILHADO:</strong> autorização, quando aplicável, para criação de perfis de Dependentes e compartilhamento de informações com pessoas autorizadas.</li>
                </ul>
                <p className="text-sm text-text-muted mt-1">A revogação do consentimento não prejudica a legalidade dos tratamentos realizados anteriormente enquanto o consentimento estava vigente, observadas as disposições legais aplicáveis.</p>
              </div>

              <p>
                <strong>5.5. Registro de Aceite e Consentimento:</strong> Para fins de segurança, auditoria e comprovação da manifestação de vontade, o VITALY poderá registrar informações relacionadas ao aceite dos Termos e aos consentimentos fornecidos, incluindo, quando necessário e proporcional: identificação da conta do Usuário; data e hora do aceite; versão do documento aceito; informações técnicas necessárias para comprovação do evento, como endereço IP, dispositivo ou navegador. Esses registros serão mantidos pelo período necessário ao cumprimento das finalidades de comprovação, segurança, exercício regular de direitos e cumprimento de obrigações legais ou regulatórias, observados os princípios da necessidade e da minimização de dados.
              </p>
              <p>
                <strong>5.6. Retenção e Exclusão de Dados:</strong> O VITALY não manterá dados pessoais por período superior ao necessário para o cumprimento das finalidades informadas, salvo quando houver fundamento legal que justifique a conservação. Após a exclusão da conta, determinados dados poderão permanecer armazenados pelo período necessário ao cumprimento de obrigação legal ou regulatória, ao exercício regular de direitos em processos judiciais, administrativos ou arbitrais, à prevenção de fraudes e segurança e ao cumprimento de outras hipóteses previstas na legislação.
              </p>
              <p>
                <strong>5.7. Comunicações de Marketing:</strong> O VITALY poderá enviar comunicações promocionais e informativas mediante consentimento prévio quando este for exigido. O Usuário poderá cancelar o recebimento de comunicações de marketing a qualquer momento por meio do mecanismo de descadastramento disponibilizado ou pelas configurações da Plataforma.
              </p>
              <p>
                <strong>5.8. Transferência Internacional de Dados:</strong> Determinados serviços utilizados na infraestrutura tecnológica do VITALY poderão envolver tratamento ou armazenamento de dados pessoais fora do território brasileiro. Quando houver transferência internacional, o VITALY adotará mecanismo de transferência permitido pela legislação e regulamentação da ANPD.
              </p>
              <p>
                <strong>5.9. Incidentes de Segurança:</strong> O VITALY adotará medidas técnicas e administrativas razoáveis para proteger os dados pessoais. Na hipótese de incidente de segurança que possa acarretar risco ou dano relevante aos titulares, o VITALY realizará as comunicações exigidas pela legislação e pela ANPD.
              </p>
            </div>
          </section>

          {/* 6. OBRIGAÇÕES E VEDAÇÕES AO USUÁRIO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              6. OBRIGAÇÕES E VEDAÇÕES AO USUÁRIO
            </h2>
            <p>Ao utilizar o VITALY, o Usuário obriga-se a:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
              <li>a) fornecer informações verdadeiras, completas e atualizadas, especialmente informações utilizadas em funcionalidades de emergência;</li>
              <li>b) manter suas credenciais de acesso protegidas;</li>
              <li>c) utilizar a Plataforma de maneira lícita e compatível com estes Termos;</li>
              <li>d) não praticar engenharia reversa, exploração de vulnerabilidades, varredura automatizada, crawling, scraping ou tentativa de invasão dos sistemas do VITALY sem autorização;</li>
              <li>e) não utilizar a Plataforma para falsificação, fraude ou manipulação deliberada de informações médicas;</li>
              <li>f) não utilizar a Plataforma para prejudicar terceiros;</li>
              <li>g) verificar informações relevantes fornecidas por recursos automatizados antes de utilizá-las para qualquer finalidade que possa afetar sua saúde ou a saúde de terceiros;</li>
              <li>h) manter cópias de segurança de documentos importantes quando realizar exportações ou downloads disponibilizados pela Plataforma.</li>
            </ul>
          </section>

          {/* 7. PROPRIEDADE INTELECTUAL */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              7. PROPRIEDADE INTELECTUAL
            </h2>
            <p>
              Todo o conteúdo, marcas, logotipos, código-fonte, algoritmos, modelos de Inteligência Artificial desenvolvidos especificamente para a Plataforma, bancos de dados, interfaces visuais, elementos gráficos e arquitetura do VITALY são protegidos pela legislação brasileira aplicável de propriedade intelectual, observados os direitos de terceiros sobre componentes, bibliotecas, APIs, serviços e tecnologias utilizados pelo projeto.
            </p>
            <p>
              Salvo autorização expressa ou hipótese legal, o Usuário não poderá copiar, modificar, distribuir, comercializar, reproduzir ou explorar indevidamente elementos protegidos da Plataforma.
            </p>
          </section>

          {/* 8. DISPONIBILIDADE DA PLATAFORMA, RESPONSABILIDADE E LIMITAÇÕES */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              8. DISPONIBILIDADE DA PLATAFORMA, RESPONSABILIDADE E LIMITAÇÕES
            </h2>
            <div className="space-y-2 text-sm sm:text-base">
              <p>
                <strong>8.1. Disponibilidade da Plataforma:</strong> O VITALY buscará manter a Plataforma disponível e funcional, mas não garante funcionamento ininterrupto ou livre de falhas. O acesso poderá ser temporariamente interrompido por manutenção, atualizações, falhas de infraestrutura, indisponibilidade de serviços de terceiros, problemas de conectividade ou eventos fora do controle razoável do VITALY.
              </p>
              <p>
                <strong>8.2. Backups:</strong> O VITALY poderá adotar mecanismos de backup compatíveis com sua infraestrutura. Ainda assim, recomenda-se que o Usuário mantenha cópias de documentos de saúde importantes.
              </p>
              <p>
                <strong>8.3. Responsabilidade pelo Conteúdo Inserido:</strong> O Usuário é responsável pela legitimidade e exatidão das informações que inserir na Plataforma. O VITALY não se responsabiliza por consequências decorrentes de informações falsas, incompletas ou desatualizadas fornecidas pelo Usuário.
              </p>
              <p>
                <strong>8.4. Limitações Técnicas:</strong> O VITALY não será responsável por falhas exclusivamente decorrentes de fatores fora de seu controle razoável, tais como indisponibilidade de nuvem, falhas de serviços externos, erros de OCR por qualidade de documento, falhas de hardware de terceiros, indisponibilidade de GPS/internet, permissões negadas pelo Usuário ou perda involuntária de dados pelo próprio Usuário.
              </p>
              <p>
                <strong>8.5. Direitos do Consumidor:</strong> Nenhuma disposição destes Termos deverá ser interpretada como exclusão ou redução de direitos assegurados ao consumidor pela legislação brasileira.
              </p>
            </div>
          </section>

          {/* 9. MODIFICAÇÕES E RESCISÃO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              9. MODIFICAÇÕES E RESCISÃO
            </h2>
            <div className="space-y-2 text-sm sm:text-base">
              <p>
                <strong>9.1. Atualização dos Termos:</strong> O VITALY poderá atualizar estes Termos para refletir alterações na Plataforma, na legislação ou em requisitos de segurança. Alterações relevantes poderão ser comunicadas por e-mail, notificação ou aviso na Plataforma.
              </p>
              <p>
                <strong>9.2. Cancelamento pelo Usuário:</strong> O Usuário poderá encerrar sua conta a qualquer momento pelas configurações da Plataforma ou enviando e-mail para <a href="mailto:suporte@vitaly.com.br" className="text-vitaly-primary underline">suporte@vitaly.com.br</a>.
              </p>
              <p>
                <strong>9.3. Encerramento de Conta pelo VITALY:</strong> O VITALY poderá suspender ou encerrar uma conta quando houver violação destes Termos, utilização ilícita da Plataforma ou risco à segurança dos sistemas.
              </p>
            </div>
          </section>

          {/* 10. LEGISLAÇÃO APLICÁVEL E FORO */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              10. LEGISLAÇÃO APLICÁVEL E FORO
            </h2>
            <p>
              Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil.
            </p>
            <p>
              Eventuais litígios decorrentes da utilização da Plataforma serão preferencialmente solucionados pelos canais de atendimento do VITALY. Quando necessária a solução judicial, fica eleito o foro da Comarca de São Paulo/SP, sem prejuízo do direito do consumidor de optar pelo foro de seu domicílio, nos termos do Art. 101, I, do Código de Defesa do Consumidor.
            </p>
          </section>

          {/* 11. CONTATO E ENCARREGADO PELO TRATAMENTO DE DADOS */}
          <section className="space-y-4 bg-surface-card border border-border-subtle rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              11. CONTATO E ENCARREGADO PELO TRATAMENTO DE DADOS
            </h2>
            <p className="text-sm">
              Para questões relacionadas à privacidade, tratamento de dados pessoais ou exercício dos direitos previstos na LGPD, entre em contato:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
              <div className="p-4 rounded-xl bg-surface-bg border border-border-subtle">
                <strong className="block text-vitaly-primary mb-1">Encarregado / Privacidade (DPO)</strong>
                <p className="text-xs text-text-muted mb-2">Equipe VITALY (Health Track)</p>
                <a href="mailto:dpo@vitaly.com.br" className="text-vitaly-primary font-semibold hover:underline">
                  dpo@vitaly.com.br
                </a>
              </div>
              <div className="p-4 rounded-xl bg-surface-bg border border-border-subtle">
                <strong className="block text-vitaly-primary mb-1">Suporte Técnico & Dúvidas</strong>
                <p className="text-xs text-text-muted mb-2">Atendimento Geral</p>
                <a href="mailto:suporte@vitaly.com.br" className="text-vitaly-primary font-semibold hover:underline">
                  suporte@vitaly.com.br
                </a>
              </div>
              <div className="p-4 rounded-xl bg-surface-bg border border-border-subtle sm:col-span-2">
                <strong className="block text-vitaly-primary mb-1">Ouvidoria / Reclamações</strong>
                <a href="mailto:reclamacoes@vitaly.com.br" className="text-vitaly-primary font-semibold hover:underline">
                  reclamacoes@vitaly.com.br
                </a>
              </div>
            </div>
          </section>

          {/* 12. ACEITE DOS TERMOS */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-vitaly-primary border-b border-border-subtle pb-2">
              12. ACEITE DOS TERMOS
            </h2>
            <p>
              Ao criar uma conta ou utilizar determinadas funcionalidades do VITALY, o Usuário declara que teve acesso a estes Termos, pôde consultá-los antes da utilização da Plataforma e concorda com as disposições aplicáveis.
            </p>
            <p>
              Quando determinada funcionalidade depender de consentimento específico, o aceite destes Termos não será interpretado, por si só, como substituto do consentimento específico exigido pela legislação.
            </p>
            <p>
              O VITALY poderá registrar a versão dos Termos aceita pelo Usuário, bem como informações técnicas necessárias para comprovar o aceite.
            </p>
          </section>
        </div>

        {/* Rodapé Interno do Documento */}
        <footer className="mt-12 pt-8 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <div>
            <p className="font-bold text-text-main">VITALY — Health Track</p>
            <p>Versão do documento: 1.2 | Data: 28 de agosto de 2026</p>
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