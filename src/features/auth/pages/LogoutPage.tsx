import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, AlertTriangle, Check, ShieldCheck } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTE_PATHS } from '@/routes/routePaths';

type Phase = 'confirm' | 'loading' | 'success' | 'error';

export function LogoutPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [phase, setPhase] = useState<Phase>('confirm');

  const handleCancel = () => {
    // Volta para o dashboard
    navigate(ROUTE_PATHS.DASHBOARD, { replace: true });
  };

  const handleConfirm = async () => {
    setPhase('loading');
    try {
      await logout();
      setPhase('success');
      // Volta para o login após 2.5s
      window.setTimeout(() => {
        navigate(ROUTE_PATHS.LOGIN, { replace: true });
      }, 2500);
    } catch {
      setPhase('error');
    }
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="
          w-full max-w-md overflow-hidden rounded-2xl
          border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
          shadow-xl
        "
      >
        {/* Faixa verde de identidade */}
        <div
          className="
            h-1.5 w-full
            bg-gradient-to-r
            from-[var(--color-vitaly-primary)]
            via-[var(--color-vitaly-border)]
            to-[var(--color-vitaly-primary)]
          "
          aria-hidden
        />

        <div className="px-6 py-8 sm:px-8">
          {phase === 'confirm' && (
            <ConfirmContent
              userEmail={user?.email}
              onCancel={handleCancel}
              onConfirm={handleConfirm}
            />
          )}

          {phase === 'loading' && <LoadingContent />}

          {phase === 'success' && <SuccessContent />}

          {phase === 'error' && (
            <ErrorContent
              onRetry={handleConfirm}
              onGoToLogin={() =>
                navigate(ROUTE_PATHS.LOGIN, { replace: true })
              }
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Estados
// ─────────────────────────────────────────────────────────────

function ConfirmContent({
  userEmail,
  onCancel,
  onConfirm,
}: {
  userEmail?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <>
      <div className="mb-5 flex justify-center">
        <span
          className="
            flex h-16 w-16 items-center justify-center rounded-full
            bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]
          "
          aria-hidden
        >
          <LogOut className="h-7 w-7" />
        </span>
      </div>

      <h1 className="text-center text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
        Sair da sua conta?
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
        Você precisará fazer login novamente para acessar seu prontuário,
        tratamentos e informações de emergência.
      </p>

      {userEmail && (
        <p
          className="
            mt-5 rounded-xl
            bg-[var(--color-surface-bg)]
            px-4 py-3 text-center text-xs text-[var(--color-text-muted)]
          "
        >
          Conectado como{' '}
          <strong className="font-semibold text-[var(--color-text-main)]">
            {userEmail}
          </strong>
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          className="
            flex-1 rounded-xl border border-[var(--color-border-subtle)]
            bg-[var(--color-surface-card)] px-4 py-3 text-sm font-semibold
            text-[var(--color-text-main)] transition
            hover:border-[var(--color-vitaly-border)]
            hover:bg-[var(--color-vitaly-light)]/40
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--color-vitaly-primary)]
          "
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="
            flex-1 rounded-xl bg-[var(--color-sos)] px-4 py-3 text-sm font-bold
            text-white transition hover:bg-[var(--color-sos-hover)]
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--color-sos)]
          "
        >
          Sair agora
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-text-muted)]">
        <ShieldCheck className="h-3.5 w-3.5" />
        Seus dados permanecem seguros e criptografados.
      </p>
    </>
  );
}

function LoadingContent() {
  return (
    <div className="flex flex-col items-center py-2">
      <span
        className="
          mb-5 flex h-16 w-16 items-center justify-center rounded-full
          bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]
        "
        aria-hidden
      >
        <span
          className="
            h-7 w-7 animate-spin rounded-full
            border-2 border-current border-t-transparent
          "
        />
      </span>
      <h1 className="text-center text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
        Encerrando sessão…
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
        Aguarde enquanto encerramos sua sessão com segurança.
      </p>
    </div>
  );
}

function SuccessContent() {
  return (
    <div className="flex flex-col items-center">
      <span
        className="
          mb-5 flex h-16 w-16 items-center justify-center rounded-full
          bg-[var(--color-success)]/15 text-[var(--color-success)]
        "
        aria-hidden
      >
        <Check className="h-8 w-8" strokeWidth={3} />
      </span>
      <h1 className="text-center text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
        Você saiu com sucesso
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
        Redirecionando você para a tela de login…
      </p>
      <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-[var(--color-border-subtle)]">
        <div
          className="h-full bg-[var(--color-success)]"
          style={{
            animation: 'logout-progress 2.5s linear forwards',
          }}
        />
      </div>
      <style>{`
        @keyframes logout-progress {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
}

function ErrorContent({
  onRetry,
  onGoToLogin,
}: {
  onRetry: () => void;
  onGoToLogin: () => void;
}) {
  return (
    <>
      <div className="mb-5 flex justify-center">
        <span
          className="
            flex h-16 w-16 items-center justify-center rounded-full
            bg-[var(--color-sos)]/10 text-[var(--color-sos)]
          "
          aria-hidden
        >
          <AlertTriangle className="h-7 w-7" />
        </span>
      </div>

      <h1 className="text-center text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
        Não foi possível sair
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
        Verifique sua conexão e tente novamente. Você pode ir para o login
        manualmente.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onGoToLogin}
          className="
            flex-1 rounded-xl border border-[var(--color-border-subtle)]
            bg-[var(--color-surface-card)] px-4 py-3 text-sm font-semibold
            text-[var(--color-text-main)] transition
            hover:bg-[var(--color-vitaly-light)]/40
          "
        >
          Ir para o login
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="
            flex-1 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-3
            text-sm font-bold text-white transition
            hover:bg-[var(--color-vitaly-dark)]
          "
        >
          Tentar novamente
        </button>
      </div>
    </>
  );
}