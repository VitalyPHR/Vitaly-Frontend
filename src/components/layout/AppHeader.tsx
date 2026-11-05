import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  QrCode,
  Search,
  Settings,
  User as UserIcon,
  Users,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
};

interface AppHeaderProps {
  onOpenDrawer: () => void;
  onOpenCommandPalette: () => void;
}

export function AppHeader({
  onOpenDrawer,
  onOpenCommandPalette,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    activeProfile,
    availableProfiles,
    setActiveProfile,
    hasMultipleProfiles,
  } = useProfile();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = () => {
    setUserMenuOpen(false);
    navigate(ROUTE_PATHS.LOGOUT);
  };

  const initials =
    activeProfile?.full_name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() ?? '?';

  return (
    <header
      className="
        app-header sticky top-0 z-40 w-full
        border-b border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)]/95 backdrop-blur-md
      "
    >
      <div className="app-header-inner mx-auto flex h-16 w-full items-center justify-between gap-2 px-3 sm:px-6">
        {/* Esquerda: Menu Mobile + Logo + Seletor de Paciente */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Abrir menu"
            className="
              flex h-11 w-11 shrink-0 items-center justify-center rounded-xl
              text-[var(--color-text-main)] transition
              hover:bg-[var(--color-surface-bg)]
              lg:hidden
            "
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            to={ROUTE_PATHS.DASHBOARD}
            className="
              flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1 transition
              hover:bg-[var(--color-surface-bg)]
            "
          >
            <span className="app-logo-frame">
              <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
            </span>
          </Link>

          <div
            className="hidden h-5 w-px bg-[var(--color-border-subtle)] sm:block"
            aria-hidden
          />

          {/* Seletor de Paciente / Perfil em Acompanhamento */}
          <div ref={profileMenuRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((v) => !v);
                setUserMenuOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              className="
                flex min-h-11 max-w-[220px] items-center gap-2.5 rounded-xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-bg)] px-2.5 py-1.5 text-left transition
                hover:border-[var(--color-vitaly-border)]
                sm:max-w-[260px]
              "
            >
              <span
                className="
                  flex h-7 w-7 shrink-0 items-center justify-center rounded-full
                  bg-[var(--color-vitaly-primary)] text-xs font-bold text-white
                "
                aria-hidden
              >
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-[var(--color-text-main)] sm:text-sm">
                  {activeProfile?.full_name ?? 'Carregando…'}
                </span>
              </span>
              {activeProfile && (
                <span className="hidden rounded-md bg-[var(--color-vitaly-light)] px-1.5 py-0.5 text-xs font-medium text-[var(--color-vitaly-primary)] md:inline-block">
                  {PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type}
                </span>
              )}
              {hasMultipleProfiles && (
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
                  aria-hidden
                />
              )}
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="
                  absolute left-0 top-full z-50 mt-2 w-72
                  overflow-hidden rounded-2xl
                  border border-[var(--color-border-subtle)]
                  bg-[var(--color-surface-card)] shadow-xl
                "
              >
                <div className="border-b border-[var(--color-border-subtle)] px-3.5 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Paciente em acompanhamento
                  </p>
                </div>
                <ul className="max-h-72 overflow-y-auto p-1.5">
                  {availableProfiles.map((profile) => {
                    const isActive = profile.id === activeProfile?.id;
                    const pInit = profile.full_name
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase();
                    return (
                      <li key={profile.id}>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveProfile(profile);
                            setProfileMenuOpen(false);
                          }}
                          className={`
                            flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition
                            ${
                              isActive
                                ? 'bg-[var(--color-vitaly-light)]'
                                : 'hover:bg-[var(--color-surface-bg)]'
                            }
                          `}
                        >
                          <span
                            className={`
                              flex h-8 w-8 shrink-0 items-center justify-center
                              rounded-full text-xs font-bold
                              ${
                                isActive
                                  ? 'bg-[var(--color-vitaly-primary)] text-white'
                                  : 'bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]'
                              }
                            `}
                            aria-hidden
                          >
                            {pInit}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-[var(--color-text-main)]">
                              {profile.full_name}
                            </span>
                            <span className="block truncate text-xs text-[var(--color-text-muted)]">
                              {PROFILE_TYPE_LABEL[profile.profile_type] ??
                                profile.profile_type}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] p-1.5">
                  <Link
                    to={ROUTE_PATHS.DEPENDENTS}
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-surface-card)]"
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden />
                    Gerenciar dependentes e perfis
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Centro: Busca Global (Command Palette Ctrl+K) */}
        <div className="hidden flex-1 justify-center px-4 md:flex">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="
              flex h-11 w-full max-w-md items-center justify-between gap-3 rounded-xl
              border border-[var(--color-border-subtle)]
              bg-[var(--color-surface-bg)] px-3.5 text-sm text-[var(--color-text-muted)]
              transition hover:border-[var(--color-vitaly-border)] hover:text-[var(--color-text-main)]
            "
          >
            <span className="flex items-center gap-2.5 truncate">
              <Search className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" aria-hidden />
              <span className="truncate">Buscar remédio, paciente ou tela…</span>
            </span>
            <kbd className="rounded-md border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--color-text-muted)]">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Direita: Ações Rápidas */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Botão de Busca no Mobile */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Busca rápida (Ctrl+K)"
            className="
              flex h-11 w-11 items-center justify-center rounded-xl
              text-[var(--color-text-muted)] transition
              hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]
              md:hidden
            "
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Ação Rápida: Novo Medicamento (Desktop) */}
          <Link
            to={ROUTE_PATHS.TREATMENT_NEW}
            className="
              hidden min-h-11 items-center gap-1.5 rounded-xl
              bg-[var(--color-vitaly-primary)] px-3.5 py-2
              text-xs font-semibold text-white transition
              hover:bg-[var(--color-vitaly-dark)] sm:inline-flex
            "
          >
            <Plus className="h-4 w-4" aria-hidden />
            <span>Medicamento</span>
          </Link>

          {/* Atalho Rápido: QR Code de Emergência */}
          <Link
            to={ROUTE_PATHS.EMERGENCY_QRCODE}
            aria-label="QR Code médico de emergência"
            title="QR Code médico de emergência"
            className="
              flex h-11 w-11 items-center justify-center rounded-xl
              text-[var(--color-text-muted)] transition
              hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-vitaly-primary)]
            "
          >
            <QrCode className="h-5 w-5" />
          </Link>

          {/* Menu da Conta */}
          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setProfileMenuOpen(false);
              }}
              aria-label="Abrir menu da conta"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              className="
                flex h-11 w-11 items-center justify-center rounded-xl
                text-[var(--color-text-muted)] transition
                hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]
              "
            >
              <UserIcon className="h-5 w-5" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="
                  absolute right-0 top-full z-50 mt-2 w-60
                  overflow-hidden rounded-2xl
                  border border-[var(--color-border-subtle)]
                  bg-[var(--color-surface-card)] shadow-xl
                "
              >
                <div className="border-b border-[var(--color-border-subtle)] px-4 py-3">
                  <p className="text-xs text-[var(--color-text-muted)]">Conta conectada</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-[var(--color-text-main)]">
                    {user?.email ?? '—'}
                  </p>
                </div>
                <ul className="p-1.5">
                  <li>
                    <Link
                      to={ROUTE_PATHS.PROFILE}
                      className="
                        flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-surface-bg)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <UserIcon className="h-4 w-4 text-[var(--color-text-muted)]" /> Meu perfil
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.DEPENDENTS}
                      className="
                        flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-surface-bg)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Users className="h-4 w-4 text-[var(--color-text-muted)]" /> Dependentes
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.SETTINGS}
                      className="
                        flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-surface-bg)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="h-4 w-4 text-[var(--color-text-muted)]" /> Configurações
                    </Link>
                  </li>
                  <li className="mt-1 border-t border-[var(--color-border-subtle)] pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm
                        font-medium text-[var(--color-sos)] hover:bg-red-50
                      "
                    >
                      <LogOut className="h-4 w-4" /> Sair
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
