import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { authService } from '@/services/authService';
import { AuthPageShell } from '@/components/layout/AuthPageShell';
import { AuthBrandPanel } from '@/components/layout/AuthBrandPanel';
import { AuthInput, AuthButton } from '@/components/ui';
import { authErrorMessage } from '../authError';
import { AuthNotice, type AuthNoticeData } from '../AuthNotice';


const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  useTheme();

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<AuthNoticeData | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    if (!email) {
      setToast({ message: 'Por favor, informe seu e-mail.', type: 'error' });
      return;
    }
    if (!isValidEmail(email.trim())) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    setToast(null);
    setIsLoading(true);
    try {
      await authService.passwordReset({ email: email.trim() });
      setIsSubmitted(true);
    } catch (error) {
      setToast({ message: authErrorMessage(error, 'Não foi possível solicitar a recuperação. Tente novamente.'), type: 'error' });
    } finally {
      setIsLoading(false);
    }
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
          <div role="status" className="animate-fadeIn py-2 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/20 text-2xl font-bold text-white backdrop-blur-md">
              <Icon name="check" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-white">
              Verifique seu e-mail
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-white/80">
              Se houver uma conta com o e-mail{' '}
              <strong className="font-semibold text-white">{email.trim()}</strong>, você receberá um link para redefinir sua senha.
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
      <AuthNotice notice={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
