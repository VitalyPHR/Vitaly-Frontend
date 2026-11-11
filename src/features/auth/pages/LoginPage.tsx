import {
  type FormEvent,
  type MouseEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';

import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import {
  AuthInput,
  AuthPasswordInput,
  AuthButton,
} from '@/components/ui';
import {
  LegalModal,
  type LegalDocument,
} from '@/components/auth/LegalModal';

type ToastType = 'success' | 'error';

type LoginForm = { email: string; password: string };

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
const isValidEmail = (email: string) => emailRegex.test(email);

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password)
    return { score: 0, label: 'Digite uma senha', percent: 0, color: 'rgba(255,255,255,0.4)' };
  if (score === 1) return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  if (score === 2) return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  if (score === 3) return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  return { score, label: 'Senha forte', percent: 100, color: '#48cae4' };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: { pathname?: string } } | null)
    ?.from?.pathname;

  const { login, register, loginWithGoogle } = useAuth();
  const [activeLegal, setActiveLegal] = useState<LegalDocument | null>(null);

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);
  const [authLoading, setAuthLoading] = useState(false);

  const [loginForm, setLoginForm] = useState<LoginForm>({ email: '', password: '' });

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

  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(registerForm.password),
    [registerForm.password],
  );

  const applyCpfMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return cleaned.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    if (cleaned.length <= 9)
      return cleaned.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 11) return;
    setRegisterForm((prev) => ({ ...prev, cpf: applyCpfMask(raw) }));
  };

  const handleSwitchTab = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    if (tab === 'register') setRegisterStep(1);
  };

  // ── Login ──────────────────────────────────────────────────
  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { email, password } = loginForm;

    if (!email || !password) return setToast({ message: 'Preencha todos os campos.', type: 'error' });
    if (!isValidEmail(email)) return setToast({ message: 'Digite um e-mail válido.', type: 'error' });

    setAuthLoading(true);
    try {
      await login(email, password);
      setToast({ message: 'Login realizado com sucesso!', type: 'success' });
      navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
    } catch (error: any) {
      setToast({
        message: error?.response?.data?.detail || error?.message || 'Erro ao fazer login.',
        type: 'error',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  // ── Registro Passo 1 ───────────────────────────────────────
  const handleRegisterStep1Next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword } = registerForm;

    if (!name || !email || !password || !confirmPassword)
      return setToast({ message: 'Preencha todos os campos obrigatórios.', type: 'error' });
    if (!isValidEmail(email))
      return setToast({ message: 'Digite um e-mail válido.', type: 'error' });
    if (password.length < 14)
      return setToast({ message: 'A senha precisa ter pelo menos 14 caracteres.', type: 'error' });
    if (password !== confirmPassword)
      return setToast({ message: 'As senhas não coincidem.', type: 'error' });

    setRegisterStep(2);
  };

  // ── Registro Passo 2 ───────────────────────────────────────
  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const {
      name, email, password, confirmPassword, cpf, gender, birthDate,
      terms, privacy, marketingConsent,
    } = registerForm;

    if (!birthDate)
      return setToast({ message: 'A data de nascimento é obrigatória.', type: 'error' });

    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11)
      return setToast({ message: 'CPF deve conter exatamente 11 dígitos.', type: 'error' });

    const age = new Date().getFullYear() - new Date(birthDate).getFullYear();
    if (age < 16)
      return setToast({ message: 'Você deve ter pelo menos 16 anos.', type: 'error' });

    if (!terms || !privacy)
      return setToast({
        message: 'Você precisa aceitar os Termos de Uso e a Política de Privacidade.',
        type: 'error',
      });

    setAuthLoading(true);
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
        name: '', email: '', password: '', confirmPassword: '', cpf: '',
        gender: 'M', birthDate: '', terms: false, privacy: false, marketingConsent: false,
      });
    } catch (error: any) {
      const responseData = error?.response?.data;
      const fieldError = responseData && typeof responseData === 'object'
        ? Object.entries(responseData).find(([, value]) =>
            typeof value === 'string' ||
            (Array.isArray(value) && typeof value[0] === 'string'),
          )
        : undefined;
      const validationMessage = fieldError
        ? `${fieldError[0]}: ${Array.isArray(fieldError[1]) ? fieldError[1][0] : fieldError[1]}`
        : undefined;
      setToast({
        message:
          responseData?.detail ||
          responseData?.message ||
          validationMessage ||
          'Erro ao cadastrar.',
        type: 'error',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(ROUTE_PATHS.FORGOT_PASSWORD);
  };

  // ── Google ─────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    if (authLoading) return;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const googleApi = (window as any).google;

    if (!clientId)
      return setToast({ message: 'Google Client ID não configurado no frontend.', type: 'error' });
    if (!googleApi?.accounts?.oauth2)
      return setToast({ message: 'Google Identity Services ainda não carregou. Tente novamente.', type: 'error' });

    const showGoogleError = (error: unknown) => {
      const failure = error as {
        response?: { data?: { detail?: string } };
        message?: string;
      };
      setToast({
        message: failure.response?.data?.detail || failure.message || 'Erro ao autenticar com Google.',
        type: 'error',
      });
      setAuthLoading(false);
    };

    setAuthLoading(true);
    try {
      const tokenClient = googleApi.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response: { access_token?: string; error?: string }) => {
          try {
            if (response.error) throw new Error(response.error);
            if (!response.access_token) throw new Error('Token de acesso do Google não foi retornado.');
            const user = await loginWithGoogle(response.access_token);
            if (!user) throw new Error('Não foi possível carregar sua sessão. Tente entrar novamente.');
            setToast({ message: 'Login com Vitaly realizado com sucesso!', type: 'success' });
            navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
          } catch (error: unknown) {
            showGoogleError(error);
          } finally {
            setAuthLoading(false);
          }
        },
        error_callback: (error: { type?: string }) => {
          showGoogleError(new Error(
            error.type === 'popup_closed'
              ? 'A janela do Google foi fechada. Tente novamente.'
              : 'Não foi possível abrir o login do Google. Verifique se o navegador permite pop-ups.',
          ));
        },
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (error: unknown) {
      showGoogleError(error);
    }
  };

  // ── Render ─────────────────────────────────────────────────
  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Cuidar da sua saúde ficou mais simples."
            description="Organize seus medicamentos, tratamentos e informações importantes de saúde em um único lugar, com segurança e praticidade."
            benefits={[
              { icon: <Icon name="laptopMedical" />, title: 'Informações organizadas', desc: 'Tenha seus dados de saúde sempre acessíveis.' },
              { icon: <Icon name="stethoscope" />, title: 'Cuidado preventivo', desc: 'Acompanhe tratamentos e medicamentos.' },
              { icon: <Icon name="heartPulse" />, title: 'Emergência quando importa', desc: 'Acesse informações críticas rapidamente.' },
            ]}
          />
        }
      >
        {/* Logo mobile */}
        <div className="lg:hidden mb-6 flex items-center justify-center">
          <img
            src={logoVitaly}
            alt="Vitaly"
            className="h-16 w-auto brightness-0 invert object-contain"
          />
        </div>

        {/* ═══════════════ LOGIN ═══════════════ */}
        <div className={activeTab === 'login' ? 'block animate-fadeIn' : 'hidden'}>
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Bem-vindo de volta!
            </h2>
            <p className="mt-1 text-sm text-white/70">
              Entre na sua conta para continuar cuidando da sua saúde.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <AuthInput
              label="E-mail"
              type="email"
              id="loginEmail"
              placeholder="seuemail@exemplo.com"
              value={loginForm.email}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
              autoComplete="email"
              required
            />

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="loginPassword" className="text-sm font-semibold text-white">
                  Senha
                </label>
                <a
                  href="#"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-white underline-offset-2 hover:underline"
                >
                  Esqueci minha senha
                </a>
              </div>
              <AuthPasswordInput
                id="loginPassword"
                placeholder="Digite sua senha"
                value={loginForm.password}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
            </div>

            <AuthButton type="submit">Entrar</AuthButton>
          </form>

          <div className="my-6 flex items-center gap-4 text-xs text-white/60">
            <hr className="flex-1 border-white/20" />
            <span>ou</span>
            <hr className="flex-1 border-white/20" />
          </div>

          <AuthButton variant="glass" type="button" onClick={handleGoogleLogin} disabled={authLoading}>
            <span className="text-base font-bold text-white">
              <Icon name="google" />
            </span>
            Continuar com Google
          </AuthButton>

          <p className="mt-6 text-center text-sm text-white/70">
            Ainda não possui uma conta?{' '}
            <button
              type="button"
              className="cursor-pointer font-bold text-white underline-offset-2 hover:underline"
              onClick={() => handleSwitchTab('register')}
            >
              Criar minha conta
            </button>
          </p>
        </div>

        {/* ═══════════════ REGISTRO ═══════════════ */}
        <div className={activeTab === 'register' ? 'block animate-fadeIn' : 'hidden'}>
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Etapa {registerStep} de 2
              </span>
              {registerStep === 2 && (
                <button
                  type="button"
                  onClick={() => setRegisterStep(1)}
                  className="flex cursor-pointer items-center gap-1 rounded-md border border-white/30 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                 <Icon name="arrowLeft" size='sm' />
                  Voltar
                </button>
              )}
            </div>

            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: registerStep === 1 ? '50%' : '100%' }}
              />
            </div>

            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              {registerStep === 1 ? 'Crie sua conta' : 'Informações Pessoais'}
            </h2>
            <p className="mt-1 text-sm text-white/70">
              {registerStep === 1
                ? 'Informe seus dados de acesso ao VITALY.'
                : 'Complete seu perfil para personalizarmos seu atendimento.'}
            </p>
          </div>

          {/* ── Passo 1 ── */}
          {registerStep === 1 && (
            <form onSubmit={handleRegisterStep1Next} className="space-y-4">
              <AuthInput
                label="Nome completo"
                type="text"
                id="registerName"
                placeholder="Digite seu nome completo"
                value={registerForm.name}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, name: e.target.value }))}
                autoComplete="name"
                required
              />
              <AuthInput
                type="email"
                id="registerEmail"
                label="E-mail"
                placeholder="seuemail@exemplo.com"
                value={registerForm.email}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, email: e.target.value }))}
                autoComplete="email"
                required
              />
              <div>
                <AuthPasswordInput
                  label="Crie uma senha"
                  id="registerPassword"
                  placeholder="Mínimo de 14 caracteres"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                  autoComplete="new-password"
                  required
                />
                <div className="mt-2">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${passwordStrength.percent}%`,
                        backgroundColor: passwordStrength.color,
                      }}
                    />
                  </div>
                  <small className="mt-1 block text-xs text-white/70">
                    {passwordStrength.label}
                  </small>
                </div>
              </div>
              <AuthPasswordInput
                label="Confirme sua senha"
                id="confirmPassword"
                placeholder="Digite a senha novamente"
                value={registerForm.confirmPassword}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                autoComplete="new-password"
                required
              />
              <AuthButton type="submit">
                Continuar <Icon name="arrowRight" />
              </AuthButton>
            </form>
          )}

          {/* ── Passo 2 ── */}
          {registerStep === 2 && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <AuthInput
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
                <label className="mb-1.5 block text-sm font-semibold text-white">
                  Gênero biológico
                </label>
                <div className="flex gap-6 pt-1">
                  {(['M', 'F'] as const).map((g) => (
                    <label
                      key={g}
                      className="flex cursor-pointer select-none items-center gap-2 text-sm text-white"
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={registerForm.gender === g}
                        onChange={() => setRegisterForm((prev) => ({ ...prev, gender: g }))}
                        className="h-4 w-4 cursor-pointer accent-white"
                      />
                      {g === 'M' ? 'Masculino' : 'Feminino'}
                    </label>
                  ))}
                </div>
              </div>

              <AuthInput
                label="Data de nascimento"
                type="date"
                id="birthDate"
                className="cursor-pointer [&::-webkit-calendar-picker-indicator]:invert"
                value={registerForm.birthDate}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                required
              />

              <div className="flex flex-col gap-3 pt-2">

              {/* Termos */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={registerForm.terms}
                  onChange={(e) =>
                    setRegisterForm((prev) => ({ ...prev, terms: e.target.checked }))
                  }
                  className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer shrink-0"
                  required
                />
                <label
                  htmlFor="terms"
                  className="text-xs text-white/80 leading-relaxed cursor-pointer select-none"
                >
                  Li e aceito os{' '}
                  <button
                    type="button"
                    onClick={() => setActiveLegal('terms')}
                    className="text-white font-semibold hover:underline cursor-pointer"
                  >
                    Termos de Uso
                  </button>{' '}
                  do VITALY.
                </label>
              </div>

              {/* Privacidade */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="privacy"
                  checked={registerForm.privacy}
                  onChange={(e) =>
                    setRegisterForm((prev) => ({ ...prev, privacy: e.target.checked }))
                  }
                  className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer shrink-0"
                  required
                />
                <label
                  htmlFor="privacy"
                  className="text-xs text-white/80 leading-relaxed cursor-pointer select-none"
                >
                  Li e aceito a{' '}
                  <button
                    type="button"
                    onClick={() => setActiveLegal('privacy')}
                    className="text-white font-semibold hover:underline cursor-pointer"
                  >
                    Política de Privacidade
                  </button>{' '}
                  do VITALY.
                </label>
              </div>

              {/* Marketing */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="marketingConsent"
                  checked={registerForm.marketingConsent}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, marketingConsent: e.target.checked }))}
                  className="w-4 h-4 mt-0.5 rounded accent-vitaly-primary cursor-pointer shrink-0"
                />
                <label htmlFor="marketingConsent" className="text-xs text-white/80 leading-relaxed cursor-pointer select-none">
                  Aceito receber novidades, lembretes de saúde e comunicações operacionais por e-mail (opcional).
                </label>
              </div>
            </div>


              <AuthButton
                type="submit"
                disabled={!registerForm.terms || !registerForm.privacy || authLoading}
              >
                {authLoading ? 'Cadastrando...' : 'Finalizar Cadastro'}
              </AuthButton>
            </form>
          )}

          <p className="text-center text-sm text-white/70 mt-8">
            Já possui uma conta?{' '}
            <button
              type="button"
              className="text-white font-bold hover:underline cursor-pointer"
              onClick={() => handleSwitchTab('login')}
            >
              Fazer login
            </button>
          </p>
        </div>
      </AuthPageShell>

      <LegalModal
        isOpen={activeLegal !== null}
        document={activeLegal}
        onClose={() => setActiveLegal(null)}
        onAccept={() => {
          if (activeLegal === 'terms') {
            setRegisterForm((prev) => ({ ...prev, terms: true }));
          } else if (activeLegal === 'privacy') {
            setRegisterForm((prev) => ({ ...prev, privacy: true }));
          }
          setActiveLegal(null);
        }}
      />

      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`
            fixed bottom-6 right-6 z-50 flex items-center gap-3
            rounded-2xl border px-5 py-3.5 text-sm font-medium text-white
            shadow-2xl backdrop-blur-xl
            ${
              toast.type === 'success'
                ? 'border-emerald-400/30 bg-emerald-600/90'
                : 'border-red-400/30 bg-red-600/90'
            }
          `}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Fechar aviso"
            className="ml-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </>
  );
}
