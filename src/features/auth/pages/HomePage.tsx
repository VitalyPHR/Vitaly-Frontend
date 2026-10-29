import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Heart,
  HeartHandshake,
  Pill,
  Plus,
  Users,
} from 'lucide-react';
import { InteractiveBackground3D } from '@/components/InteractiveBackground3D';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import personalCarePhoto from '@/assets/home-personal-care.png';
import familyCarePhoto from '@/assets/home-family-care.png';
import './HomePage.css';

const previews = [
  {
    icon: FileText,
    label: 'Prontuário',
    title: 'Cada detalhe conta.',
    description:
      'Seu histórico ajuda a contar a sua história. Reúna as informações que importam para o seu cuidado.',
    rows: [
      'Informações pessoais',
      'Histórico de saúde',
      'Alergias e observações',
    ],
    note: 'Mais contexto para cuidar de você.',
  },
  {
    icon: Pill,
    label: 'Tratamentos',
    title: 'Um cuidado de cada vez.',
    description:
      'Dê mais clareza à rotina e acompanhe os tratamentos que fazem parte do seu dia.',
    rows: [
      'Medicamentos organizados',
      'Horários de cada dose',
      'Registro do acompanhamento',
    ],
    note: 'Sua rotina merece ser mais simples.',
  },
  {
    icon: Users,
    label: 'Família',
    title: 'Cuidar aproxima.',
    description:
      'Um espaço para acompanhar quem você ama, com perfis individuais e apoio de cuidadores.',
    rows: [
      'Perfis de dependentes',
      'Informações de cada pessoa',
      'Convites para cuidadores',
    ],
    note: 'Cada pessoa, um cuidado especial.',
  },
];
const steps = [
  {
    title: 'Entre, sinta-se em casa.',
    description: 'Acesse sua conta ou faça seu cadastro na tela de entrada.',
  },
  {
    title: 'Conte a sua história.',
    description: 'Complete seu perfil e organize as informações da sua saúde.',
  },
  {
    title: 'Cuide, no seu ritmo.',
    description:
      'Acompanhe tratamentos e inclua quem também precisa do seu cuidado.',
  },
];
const questions = [
  {
    question: 'O que é o Vitaly?',
    answer:
      'O Vitaly é um prontuário pessoal digital. Ele reúne informações de saúde, organização de tratamentos e perfis de dependentes para ajudar no cuidado pessoal e familiar.',
  },
  {
    question: 'Como começo a usar?',
    answer:
      'Clique em “Entrar” ou “Começar meu cuidado”. Na tela de acesso, você pode entrar na sua conta ou escolher a opção de cadastro para criar uma.',
  },
  {
    question: 'Posso acompanhar alguém da minha família?',
    answer:
      'Sim. O projeto oferece perfis de dependentes e convites para cuidadores, para que o acompanhamento considere as informações de cada pessoa.',
  },
  {
    question: 'O Vitaly substitui o acompanhamento médico?',
    answer:
      'O Vitaly ajuda a organizar informações e a rotina de cuidado. Decisões sobre diagnóstico, medicamentos e tratamentos devem ser tomadas com um profissional de saúde.',
  },
];

