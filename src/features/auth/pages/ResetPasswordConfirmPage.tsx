import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { authService } from '@/services/authService';
import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import { AuthPasswordInput, AuthButton } from '@/components/ui';

type ToastType = 'success' | 'error';

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return {
      score: 0,
      label: 'Digite uma nova senha segura',
      percent: 0,
      color: '#cbd5e1',
    };
  }
  if (score === 1)
    return { score, label: 'Senha fraca', percent: 25, color: '#dc2626' };
  if (score === 2)
    return { score, label: 'Senha média', percent: 50, color: '#d97706' };
  if (score === 3)
    return { score, label: 'Senha boa', percent: 75, color: '#0d9488' };
  return {
    score,
    label: 'Senha forte',
    percent: 100,
    color: '#15803d',
  };
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.trim()) return data;

    if (data && typeof data === 'object') {
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const value = (data as Record<string, unknown>)[firstKey];
        if (Array.isArray(value) && value.length > 0) return String(value[0]);
        if (typeof value === 'string') return value;
      }
    }

    if (error.response?.status === 429) {
      return 'Muitas tentativas. Tente novamente em alguns minutos.';
    }

    return error.message || 'Erro ao redefinir a senha.';
  }

  return error instanceof Error ? error.message : 'Erro ao redefinir a senha.';
}

export function ResetPasswordConfirmPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  useTheme();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(password),
    [password],
  );

  const rules = useMemo(
    () => [{ label: 'Pelo menos 14 caracteres', ok: password.length >= 14 }],
    [password],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      setToast({
        message: 'Token de recuperação ausente ou inválido.',
        type: 'error',
      });
      return;
    }

    if (!password || !confirmPassword) {
      setToast({
        message: 'Preencha os dois campos de senha.',
        type: 'error',
      });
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

    setIsLoading(true);

    try {
      await authService.passwordResetConfirm({
        token,
        new_password1: password,
        new_password2: confirmPassword,
      });

      setIsSuccess(true);
      setToast({
        message: 'Senha redefinida com sucesso!',
        type: 'success',
      });
    } catch (error: unknown) {
      setToast({ message: getErrorMessage(error), type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (!token) {
      return (
        <div className="animate-fadeIn py-2 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-900">
            Link inválido ou expirado
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-slate-600">
            O link de recuperação está incompleto ou expirou. Solicite um novo
            e-mail de redefinição para continuar.
          </p>
          <AuthButton
            type="button"
            onClick={() => navigate(ROUTE_PATHS.FORGOT_PASSWORD)}
          >
            Solicitar novo link
          </AuthButton>
        </div>
      );
    }

    if (isSuccess) {
      return (
        <div className="animate-fadeIn py-2 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-[#0f766e]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-900">
            Senha redefinida!
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-slate-600">
            Sua nova senha já está ativa. Você já pode entrar na sua conta com
            as novas credenciais.
          </p>
          <AuthButton
            type="button"
            onClick={() => navigate(ROUTE_PATHS.LOGIN)}
          >
            Ir para o login
          </AuthButton>
        </div>
      );
    }

    return (
      <div className="animate-fadeIn">
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Defina sua nova senha
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Escolha uma senha forte e exclusiva para proteger seu prontuário.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <AuthPasswordInput
              label="Nova senha"
              id="newPassword"
              placeholder="Mínimo de 14 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

            <ul className="mt-2.5 space-y-1">
              {rules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-1.5 text-xs ${
                    rule.ok ? 'font-medium text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center">
                    {rule.ok ? <Check className="h-3.5 w-3.5" /> : '•'}
                  </span>
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <AuthPasswordInput
              label="Confirme a nova senha"
              id="confirmNewPassword"
              placeholder="Digite a senha novamente"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            {confirmPassword && confirmPassword !== password && (
              <small className="mt-1 block text-xs font-medium text-red-600">
                As senhas não coincidem.
              </small>
            )}
          </div>

          <AuthButton type="submit" isLoading={isLoading}>
            Redefinir senha
          </AuthButton>
        </form>
      </div>
    );
  };

  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Quase pronto para voltar."
            description="Crie uma senha forte para proteger seu histórico de saúde. Recomendamos usar uma combinação exclusiva que você não utilize em outros serviços."
            benefits={[
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Senha forte',
                desc: 'Use letras maiúsculas, números e caracteres especiais.',
              },
              {
                icon: <Lock className="h-5 w-5" />,
                title: 'Uso exclusivo',
                desc: 'Não reutilize senhas de outros sites ou serviços.',
              },
            ]}
          />
        }
      >
        <div className="mb-5 flex items-center justify-center lg:hidden">
          <Link to={ROUTE_PATHS.HOMEPAGE} className="inline-flex items-center">
            <span className="app-logo-frame">
              <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.LOGIN)}
          className="
            mb-5 inline-flex cursor-pointer items-center gap-1.5
            text-xs font-semibold text-[#0f766e] hover:underline
          "
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o login
        </button>

        {renderContent()}
      </AuthPageShell>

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
