import { type FormEvent, type MouseEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type ToastType = 'success' | 'error';

type LoginForm = {
  email: string;
  password: string;
};

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  cpf: string;
  gender: 'M' | 'F';
  birthDate: string;
  terms: boolean;
  privacy: boolean;
  marketingConsent: boolean;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
}

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { score: 0, label: 'Digite uma senha', percent: 0, color: 'var(--color-text-muted)' };
  }
  if (score <= 1) return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  if (score === 2) return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  if (score === 3) return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  return { score, label: 'Senha forte', percent: 100, color: 'var(--color-vitaly-primary)' };
}

export function LoginPage() {
  const navigate = useNavigate();
  const { login, register, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);

  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    cpf: '',
    gender: 'M',
    birthDate: '',
    terms: false,
    privacy: false,
    marketingConsent: false,
  });

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(registerForm.password),
    [registerForm.password]
  );

  const applyCpfMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return cleaned.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    if (cleaned.length <= 9) return cleaned.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 11) return;
    const masked = applyCpfMask(raw);
    setRegisterForm((prev) => ({ ...prev, cpf: masked }));
  };

  const handleSwitchTab = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    if (tab === 'register') {
      setRegisterStep(1);
    }
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { email, password } = loginForm;

    if (!email || !password) {
      setToast({ message: 'Preencha todos os campos.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    try {
      await login(email, password);
      setToast({ message: 'Login realizado com sucesso!', type: 'success' });
      navigate(ROUTE_PATHS.DASHBOARD);
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || 'Erro ao fazer login.';
      setToast({ message, type: 'error' });
    }
  };

  const handleRegisterStep1Next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword } = registerForm;

    if (!name || !email || !password || !confirmPassword) {
      setToast({ message: 'Preencha todos os campos obrigatórios.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    if (password.length < 12) {
      setToast({ message: 'A senha precisa ter pelo menos 12 caracteres.', type: 'error' });
      return;
    }

    if (password !== confirmPassword) {
      setToast({ message: 'As senhas não coincidem.', type: 'error' });
      return;
    }

    setRegisterStep(2);
  };

  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword, cpf, gender, birthDate, terms, privacy, marketingConsent } = registerForm;

    if (!birthDate) {
      setToast({ message: 'A data de nascimento é obrigatória.', type: 'error' });
      return;
    }

    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) {
      setToast({ message: 'CPF deve conter exatamente 11 dígitos.', type: 'error' });
      return;
    }

    const birthDateObj = new Date(birthDate);
    const age = new Date().getFullYear() - birthDateObj.getFullYear();
    if (age < 16) {
      setToast({ message: 'Você deve ter pelo menos 16 anos para se cadastrar.', type: 'error' });
      return;
    }

    if (!terms || !privacy) {
      setToast({ message: 'Você precisa aceitar os Termos de Uso e a Política de Privacidade.', type: 'error' });
      return;
    }

    try {
      await register({
        email,
        password1: password,
        password2: confirmPassword,
        full_name: name,
        cpf: cleanCpf,
        gender_biologic: gender,
        date_of_birth: birthDate,
        terms_accepted: terms && privacy,
        marketing_consent: marketingConsent,
      });

      setToast({ message: 'Cadastro realizado com sucesso!', type: 'success' });
      handleSwitchTab('login');
      setRegisterForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        cpf: '',
        gender: 'M',
        birthDate: '',
        terms: false,
        privacy: false,
        marketingConsent: false,
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Erro ao cadastrar.';
      setToast({ message, type: 'error' });
    }
  };

  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(ROUTE_PATHS.FORGOT_PASSWORD);
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface-bg text-text-main font-sans">
      <section className="hidden lg:flex flex-col justify-between p-12 bg-linear-to-br from-[#0e7168] to-[#1e9384] text-white relative overflow-hidden">
        <div className="absolute w-100 h-100 rounded-full bg-white/5 -top-40 -right-40" />
        <div className="absolute w-75 h-75 rounded-full bg-white/4 -bottom-40 -left-40" />

        <div className="relative z-10">
          <div className="flex items-center gap-5">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-28 w-auto brightness-0 invert object-contain" 
            />
            <span className="text-sm opacity-80 border-l border-white/25 pl-5 py-1 leading-snug">
              Prontuário Pessoal<br />Digital
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
            Cuidar da sua saúde ficou mais simples.
          </h2>
          <p className="text-base opacity-90 max-w-md leading-relaxed">
            Organize seus medicamentos, tratamentos e informações importantes de saúde em
            um único lugar, com segurança e praticidade.
          </p>

          <div className="mt-10 space-y-5">
            {[
              { icon: <Icon name="laptopMedical" />, title: 'Informações organizadas', desc: 'Tenha seus dados de saúde sempre acessíveis.' },
              { icon: <Icon name="stethoscope" />, title: 'Cuidado preventivo', desc: 'Acompanhe tratamentos e medicamentos.' },
              { icon: <Icon name="heartPulse" />, title: 'Emergência quando importa', desc: 'Acesse informações críticas rapidamente.' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <span className="min-w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-bold">
                  {item.icon}
                </span>
                <div>
                  <strong className="block">{item.title}</strong>
                  <p className="text-sm opacity-70">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="relative z-10 flex justify-between mt-2 text-xs opacity-65">
          <span>VITALY</span>
          <span>© 2026</span>
        </footer>
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto min-h-screen lg:min-h-0 bg-surface-card">
        <div className="w-full max-w-md my-auto py-6">
          <div className="lg:hidden mb-6 flex items-center">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-20 w-auto object-contain" 
            />
          </div>

          <div className={activeTab === 'login' ? 'block animate-fadeIn' : 'hidden'}>
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-text-main">Bem-vindo de volta!</h2>
              <p className="text-text-muted text-sm mt-1">Entre na sua conta para continuar cuidando da sua saúde.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4 sm:space-y-5">
              <div>
                <Input 
                  label="E-mail"
                  type="email"
                  id="loginEmail"
                  placeholder="seuemail@exemplo.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="loginPassword" className="text-sm font-semibold">Senha</label>
                  <a href="#" onClick={handleForgotPassword} className="text-xs font-semibold text-vitaly-primary hover:underline">
                    Esqueci minha senha
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    id="loginPassword"
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-border-subtle bg-surface-bg text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition"
                    placeholder="Digite sua senha"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    aria-label="Mostrar ou ocultar senha"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main p-2 cursor-pointer"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                  >
                    {showLoginPassword ? <Icon name="eye" /> : <Icon name="eyeSlash" />}
                  </button>
                </div>
              </div>
              
              <Button type="submit" disabled={authLoading}>
                {authLoading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <div className="flex items-center gap-4 my-6 text-xs text-text-muted">
              <hr className="flex-1 border-border-subtle" />
              <span>ou</span>
              <hr className="flex-1 border-border-subtle" />
            </div>

            <button className="w-full h-12 rounded-xl border border-border-subtle bg-white hover:bg-surface-bg transition flex items-center justify-center gap-2 font-semibold text-text-main cursor-pointer">
              <span className="text-base font-bold text-[#4285f4]"><Icon name="google" /></span>
              Continuar com Google
            </button>

            <p className="text-center text-sm text-text-muted mt-8">
              Ainda não possui uma conta?{' '}
              <button type="button" className="text-vitaly-primary font-bold hover:underline cursor-pointer" onClick={() => handleSwitchTab('register')}>
                Criar minha conta
              </button>
            </p>
          </div>

          <div className={activeTab === 'register' ? 'block animate-fadeIn' : 'hidden'}>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-vitaly-primary">
                  Etapa {registerStep} de 2
                </span>
                {registerStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setRegisterStep(1)}
                    className="text-xs font-semibold text-text-muted hover:text-text-main flex items-center gap-1 cursor-pointer"
                  >
                    ← Voltar
                  </button>
                )}
              </div>

              <div className="w-full h-1.5 bg-border-subtle rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-vitaly-primary transition-all duration-300"
                  style={{ width: registerStep === 1 ? '50%' : '100%' }}
                />
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-text-main">
                {registerStep === 1 ? 'Crie sua conta' : 'Informações Pessoais'}
              </h2>
              <p className="text-text-muted text-sm mt-1">
                {registerStep === 1
                  ? 'Informe seus dados de acesso ao VITALY.'
                  : 'Complete seu perfil para personalizarmos seu atendimento.'}
              </p>
            </div>

            {registerStep === 1 && (
              <form onSubmit={handleRegisterStep1Next} className="space-y-4 sm:space-y-5 animate-fadeIn">
                <div>
                  <Input 
                    label="Nome Completo"
                    type="text"
                    id="registerName"
                    placeholder="Digite seu nome completo"
                    value={registerForm.name}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Input 
                    type="email"
                    id="registerEmail"
                    label="E-mail"
                    placeholder="seuemail@exemplo.com"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="registerPassword" className="block text-sm font-semibold mb-1.5">
                    Crie uma senha
                  </label>
                  <div className="relative">
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      id="registerPassword"
                      className="w-full h-12 px-4 pr-12 rounded-xl border border-border-subtle bg-surface-bg text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition"
                      placeholder="Mínimo de 12 caracteres"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      aria-label="Mostrar ou ocultar senha"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main p-2 cursor-pointer"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                    >
                      {showRegisterPassword ? <Icon name="eye"/> : <Icon name="eyeSlash"/>}
                    </button>
                  </div>
                  <div className="mt-2">
                    <div className="w-full h-1 bg-border-subtle rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${passwordStrength.percent}%`,
                          backgroundColor: passwordStrength.color,
                        }}
                      />
                    </div>
                    <small className="text-xs text-text-muted mt-1 block">{passwordStrength.label}</small>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold mb-1.5">
                    Confirme sua senha
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      className="w-full h-12 px-4 pr-12 rounded-xl border border-border-subtle bg-surface-bg text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition"
                      placeholder="Digite a senha novamente"
                      value={registerForm.confirmPassword}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      aria-label="Mostrar ou ocultar senha"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main p-2 cursor-pointer"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <Icon name="eye" /> : <Icon name="eyeSlash" />}
                    </button>
                  </div>
                </div>

                <Button type="submit">Continuar <Icon name="arrowRight" /></Button>
              </form>
            )}

            {registerStep === 2 && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 sm:space-y-5 animate-fadeIn">
                <Input
                  label="CPF"
                  type="text"
                  id="cpf"
                  placeholder="000.000.000-00"
                  value={registerForm.cpf}
                  onChange={handleCpfChange}
                  maxLength={14}
                  required
                />

                <div>
                  <label className="block text-sm font-semibold mb-1.5">Gênero Biológico</label>
                  <div className="flex gap-6 pt-1">
                    <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                      <input
                        type="radio"
                        name="gender"
                        value="M"
                        checked={registerForm.gender === 'M'}
                        onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'M' }))}
                        className="accent-vitaly-primary w-4 h-4 cursor-pointer"
                      />
                      Masculino
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                      <input
                        type="radio"
                        name="gender"
                        value="F"
                        checked={registerForm.gender === 'F'}
                        onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'F' }))}
                        className="accent-vitaly-primary w-4 h-4 cursor-pointer"
                      />
                      Feminino
                    </label>
                  </div>
                </div>

                <div>
                  <label htmlFor="birthDate" className="block text-sm font-semibold mb-1.5">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    id="birthDate"
                    className="w-full h-12 px-4 rounded-xl border border-border-subtle bg-surface-bg text-text-main focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition"
                    value={registerForm.birthDate}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                    required
                  />
                </div>

                {/* 1. Checkbox - Termos de Uso */}
                <div className="flex items-start gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={registerForm.terms}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, terms: e.target.checked }))}
                    className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer"
                    required
                  />
                  <label htmlFor="terms" className="text-xs text-text-muted leading-relaxed cursor-pointer select-none">
                    Li e aceito os{' '}
                    <Link 
                      to={ROUTE_PATHS.TERMS} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-vitaly-primary font-semibold hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Termos de Uso
                    </Link>{' '}
                    do VITALY.
                  </label>
                </div>

                {/* 2. Checkbox - Política de Privacidade */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="privacy"
                    checked={registerForm.privacy}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, privacy: e.target.checked }))}
                    className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer"
                    required
                  />
                  <label htmlFor="privacy" className="text-xs text-text-muted leading-relaxed cursor-pointer select-none">
                    Li e aceito a{' '}
                    <Link 
                      to={ROUTE_PATHS.PRIVACY} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-vitaly-primary font-semibold hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Política de Privacidade
                    </Link>{' '}
                    do VITALY.
                  </label>
                </div>

                {/* 3. Checkbox - Consentimento de Marketing (Opcional) */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="marketingConsent"
                    checked={registerForm.marketingConsent}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, marketingConsent: e.target.checked }))}
                    className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer"
                  />
                  <label htmlFor="marketingConsent" className="text-xs text-text-muted leading-relaxed cursor-pointer select-none">
                    Aceito receber novidades, lembretes de saúde e comunicações operacionais por e-mail (opcional).
                  </label>
                </div>

                <Button 
                  className="text-lg disabled:opacity-50 disabled:cursor-not-allowed" 
                  type="submit" 
                  disabled={!registerForm.terms || !registerForm.privacy || authLoading}
                >
                  {authLoading ? 'Cadastrando...' : 'Finalizar Cadastro'}
                </Button>
              </form>
            )}

            <p className="text-center text-sm text-text-muted mt-8">
              Já possui uma conta?{' '}
              <button type="button" className="text-vitaly-primary font-bold hover:underline cursor-pointer" onClick={() => handleSwitchTab('login')}>
                Fazer login
              </button>
            </p>
          </div>
        </div>
      </section>

      {toast && (
        <div
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md px-5 py-4 rounded-xl text-white shadow-2xl transition-all duration-300 z-50 ${
            toast.type === 'success' ? 'bg-success' : 'bg-sos'
          }`}
          role="alert"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </main>
  );
}