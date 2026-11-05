import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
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
      if (
        axios.isAxiosError(error) &&
        error.response?.status &&
        error.response.status < 500
      ) {
        // não revela se o e-mail existe ou não
      } else {
        setToast({ message: getErrorMessage(error), type: 'error' });
        setIsLoading(false);
        return;
      }
    }
    setIsSubmitted(true);
    setToast({
      message: 'Instruções enviadas para o seu e-mail!',
      type: 'success',
    });
    setIsLoading(false);
  };

  return (
    <>
      <AuthPageShell
        brandPanel={
          <AuthBrandPanel
            title="Recupere o acesso à sua conta com tranquilidade."
            description="Seu histórico de saúde permanece protegido. Enviaremos um link seguro para você definir uma nova senha em poucos instantes."
            benefits={[
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Segurança garantida',
                desc: 'Seus dados clínicos continuam criptografados e protegidos.',
              },
              {
                icon: <Mail className="h-5 w-5" />,
                title: 'Link direto de verificação',
                desc: 'Receba as instruções rapidamente na sua caixa de entrada.',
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

        {!isSubmitted ? (
          <div className="animate-fadeIn">
            <div className="mb-5">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Esqueceu sua senha?
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Informe o e-mail cadastrado na sua conta para receber o link de
                redefinição.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AuthInput
                type="email"
                id="recoveryEmail"
                label="E-mail cadastrado"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <AuthButton type="submit" isLoading={isLoading}>
                Enviar instruções de recuperação
              </AuthButton>
            </form>
          </div>
        ) : (
          <div className="animate-fadeIn py-2 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-[#0f766e]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-slate-900">
              Verifique seu e-mail
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-slate-600">
              Enviamos um link de recuperação para{' '}
              <strong className="font-semibold text-slate-900">{email}</strong>.
              Siga as instruções recebidas para criar uma nova senha.
            </p>

            <div className="space-y-2.5">
              <AuthButton
                variant="glass"
                type="button"
                onClick={() => setIsSubmitted(false)}
              >
                Tentar outro endereço de e-mail
              </AuthButton>

              <AuthButton
                type="button"
                onClick={() => navigate(ROUTE_PATHS.LOGIN)}
              >
                Voltar para o login
              </AuthButton>
            </div>
          </div>
        )}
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
