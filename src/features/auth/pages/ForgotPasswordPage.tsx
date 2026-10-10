import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { authService } from '@/services/authService';
import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import { AuthInput, AuthButton } from '@/components/ui';

type ToastType = 'success' | 'error';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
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
    return error.message || 'Erro ao enviar e-mail de recuperação.';
  }
  return error instanceof Error
    ? error.message
    : 'Erro ao enviar e-mail de recuperação.';
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  useTheme();

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email) {
      setToast({ message: 'Por favor, informe seu e-mail.', type: 'error' });
      return;
    }
    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      await authService.passwordReset({ email });
    } catch (error) {
      // Só mostra erro real para 5xx / network; ignora 4xx de "email não existe"
      if (
        axios.isAxiosError(error) &&
        error.response?.status &&
        error.response.status < 500
      ) {
        // não revela
      } else {
        setToast({ message: getErrorMessage(error), type: 'error' });
        setIsLoading(false);
        return;
      }
    }
    setIsSubmitted(true);
    setToast({ message: 'Instruções enviadas para o seu e-mail!', type: 'success' });
    setIsLoading(false);
  };

  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Recupere o acesso à sua conta."
            description="Não se preocupe! Mantenha suas informações e histórico de saúde seguros. Enviaremos um link direto para você cadastrar uma nova senha."
            benefits={[
              {
                icon: <Icon name="shieldHalved" />,
                title: 'Segurança garantida',
                desc: 'Seus dados continuam protegidos e encriptados.',
              },
              {
                icon: <Icon name="envelope" />,
                title: 'Link de verificação',
                desc: 'Receba as instruções rapidamente no seu e-mail.',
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

        {!isSubmitted ? (
          <div className="animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Esqueceu sua senha?
              </h2>
              <p className="mt-1 text-sm text-white/70">
                Digite o e-mail cadastrado na sua conta. Enviaremos um link de
                redefinição.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AuthInput
                type="email"
                id="recoveryEmail"
                label="E-mail cadastrado"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <AuthButton type="submit" isLoading={isLoading}>
                Enviar instruções
              </AuthButton>
            </form>
          </div>
        ) : (
          <div className="animate-fadeIn py-2 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/20 text-2xl font-bold text-white backdrop-blur-md">
              <Icon name="check" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-white">
              Verifique seu e-mail
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-white/80">
              Enviamos um link de recuperação para{' '}
              <strong className="font-semibold text-white">{email}</strong>.
              Siga as instruções no e-mail para redefinir sua senha.
            </p>

            <div className="space-y-3">
              <AuthButton
                variant="glass"
                type="button"
                onClick={() => setIsSubmitted(false)}
              >
                Tentar outro e-mail
              </AuthButton>

              <AuthButton
                type="button"
                onClick={() => navigate(ROUTE_PATHS.LOGIN)}
              >
                Ir para a página de Login
              </AuthButton>
            </div>
          </div>
        )}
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