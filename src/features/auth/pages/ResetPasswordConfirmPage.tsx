import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { authService } from '@/services/authService';
import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import { AuthPasswordInput, AuthButton } from '@/components/ui';

// ─────────────────────────────────────────────────────────────
// Tipagens e utilitários
// ─────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────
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

  // ─────────────────────────────────────────────────────────────
  // Render do conteúdo (por estado)
  // ─────────────────────────────────────────────────────────────
  const renderContent = () => {
    // ── Token ausente ──────────────────────────────────
    if (!token) {
      return (
        <div className="animate-fadeIn py-2 text-center">
          <div
            className="
              mx-auto mb-4 flex h-16 w-16 items-center justify-center
              rounded-full border border-red-400/30 bg-red-500/20
              text-2xl text-red-100 backdrop-blur-md
            "
          >
            <Icon name="exclamationTriangle" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">
            Link inválido
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-white/80">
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

    // ── Sucesso ────────────────────────────────────────
    if (isSuccess) {
      return (
        <div className="animate-fadeIn py-2 text-center">
          <div
            className="
              mx-auto mb-4 flex h-16 w-16 items-center justify-center
              rounded-full border border-white/30 bg-white/20
              text-2xl font-bold text-white backdrop-blur-md
            "
          >
            <Icon name="check" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">
            Senha redefinida!
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-white/80">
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

    // ── Formulário ─────────────────────────────────────
    return (
      <div className="animate-fadeIn">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Defina sua nova senha
          </h2>
          <p className="mt-1 text-sm text-white/70">
            Escolha uma senha forte e diferente da anterior para proteger sua
            conta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nova senha */}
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

            {/* Força da senha */}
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

            {/* Regras */}
            <ul className="mt-3 space-y-1">
              {rules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 text-xs ${
                    rule.ok ? 'text-emerald-300' : 'text-white/50'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center">
                    {rule.ok ? <Icon name="check" /> : '•'}
                  </span>
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Confirmação */}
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
              <small className="mt-1 block text-xs text-red-300">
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

  // ─────────────────────────────────────────────────────────────
  // Render principal
  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Quase pronto para voltar."
            description="Crie uma senha forte para proteger seu histórico de saúde. Recomendamos usar uma combinação única que você não utilize em outros serviços."
            benefits={[
              {
                icon: <Icon name="shieldHalved" />,
                title: 'Senha forte',
                desc: 'Use letras maiúsculas, números e caracteres especiais.',
              },
              {
                icon: <Icon name="lock" />,
                title: 'Uso único',
                desc: 'Não reutilize senhas de outros sites ou serviços.',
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

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.LOGIN)}
          className="
            mb-6 flex cursor-pointer items-center gap-1.5
            text-xs font-semibold text-white underline-offset-2
            transition hover:underline
          "
        >
          ← Voltar para o login
        </button>

        {renderContent()}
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