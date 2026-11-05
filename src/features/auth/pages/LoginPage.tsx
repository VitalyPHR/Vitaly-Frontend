import {
  type FormEvent,
  type MouseEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Laptop,
  Stethoscope,
  XCircle,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import logoVitaly from '@/assets/logo-vitaly.svg';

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

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleErrorResponse {
  type?: string;
  message?: string;
}

interface GoogleAccountsOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    prompt?: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: GoogleErrorResponse) => void;
  }) => {
    requestAccessToken: (options?: { prompt?: string }) => void;
  };
}

const DEFAULT_GOOGLE_CLIENT_ID =
  '665413028557-fenhajtqff5susp9qanrbk0l5dama5on.apps.googleusercontent.com';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidEmail = (email: string) => emailRegex.test(email);

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password)
    return {
      score: 0,
      label: 'Mínimo de 14 caracteres, letras maiúsculas, números e símbolos',
      percent: 0,
      color: '#cbd5e1',
    };
  if (score === 1)
    return { score, label: 'Senha fraca', percent: 25, color: '#dc2626' };
  if (score === 2)
    return { score, label: 'Senha média', percent: 50, color: '#d97706' };
  if (score === 3)
    return { score, label: 'Senha boa', percent: 75, color: '#0d9488' };
  return { score, label: 'Senha forte', percent: 100, color: '#15803d' };
}

function extractApiError(error: unknown, fallback: string): string {
  const err = error as {
    message?: string;
    response?: {
      data?: {
        detail?: string;
        message?: string;
        error?: string;
        non_field_errors?: string[];
      };
    };
  };
  return (
    err?.response?.data?.detail ||
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.response?.data?.non_field_errors?.[0] ||
    err?.message ||
    fallback
  );
}

/**
 * Garante que o script Google Identity Services esteja carregado no DOM
 * antes de iniciar o fluxo OAuth2.
 */