export function HomePage() {
  const reduceMotion = useReducedMotion();
  const [selectedPreview, setSelectedPreview] = useState(0);
  const preview = previews[selectedPreview];
  const PreviewIcon = preview.icon;
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Vitaly | Cuidar faz parte da sua história';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="vitaly-home">
      {!reduceMotion && <InteractiveBackground3D />}
      <a href="#conteudo" className="home-skip">
        Pular para o conteúdo
      </a>
      <div className="home-top">
        <header className="home-nav home-container">
          <Link
            to={ROUTE_PATHS.HOMEPAGE}
            className="home-brand"
            aria-label="Vitaly — página inicial"
          >
            <span className="home-logo-frame">
              <img src={logoVitaly} alt="Vitaly" className="home-logo" />
            </span>
          </Link>
          <nav aria-label="Navegação principal">
            <a href="#sobre" className="home-nav-section">
              Por que Vitaly?
            </a>
            <a href="#como-funciona" className="home-nav-section">
              Como funciona
            </a>
            <Link
              to={ROUTE_PATHS.LOGIN}
              className="home-button home-button-nav"
            >
              Entrar <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        </header>
        <main id="conteudo">
          <section
            className="home-hero home-container"
            aria-labelledby="hero-title"
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="home-hero-copy"
            >
              <p className="home-eyebrow home-hero-eyebrow">
                <span /> TECNOLOGIA QUE APROXIMA DO CUIDADO
              </p>
              <h1 id="hero-title">
                Sua saúde merece
                <br />
                <em>o papel principal.</em>
              </h1>
              <p className="home-hero-description">
                Seu histórico, seus tratamentos e o cuidado com quem você ama.
                No Vitaly, tudo se conecta para você viver cada capítulo com
                mais tranquilidade.
              </p>
              <div className="home-hero-actions">
                <Link
                  to={ROUTE_PATHS.LOGIN}
                  className="home-button home-button-mint"
                >
                  Começar meu cuidado{' '}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a href="#sobre" className="home-text-link">
                  Conhecer o projeto{' '}
                  <span>
                    <ArrowDown size={16} aria-hidden="true" />
                  </span>
                </a>
              </div>
              <div className="home-hero-note">
                <span className="home-mini-icon">
                  <HeartHandshake size={18} aria-hidden="true" />
                </span>
                <p>
                  Feito para você.
                  <br />
                  <strong>E para quem você cuida.</strong>
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="home-banner-visual"
            >
              <div className="home-banner-halo" aria-hidden="true" />
              <figure className="home-banner-photo">
                <img
                  src={personalCarePhoto}
                  alt="Mulher feliz usando o celular em casa"
                  width={1536}
                  height={1024}
                  fetchPriority="high"
                  decoding="async"
                />
                <figcaption>
                  <span>MAIS PERTO DE VOC?</span>
                  <p>
                    O cuidado cabe
                    <br />
                    na sua vida.
                  </p>
                </figcaption>
              </figure>
              <div className="home-banner-card">
                <span>
                  <HeartHandshake size={24} aria-hidden="true" />
                </span>
                <div>
                  Você no centro.<small>Sua saúde em um só lugar.</small>
                </div>
                <Check size={17} aria-hidden="true" />
              </div>
              <span className="home-banner-seal">
                <Heart size={19} aria-hidden="true" />
                <span>
                  FEITO PARA
                  <br />
                  <strong>CUIDAR</strong>
                </span>
              </span>
            </motion.div>
          </section>
          <div className="home-promise-bar home-container">
            <span>UM ESPAÇO, MUITAS FORMAS DE CUIDAR</span>
            <div>
              <span>
                <FileText size={17} aria-hidden="true" /> Seu histórico
              </span>
              <span>
                <Pill size={17} aria-hidden="true" /> Sua rotina
              </span>
              <span>
                <Users size={17} aria-hidden="true" /> Sua família
              </span>
            </div>
            <a href="#sobre" aria-label="Conhecer os benefícios">
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>

          <section
            className="home-people-section"
            aria-labelledby="people-title"
          >
            <div className="home-container">
              <div className="home-people-heading">
                <div>
                  <p className="home-eyebrow">
                    PARA A VIDA QUE ACONTECE FORA DA TELA
                  </p>
                  <h2 id="people-title">
                    Mais tempo para viver.
                    <br />
                    <em>Mais motivos para sorrir.</em>
                  </h2>
                </div>
                <p>
                  Um espaço para organizar o cuidado e estar mais perto do que
                  importa: você e as pessoas que fazem parte da sua história.
                </p>
              </div>
              <div className="home-people-grid">
                <figure className="home-people-photo">
                  <img
                    src={personalCarePhoto}
                    alt="Mulher sorrindo enquanto usa o celular no conforto de casa"
                    width={1536}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>
                    <span>Seu momento de cuidado</span>
                    <p>Um olhar para você, todos os dias.</p>
                  </figcaption>
                </figure>
                <figure className="home-people-photo">
                  <img
                    src={familyCarePhoto}
                    alt="Mãe e filha felizes olhando juntas para um celular"
                    width={1536}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>
                    <span>Quem você ama, por perto</span>
                    <p>O cuidado também se compartilha.</p>
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>
          <section
            id="sobre"
            className="home-about"
            aria-labelledby="about-title"
          >
            <div className="home-container">
              <div className="home-section-heading">
                <div>
                  <p className="home-eyebrow">
                    MAIS PROXIMIDADE. MAIS CLAREZA.
                  </p>
                  <h2 id="about-title">
                    Cuidar pode ser
                    <br />
                    <em>mais simples.</em>
                  </h2>
                </div>
                <p>
                  O Vitaly nasceu da ideia de que suas informações de saúde
                  devem fazer sentido para você. Um lugar para reunir sua
                  história, organizar o presente e acompanhar quem importa.
                </p>
              </div>
              <div className="home-benefits">
                <article className="home-benefit home-benefit-main">
                  <div className="home-benefit-heading">
                    <span className="home-feature-icon">
                      <FileText size={24} aria-hidden="true" />
                    </span>
                    <span className="home-card-number">01 / SUA HISTÓRIA</span>
                  </div>
                  <h3>
                    Informações reunidas.
                    <br />
                    Você por inteiro.
                  </h3>
                  <p>
                    Um prontuário pessoal para organizar seu histórico, alergias
                    e informações importantes. Mais contexto sobre a sua saúde,
                    a cada nova etapa.
                  </p>
                  <div className="home-record-illustration" aria-hidden="true">
                    <div>
                      <span className="home-record-line" />
                      <span className="home-record-dot" /> Seu histórico de
                      saúde
                    </div>
                    <div>
                      <span className="home-record-line" />
                      <span className="home-record-dot" /> Informações que se
                      conectam
                    </div>
                    <div>
                      <span className="home-record-line" />
                      <span className="home-record-dot" /> Uma visão mais
                      completa
                    </div>
                  </div>
                  <span className="home-benefit-caption">
                    Cada detalhe faz parte de você.
                  </span>
                </article>
                <article className="home-benefit home-benefit-routine">
                  <div className="home-benefit-heading">
                    <span className="home-feature-icon">
                      <Pill size={24} aria-hidden="true" />
                    </span>
                    <span className="home-card-number">02 / SEU DIA A DIA</span>
                  </div>
                  <h3>
                    Mais leveza
                    <br />
                    na sua rotina.
                  </h3>
                  <p>
                    Organize medicamentos e horários e registre as doses dos
                    seus tratamentos. Um passo de cada vez, no seu ritmo.
                  </p>
                  <div className="home-routine-illustration" aria-hidden="true">
                    <span>
                      <Check size={18} />
                    </span>
                    <div>
                      Um cuidado de cada vez
                      <small>Organizar também é cuidar.</small>
                    </div>
                    <span className="home-routine-pill">
                      <Pill size={17} />
                    </span>
                  </div>
                  <span className="home-benefit-caption">
                    Pequenos hábitos. Um cuidado contínuo.
                  </span>
                </article>
              </div>
              <section
                className="home-product-tour"
                aria-labelledby="product-tour-title"
              >
                <div className="home-product-tour-copy">
                  <p className="home-eyebrow">CONHEÇA SEU ESPAÇO</p>
                  <h2 id="product-tour-title">
                    Tudo Começa com voce.
                    <br />
                    <em>Explore o Vitaly.</em>
                  </h2>
                  <p>
                    Selecione um recurso ao lado e descubra como o projeto ajuda
                    a organizar sua história, seus tratamentos e o cuidado da
                    família.
                  </p>
                  <Link to={ROUTE_PATHS.LOGIN} className="home-text-link">
                    Acessar minha conta{' '}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className="home-preview-scene"
                >
                  <div
                    className="home-orbit home-orbit-one"
                    aria-hidden="true"
                  />
                  <div
                    className="home-orbit home-orbit-two"
                    aria-hidden="true"
                  />
                  <span className="home-scene-spark" aria-hidden="true">
                    <Plus size={30} strokeWidth={1} />
                  </span>
                  <div className="home-floating-note">
                    <span>
                      <Heart size={17} aria-hidden="true" />
                    </span>
                    <div>
                      Cuidar começa com<strong>um olhar para você.</strong>
                    </div>
                  </div>
                  <div className="home-preview">
                    <div className="home-preview-top">
                      <span className="home-preview-brand">
                        <Heart size={16} aria-hidden="true" /> vitaly.
                      </span>
                      <span className="home-demo-label">
                        Conheça os recursos
                      </span>
                    </div>
                    <div className="home-preview-greeting">
                      <span>SEU ESPAÇO DE CUIDADO</span>
                      <p>
                        Que bom ter você aqui <span aria-hidden="true">✳</span>
                      </p>
                    </div>
                    <div
                      className="home-preview-tabs"
                      role="tablist"
                      aria-label="Explore os recursos do Vitaly"
                    >
                      {previews.map(({ icon: TabIcon, label }, index) => (
                        <button
                          key={label}
                          type="button"
                          role="tab"
                          id={`preview-tab-${index}`}
                          aria-selected={selectedPreview === index}
                          aria-controls="home-preview-panel"
                          tabIndex={selectedPreview === index ? 0 : -1}
                          onClick={() => setSelectedPreview(index)}
                          onKeyDown={(event) => {
                            let next = index;
                            if (event.key === 'ArrowRight')
                              next = (index + 1) % previews.length;
                            else if (event.key === 'ArrowLeft')
                              next =
                                (index + previews.length - 1) % previews.length;
                            else if (event.key === 'Home') next = 0;
                            else if (event.key === 'End')
                              next = previews.length - 1;
                            else return;
                            event.preventDefault();
                            setSelectedPreview(next);
                            document
                              .getElementById(`preview-tab-${next}`)
                              ?.focus();
                          }}
                        >
                          <TabIcon size={15} aria-hidden="true" />
                          {label}
                        </button>
                      ))}
                    </div>
                    <div
                      id="home-preview-panel"
                      role="tabpanel"
                      aria-labelledby={`preview-tab-${selectedPreview}`}
                      tabIndex={0}
                      className="home-preview-panel"
                    >
                      <div className="home-preview-feature">
                        <span className="home-feature-icon">
                          <PreviewIcon size={23} aria-hidden="true" />
                        </span>
                        <h2>{preview.title}</h2>
                        <p>{preview.description}</p>
                      </div>
                      <div className="home-preview-rows">
                        {preview.rows.map((row) => (
                          <div key={row}>
                            <span>
                              <Check size={13} aria-hidden="true" />
                            </span>
                            {row}
                            <ArrowRight size={13} aria-hidden="true" />
                          </div>
                        ))}
                      </div>
                      <p className="home-preview-note">
                        <span />
                        {preview.note}
                      </p>
                    </div>
                  </div>
                  <div className="home-floating-family">
                    <div className="home-avatar-stack">
                      <span>Você</span>
                      <span>
                        <Heart size={17} aria-hidden="true" />
                      </span>
                      <span>
                        <Users size={17} aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      Juntos, no que importa.
                      <small>Cuidado pessoal e familiar</small>
                    </div>
                  </div>
                </motion.div>
              </section>
              <div className="home-family-section">
                <div className="home-family-art" aria-hidden="true">
                  <div className="home-family-circle" />
                  <span className="home-family-heart">
                    <HeartHandshake size={46} strokeWidth={1.3} />
                  </span>
                  <div className="home-person home-person-you">
                    <span>V</span>
                    <div>
                      Você<small>Seu próprio cuidado</small>
                    </div>
                    <Heart size={15} />
                  </div>
                  <div className="home-person home-person-family">
                    <span>
                      <Users size={20} />
                    </span>
                    <div>
                      Sua família<small>Cada pessoa, uma história</small>
                    </div>
                  </div>
                  <div className="home-person home-person-care">
                    <span>
                      <Heart size={20} />
                    </span>
                    <div>
                      Quem cuida com você<small>Uma rede de apoio</small>
                    </div>
                  </div>
                  <span className="home-family-decoration">
                    Cuidar é estar perto.
                  </span>
                </div>
                <div className="home-family-copy">
                  <p className="home-eyebrow">03 / QUEM VOCÊ AMA</p>
                  <h2>
                    O cuidado fica melhor
                    <br />
                    <em>quando é junto.</em>
                  </h2>
                  <p>
                    Tem gente que conta com você. E você também pode contar com
                    uma rede de cuidado. No Vitaly, cada dependente tem seu
                    espaço, com informações próprias e apoio de cuidadores
                    convidados.
                  </p>
                  <ul>
                    <li>
                      <Check size={17} aria-hidden="true" /> Perfis individuais
                      para dependentes
                    </li>
                    <li>
                      <Check size={17} aria-hidden="true" /> Convites para quem
                      ajuda a cuidar
                    </li>
                    <li>
                      <Check size={17} aria-hidden="true" /> Mais organização
                      para toda a família
                    </li>
                  </ul>
                  <Link to={ROUTE_PATHS.LOGIN} className="home-text-link">
                    Criar meu espaço de cuidado{' '}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section
            id="como-funciona"
            className="home-steps-section"
            aria-labelledby="steps-title"
          >
            <div className="home-container">
              <div className="home-heading-centered">
                <p className="home-eyebrow">DO SEU JEITO, NO SEU TEMPO</p>
                <h2 id="steps-title">
                  Um começo simples.
                  <br />
                  <em>Um cuidado que continua.</em>
                </h2>
              </div>
              <ol className="home-steps">
                {steps.map((step, index) => (
                  <li key={step.title}>
                    <span className="home-step-number">0{index + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="home-faq-section" aria-labelledby="faq-title">
            <div className="home-container home-faq-layout">
              <div>
                <p className="home-eyebrow">VAMOS CONVERSAR?</p>
                <h2 id="faq-title">
                  Antes de começar,
                  <br />
                  <em>tire suas dúvidas.</em>
                </h2>
                <p className="home-faq-intro">
                  Conheça um pouco mais sobre o seu novo espaço de cuidado.
                </p>
                <span className="home-faq-flower" aria-hidden="true">
                  ✳
                </span>
              </div>
              <div className="home-faq-list">
                {questions.map(({ question, answer }) => (
                  <details key={question}>
                    <summary>
                      {question}
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="home-cta-section" aria-labelledby="cta-title">
            <div className="home-container">
              <div className="home-cta">
                <div className="home-cta-orbit" aria-hidden="true" />
                <span className="home-cta-icon">
                  <Heart size={28} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <p className="home-eyebrow">O PRÓXIMO CAPÍTULO COMEÇA AQUI</p>
                <h2 id="cta-title">
                  Um lugar para sua saúde.
                  <br />
                  <em>Um cuidado para chamar de seu.</em>
                </h2>
                <p>Sua história merece atenção. Vamos cuidar dela juntos?</p>
                <Link
                  to={ROUTE_PATHS.LOGIN}
                  className="home-button home-button-mint"
                >
                  Começar meu cuidado{' '}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <span className="home-cta-note">
                  Já tem uma conta? O mesmo botão leva você ao login.
                </span>
              </div>
            </div>
          </section>
        </main>
        <footer className="home-footer home-container">
          <div>
            <Link to={ROUTE_PATHS.HOMEPAGE} className="home-brand">
              <span className="home-logo-frame">
                <img src={logoVitaly} alt="Vitaly" className="home-logo" />
              </span>
            </Link>
            <p>Tecnologia para estar mais perto do cuidado.</p>
          </div>
          <nav aria-label="Informações legais">
            <Link to={ROUTE_PATHS.TERMS}>Termos de uso</Link>
            <Link to={ROUTE_PATHS.PRIVACY}>Privacidade</Link>
            <Link to={ROUTE_PATHS.LOGIN}>
              Entrar <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </nav>
          <p className="home-copyright">
            © {new Date().getFullYear()} Vitaly. Feito para cuidar.
          </p>
        </footer>
      </div>
    </div>
  );
}
