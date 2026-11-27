import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Heart, LogIn, UserPlus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { isAxiosError } from 'axios';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { caregiverService } from '@/services/caregiverService';
import type { CaregiverInviteInfo } from '@/types';

type PageState = 'loading' | 'ready' | 'accepting' | 'accepted' | 'error';

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  return <AcceptInvite key={token} token={token} />;
}

function AcceptInvite({ token }: { token: string }) {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [inviteInfo, setInviteInfo] = useState<CaregiverInviteInfo | null>(null);
  const [state, setState] = useState<PageState>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Busca info do convite assim que monta
  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    caregiverService
      .getInviteInfo(token)
      .then((info) => {
        if (cancelled) return;
        setInviteInfo(info);
        setState('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setState('error');
        const status = isAxiosError(err) ? err.response?.status : undefined;
        if (status === 404) {
          setErrorMsg('Convite não encontrado ou já expirado.');
        } else {
          setErrorMsg('Não foi possível carregar o convite.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleAccept = async () => {
    setState('accepting');
    try {
      await caregiverService.acceptInvite(token);
      setState('accepted');
      // Redireciona depois de 2s
      setTimeout(() => navigate(ROUTE_PATHS.DASHBOARD, { replace: true }), 2000);
    } catch (err) {
      setState('error');
      const detail = isAxiosError<{ detail?: unknown }>(err)
        ? err.response?.data?.detail : undefined;
      setErrorMsg(
        typeof detail === 'string' ? detail :
          'Erro ao aceitar o convite. Tente novamente.',
      );
    }
  };

  // Redireciona para login preservando o token
  const inviteTarget = `${ROUTE_PATHS.CAREGIVER_ACCEPT}?${new URLSearchParams({ token })}`;
  const redirect = `?${new URLSearchParams({ redirect: inviteTarget })}`;

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-bg)] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 shadow-lg sm:p-8">

        {/* LOADING */}
        {token && state === 'loading' && (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--color-vitaly-primary)]" />
            <p className="text-sm text-[var(--color-text-muted)]">
              Carregando convite…
            </p>
          </div>
        )}

        {/* ERRO */}
        {(!token || state === 'error') && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[var(--color-sos)]">
              <AlertCircle className="h-7 w-7" />
            </span>
            <h1 className="text-lg font-bold text-[var(--color-text-main)]">
              Não foi possível abrir o convite
            </h1>
            <p className="text-sm text-[var(--color-text-muted)]">
              {token ? errorMsg : 'Token não informado.'}
            </p>
            <Link
              to={ROUTE_PATHS.DASHBOARD}
              className="mt-2 rounded-xl bg-[var(--color-vitaly-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Ir para o início
            </Link>
          </div>
        )}

        {/* READY / ACCEPTING / ACCEPTED */}
        {(state === 'ready' || state === 'accepting' || state === 'accepted') && inviteInfo && (
          <>
            <div className="mb-6 flex flex-col items-center gap-3 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                <Heart className="h-8 w-8" />
              </span>
              <h1 className="text-xl font-bold text-[var(--color-text-main)]">
                Convite de cuidado
              </h1>
              <p className="text-sm text-[var(--color-text-muted)]">
                <strong className="text-[var(--color-text-main)]">
                  {inviteInfo.invited_by_email}
                </strong>{' '}
                convidou você para acompanhar o tratamento de
              </p>
              <p className="text-lg font-semibold text-[var(--color-vitaly-primary)]">
                {inviteInfo.dependent_profile_name}
              </p>
            </div>

            {/* Sucesso */}
            {state === 'accepted' && (
              <div className="flex flex-col items-center gap-3 rounded-xl bg-emerald-50 p-4 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                <p className="text-sm font-semibold text-emerald-800">
                  Convite aceito! Redirecionando…
                </p>
              </div>
            )}

            {/* Ação */}
            {state !== 'accepted' && (
              <div className="space-y-3">
                {authLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-[var(--color-vitaly-primary)]" />
                  </div>
                ) : isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={state === 'accepting'}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--color-vitaly-dark)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {state === 'accepting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Aceitando…
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Aceitar convite
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <p className="text-center text-xs text-[var(--color-text-muted)]">
                      Você precisa estar logado para aceitar este convite.
                    </p>
                    <Link
                      to={ROUTE_PATHS.LOGIN + redirect}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--color-vitaly-dark)]"
                    >
                      <LogIn className="h-4 w-4" />
                      Entrar para aceitar
                    </Link>
                    <Link
                      to={ROUTE_PATHS.REGISTER + redirect}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-5 py-3 text-sm font-semibold text-[var(--color-text-main)] transition hover:bg-[var(--color-vitaly-light)]"
                    >
                      <UserPlus className="h-4 w-4" />
                      Criar conta
                    </Link>
                  </>
                )}
              </div>
            )}

            <p className="mt-6 text-center text-[11px] text-[var(--color-text-muted)]">
              Convite válido até{' '}
              {new Date(inviteInfo.expires_at).toLocaleDateString('pt-BR')}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
