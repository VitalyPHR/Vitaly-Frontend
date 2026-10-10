import { type FormEvent, type MouseEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  type FormEvent,
  type MouseEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import {
  AuthInput,
  AuthPasswordInput,
  AuthButton,
} from '@/components/ui';

// ─────────────────────────────────────────────────────────────
// Tipagens e utilitários
// ─────────────────────────────────────────────────────────────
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
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return {
      score: 0,
      label: 'Digite uma senha',
      percent: 0,
      color: 'rgba(255,255,255,0.4)',
    };
  }
  if (score === 1)
    return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  if (score === 2)
    return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  if (score === 3)
    return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  return {
    score,
    label: 'Senha forte',
    percent: 100,
    color: '#48cae4',
  };
}

// ─────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: { pathname?: string } } | null)
    ?.from?.pathname;
  useTheme();

  const { login, register, loginWithGoogle } = useAuth();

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

  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(
    null,
  );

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
    const masked = applyCpfMask(raw);
    setRegisterForm((prev) => ({ ...prev, cpf: masked }));
  };

  const handleSwitchTab = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    if (tab === 'register') {
      setRegisterStep(1);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Login
  // ─────────────────────────────────────────────────────────────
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
      navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.message ||
        'Erro ao fazer login.';
      setToast({ message, type: 'error' });
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Registro — Passo 1
  // ─────────────────────────────────────────────────────────────
  const handleRegisterStep1Next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword } = registerForm;

    if (!name || !email || !password || !confirmPassword) {
      setToast({
        message: 'Preencha todos os campos obrigatórios.',
        type: 'error',
      });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    if (password.length < 14) {
      setToast({
        message: 'A senha precisa ter pelo menos 14 caracteres.',
        type: 'error',
      });
      return;
    }

    if (password !== confirmPassword) {
      setToast({ message: 'As senhas não coincidem.', type: 'error' });
      return;
    }

    setRegisterStep(2);
  };

  // ─────────────────────────────────────────────────────────────
  // Registro — Passo 2
  // ─────────────────────────────────────────────────────────────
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
    } = registerForm;

    if (!birthDate) {
      setToast({
        message: 'A data de nascimento é obrigatória.',
        type: 'error',
      });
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
      setToast({
        message: 'Você deve ter pelo menos 16 anos.',
        type: 'error',
      });
      return;
    }

    if (!terms) {
      setToast({
        message:
          'Você precisa aceitar os termos e a política de privacidade.',
        type: 'error',
      });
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

      setToast({
        message: 'Cadastro realizado com sucesso!',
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
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Erro ao cadastrar.';
      setToast({ message, type: 'error' });
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Recuperação de senha
  // ─────────────────────────────────────────────────────────────
  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(ROUTE_PATHS.FORGOT_PASSWORD);
  };

  // ─────────────────────────────────────────────────────────────
  // Login com Google
  // ─────────────────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const googleApi = (
      window as Window & {
        google?: {
          accounts?: {
            oauth2?: {
              initTokenClient: (config: {
                client_id: string;
                scope: string;
                callback: (response: {
                  access_token?: string;
                  error?: string;
                }) => void;
              }) => {
                requestAccessToken: (options?: { prompt?: string }) => void;
              };
            };
          };
        };
      }
    ).google;

    if (!clientId) {
      setToast({
        message: 'Google Client ID não configurado no frontend.',
        type: 'error',
      });
      return;
    }

    if (!googleApi?.accounts?.oauth2) {
      setToast({
        message:
          'Google Identity Services ainda não carregou. Tente novamente.',
        type: 'error',
      });
      return;
    }

    try {
      const tokenClient = googleApi.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response) => {
          if (response.error) throw new Error(response.error);
          if (!response.access_token)
            throw new Error('Token de acesso do Google não foi retornado.');

          await loginWithGoogle(response.access_token, undefined);
          setToast({
            message: 'Login com Vitaly realizado com sucesso!',
            type: 'success',
          });
          navigate(redirectTo || ROUTE_PATHS.DASHBOARD, { replace: true });
        },
      });

      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (error: any) {
      const message = error?.message || 'Erro ao autenticar com Google.';
      setToast({ message, type: 'error' });
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Cuidar da sua saúde ficou mais simples."
            description="Organize seus medicamentos, tratamentos e informações importantes de saúde em um único lugar, com segurança e praticidade."
            benefits={[
              {
                icon: <Icon name="laptopMedical" />,
                title: 'Informações organizadas',
                desc: 'Tenha seus dados de saúde sempre acessíveis.',
              },
              {
                icon: <Icon name="stethoscope" />,
                title: 'Cuidado preventivo',
                desc: 'Acompanhe tratamentos e medicamentos.',
              },
              {
                icon: <Icon name="heartPulse" />,
                title: 'Emergência quando importa',
                desc: 'Acesse informações críticas rapidamente.',
              },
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

        {/* ═══════════════════ LOGIN ═══════════════════ */}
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
                  className="text-sm font-semibold text-white"
                >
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
                onChange={(e) =>
                  setLoginForm((prev) => ({ ...prev, password: e.target.value }))
                }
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

          <AuthButton variant="glass" type="button" onClick={handleGoogleLogin}>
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

        {/* ═══════════════════ REGISTRO ═══════════════════ */}
        <div className={activeTab === 'register' ? 'block animate-fadeIn' : 'hidden'}>
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Etapa {registerStep} de 2
              </span>
              {registerStep === 2 && (
                <button
                  type="button"
                  onClick={() => setRegisterStep(1)}
                  className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-white underline-offset-2 hover:underline"
                >
                  ← Voltar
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
                onChange={(e) =>
                  setRegisterForm((prev) => ({ ...prev, name: e.target.value }))
                }
                autoComplete="name"
                required
              />

              <AuthInput
                type="email"
                id="registerEmail"
                label="E-mail"
                placeholder="seuemail@exemplo.com"
                value={registerForm.email}
                onChange={(e) =>
                  setRegisterForm((prev) => ({ ...prev, email: e.target.value }))
                }
                autoComplete="email"
                required
              />

              <div>
                <AuthPasswordInput
                  label="Crie uma senha"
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
                onChange={(e) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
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
                        onChange={() =>
                          setRegisterForm((prev) => ({ ...prev, gender: g }))
                        }
                        className="h-4 w-4 cursor-pointer accent-white"
                      />
                      {g === 'M' ? 'Masculino' : 'Feminino'}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="birthDate"
                  className="mb-1.5 block text-sm font-semibold text-white"
                >
                  Data de nascimento
                </label>
                <input
                  type="date"
                  id="birthDate"
                  className="
                    h-12 w-full rounded-xl px-4
                    border border-white/20 bg-white/10
                    text-white
                    transition
                    focus:border-cyan-300/60 focus:bg-white/20
                    focus:outline-none focus:ring-2 focus:ring-cyan-300
                  "
                  value={registerForm.birthDate}
                  onChange={(e) =>
                    setRegisterForm((prev) => ({
                      ...prev,
                      birthDate: e.target.value,
                    }))
                  }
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
      </AuthPageShell>

      {/* ═══════════════════ TOAST ═══════════════════ */}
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
            className="ml-2 cursor-pointer font-bold text-white/70 hover:text-white"
          >
            ✕
          </button>
        </motion.div>
      )}
    </>
  );
}