function ensureGoogleOAuth2(): Promise<GoogleAccountsOAuth2> {
  return new Promise((resolve, reject) => {
    const getApi = () =>
      (
        window as Window & {
          google?: { accounts?: { oauth2?: GoogleAccountsOAuth2 } };
        }
      ).google?.accounts?.oauth2;

    const existing = getApi();
    if (existing) {
      resolve(existing);
      return;
    }

    let script = document.querySelector<HTMLScriptElement>(
      'script[src*="accounts.google.com/gsi/client"]',
    );

    if (!script) {
      script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      const api = getApi();
      if (api) {
        window.clearInterval(interval);
        resolve(api);
      } else if (attempts >= 40) {
        window.clearInterval(interval);
        reject(
          new Error(
            'Não foi possível carregar o serviço de autenticação do Google. Verifique sua conexão.',
          ),
        );
      }
    }, 150);
  });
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
  const [googleLoading, setGoogleLoading] = useState(false);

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

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(registerForm.password),
    [registerForm.password],
  );

  const applyCpfMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6)
      return cleaned.replace(/(\d{3})(\d{1,3})/, '$1.$2');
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

  // ── Login tradicional ──────────────────────────────────────
  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { email, password } = loginForm;

    if (!email || !password)
      return setToast({
        message: 'Preencha seu e-mail e senha para entrar.',
        type: 'error',
      });
    if (!isValidEmail(email))
      return setToast({
        message: 'Digite um endereço de e-mail válido.',
        type: 'error',
      });

    setAuthLoading(true);
    try {
      await login(email, password);
      setToast({ message: 'Login realizado com sucesso!', type: 'success' });
      navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
    } catch (error: unknown) {
      setToast({
        message: extractApiError(error, 'Erro ao fazer login.'),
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
      return setToast({
        message: 'Preencha todos os campos obrigatórios.',
        type: 'error',
      });
    if (!isValidEmail(email))
      return setToast({
        message: 'Digite um endereço de e-mail válido.',
        type: 'error',
      });
    if (password.length < 14)
      return setToast({
        message: 'A senha precisa ter pelo menos 14 caracteres.',
        type: 'error',
      });
    if (password !== confirmPassword)
      return setToast({
        message: 'As senhas digitadas não coincidem.',
        type: 'error',
      });

    setRegisterStep(2);
  };

  // ── Registro Passo 2 ───────────────────────────────────────
  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const {
      name,
      email,
      password,
      confirmPassword,
      cpf,
      gender,
      birthDate,
      terms,
      privacy,
      marketingConsent,
    } = registerForm;

    if (!birthDate)
      return setToast({
        message: 'A data de nascimento é obrigatória.',
        type: 'error',
      });

    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11)
      return setToast({
        message: 'O CPF deve conter exatamente 11 dígitos.',
        type: 'error',
      });

    const age = new Date().getFullYear() - new Date(birthDate).getFullYear();
    if (age < 16)
      return setToast({
        message: 'Você deve ter pelo menos 16 anos para criar uma conta titular.',
        type: 'error',
      });

    if (!terms || !privacy)
      return setToast({
        message:
          'Você precisa aceitar os Termos de Uso e a Política de Privacidade.',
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

      setToast({
        message: 'Conta criada com sucesso! Faça login para continuar.',
        type: 'success',
      });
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
    } catch (error: unknown) {
      setToast({
        message: extractApiError(error, 'Erro ao concluir o cadastro.'),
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

  // ── Login Social com Google (Corrigido e Resiliente) ───────
  const handleGoogleLogin = async () => {
    const clientId = (
      import.meta.env.VITE_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID
    ).trim();

    if (!clientId) {
      setToast({
        message: 'Google Client ID não configurado no ambiente.',
        type: 'error',
      });
      return;
    }

    setGoogleLoading(true);
    try {
      const oauth2 = await ensureGoogleOAuth2();

      const tokenClient = oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response: GoogleTokenResponse) => {
          try {
            if (response.error) {
              throw new Error(
                response.error_description ||
                  `Autenticação Google cancelada (${response.error}).`,
              );
            }
            if (!response.access_token) {
              throw new Error('O Google não retornou um token de acesso.');
            }

            await loginWithGoogle(response.access_token, undefined);
            setToast({
              message: 'Autenticado com Google com sucesso!',
              type: 'success',
            });
            navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
          } catch (innerError: unknown) {
            setToast({
              message: extractApiError(
                innerError,
                'Não foi possível autenticar sua conta Google no servidor.',
              ),
              type: 'error',
            });
          } finally {
            setGoogleLoading(false);
          }
        },
        error_callback: (err: GoogleErrorResponse) => {
          setGoogleLoading(false);
          if (err?.type === 'popup_closed') {
            return; // Usuário fechou a janela voluntariamente
          }
          if (err?.type === 'popup_failed_to_open') {
            setToast({
              message:
                'O navegador bloqueou a janela do Google. Permita pop-ups para este site.',
              type: 'error',
            });
            return;
          }
          setToast({
            message:
              err?.message || 'Não foi possível abrir o login com Google.',
            type: 'error',
          });
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (error: unknown) {
      setGoogleLoading(false);
      setToast({
        message: extractApiError(
          error,
          'Erro ao iniciar autenticação com Google.',
        ),
        type: 'error',
      });
    }
  };

  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Cuidar da sua saúde ficou mais simples e seguro."
            description="Organize seu prontuário digital, horários de medicamentos e perfil de emergência em uma interface calma e intuitiva."
            benefits={[
              {
                icon: <Laptop className="h-5 w-5" />,
                title: 'Prontuário sempre à mão',
                desc: 'Histórico clínico, receitas e exames organizados em um só lugar.',
              },
              {
                icon: <Stethoscope className="h-5 w-5" />,
                title: 'Gestão inteligente de medicamentos',
                desc: 'Acompanhe horários, estoque e alertas de interação medicamentosa.',
              },
              {
                icon: <HeartPulse className="h-5 w-5" />,
                title: 'Perfil de emergência e QR Code',
                desc: 'Acesso rápido a alergias e contatos críticos quando mais importa.',
              },
            ]}
          />
        }
      >
        {/* Logo mobile */}
        <div className="mb-5 flex items-center justify-center lg:hidden">
          <Link to={ROUTE_PATHS.HOMEPAGE} className="inline-flex items-center">
            <span className="app-logo-frame">
              <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
            </span>
          </Link>
        </div>

        {/* Seletor de Abas (Entrar / Criar conta) */}
        <div
          role="tablist"
          aria-label="Modo de acesso"
          className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            onClick={() => handleSwitchTab('login')}
            className={`h-9 rounded-lg text-xs font-semibold transition ${
              activeTab === 'login'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Entrar na conta
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            onClick={() => handleSwitchTab('register')}
            className={`h-9 rounded-lg text-xs font-semibold transition ${
              activeTab === 'register'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Criar nova conta
          </button>
        </div>

        {/* ═══════════════ ABA: LOGIN ═══════════════ */}
        {activeTab === 'login' && (
          <div className="animate-fadeIn">
            <div className="mb-5">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Bem-vindo de volta
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Acesse seu prontuário e acompanhe sua rotina de saúde.
              </p>
            </div>

            {/* Botão Google em destaque */}
            <AuthButton
              variant="glass"
              type="button"
              onClick={handleGoogleLogin}
              isLoading={googleLoading}
              loadingText="Conectando ao Google..."
              disabled={authLoading || googleLoading}
            >
              <GoogleColoredIcon />
              <span>Continuar com Google</span>
            </AuthButton>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <hr className="flex-1 border-slate-200" />
              <span>ou entre com seu e-mail</span>
              <hr className="flex-1 border-slate-200" />
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <AuthInput
                label="E-mail"
                type="email"
                id="loginEmail"
                placeholder="voce@exemplo.com"
                value={loginForm.email}
                onChange={(e) =>
                  setLoginForm((prev) => ({ ...prev, email: e.target.value }))
                }
                autoComplete="email"
                required
              />

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="loginPassword"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Senha
                  </label>
                  <a
                    href={ROUTE_PATHS.FORGOT_PASSWORD}
                    onClick={handleForgotPassword}
                    className="text-xs font-semibold text-[#0f766e] hover:underline"
                  >
                    Esqueci minha senha
                  </a>
                </div>
                <AuthPasswordInput
                  id="loginPassword"
                  placeholder="Digite sua senha"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  autoComplete="current-password"
                  required
                />
              </div>

              <AuthButton
                type="submit"
                isLoading={authLoading}
                loadingText="Entrando..."
                disabled={googleLoading}
              >
                Entrar na plataforma
              </AuthButton>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Ainda não possui cadastro?{' '}
              <button
                type="button"
                className="cursor-pointer font-semibold text-[#0f766e] hover:underline"
                onClick={() => handleSwitchTab('register')}
              >
                Criar minha conta gratuitamente
              </button>
            </p>
          </div>
        )}

        {/* ═══════════════ ABA: REGISTRO ═══════════════ */}
        {activeTab === 'register' && (
          <div className="animate-fadeIn">
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                  Passo {registerStep} de 2
                </span>
                {registerStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setRegisterStep(1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Voltar
                  </button>
                )}
              </div>

              <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#0f766e] transition-all duration-300"
                  style={{ width: registerStep === 1 ? '50%' : '100%' }}
                />
              </div>

              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {registerStep === 1 ? 'Crie sua conta' : 'Dados do titular'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {registerStep === 1
                  ? 'Cadastre-se rapidamente com Google ou preencha seus dados.'
                  : 'Complete seu perfil para configurar seu prontuário.'}
              </p>
            </div>

            {/* ── Passo 1 ── */}
            {registerStep === 1 && (
              <>
                <AuthButton
                  variant="glass"
                  type="button"
                  onClick={handleGoogleLogin}
                  isLoading={googleLoading}
                  loadingText="Conectando ao Google..."
                  disabled={authLoading || googleLoading}
                >
                  <GoogleColoredIcon />
                  <span>Cadastrar rapidamente com Google</span>
                </AuthButton>

                <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
                  <hr className="flex-1 border-slate-200" />
                  <span>ou preencha com e-mail</span>
                  <hr className="flex-1 border-slate-200" />
                </div>

                <form onSubmit={handleRegisterStep1Next} className="space-y-3.5">
                  <AuthInput
                    label="Nome completo"
                    type="text"
                    id="registerName"
                    placeholder="Digite seu nome completo"
                    value={registerForm.name}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    autoComplete="name"
                    required
                  />
                  <AuthInput
                    type="email"
                    id="registerEmail"
                    label="E-mail"
                    placeholder="voce@exemplo.com"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    autoComplete="email"
                    required
                  />
                  <div>
                    <AuthPasswordInput
                      label="Crie uma senha segura"
                      id="registerPassword"
                      placeholder="Mínimo de 14 caracteres"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      autoComplete="new-password"
                      required
                    />
                    <div className="mt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${passwordStrength.percent}%`,
                            backgroundColor: passwordStrength.color,
                          }}
                        />
                      </div>
                      <small className="mt-1 block text-xs text-slate-500">
                        {passwordStrength.label}
                      </small>
                    </div>
                  </div>
                  <AuthPasswordInput
                    label="Confirme sua senha"
                    id="confirmPassword"
                    placeholder="Digite a senha novamente"
                    value={registerForm.confirmPassword}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    autoComplete="new-password"
                    required
                  />
                  <AuthButton type="submit" className="mt-2">
                    <span>Continuar</span>
                    <ArrowRight className="h-4 w-4" />
                  </AuthButton>
                </form>
              </>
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Sexo biológico (para referências clínicas)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['M', 'F'] as const).map((g) => {
                      const selected = registerForm.gender === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setRegisterForm((prev) => ({ ...prev, gender: g }))
                          }
                          className={`flex h-11 items-center justify-center rounded-xl border text-xs font-semibold transition ${
                            selected
                              ? 'border-[#0f766e] bg-teal-50/70 text-[#0f766e]'
                              : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {g === 'M' ? 'Masculino' : 'Feminino'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AuthInput
                  label="Data de nascimento"
                  type="date"
                  id="birthDate"
                  value={registerForm.birthDate}
                  onChange={(e) =>
                    setRegisterForm((prev) => ({
                      ...prev,
                      birthDate: e.target.value,
                    }))
                  }
                  required
                />

                <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                  {/* Termos */}
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={registerForm.terms}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          terms: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#0f766e]"
                      required
                    />
                    <label
                      htmlFor="terms"
                      className="cursor-pointer select-none text-xs leading-relaxed text-slate-600"
                    >
                      Li e aceito os{' '}
                      <button
                        type="button"
                        onClick={() => setActiveLegal('terms')}
                        className="cursor-pointer font-semibold text-[#0f766e] hover:underline"
                      >
                        Termos de Uso
                      </button>{' '}
                      do Vitaly.
                    </label>
                  </div>

                  {/* Privacidade */}
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="privacy"
                      checked={registerForm.privacy}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          privacy: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#0f766e]"
                      required
                    />
                    <label
                      htmlFor="privacy"
                      className="cursor-pointer select-none text-xs leading-relaxed text-slate-600"
                    >
                      Li e aceito a{' '}
                      <button
                        type="button"
                        onClick={() => setActiveLegal('privacy')}
                        className="cursor-pointer font-semibold text-[#0f766e] hover:underline"
                      >
                        Política de Privacidade
                      </button>{' '}
                      do Vitaly.
                    </label>
                  </div>

                  {/* Marketing */}
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="marketingConsent"
                      checked={registerForm.marketingConsent}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          marketingConsent: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#0f766e]"
                    />
                    <label
                      htmlFor="marketingConsent"
                      className="cursor-pointer select-none text-xs leading-relaxed text-slate-500"
                    >
                      Desejo receber lembretes de saúde e novidades por e-mail
                      (opcional).
                    </label>
                  </div>
                </div>

                <AuthButton
                  type="submit"
                  isLoading={authLoading}
                  loadingText="Cadastrando..."
                  disabled={
                    !registerForm.terms || !registerForm.privacy || authLoading
                  }
                >
                  Finalizar cadastro
                </AuthButton>
              </form>
            )}
          </div>
        )}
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

      {/* Toast de feedback */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          role="alert"
          className={`
            fixed bottom-6 right-6 z-50 flex max-w-md items-center gap-3
            rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-xl
            ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }
          `}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Fechar aviso"
            className="ml-1 cursor-pointer rounded-lg p-1 text-xs font-bold opacity-60 hover:opacity-100"
          >
            ✕
          </button>
        </motion.div>
      )}
    </>
  );
}

function GoogleColoredIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}
