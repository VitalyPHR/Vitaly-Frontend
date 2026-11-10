import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Settings,
  User as UserIcon,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { useLogoutModal } from '@/hooks/useLogoutModal';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
};

interface AppHeaderProps {
  onOpenDrawer: () => void;
}

export function AppHeader({ onOpenDrawer }: AppHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openLogout } = useLogoutModal();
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
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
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
      openLogout();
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
        bg-[var(--color-surface-card)]
        border-b border-[var(--color-border-subtle)]
        shadow-sm
      "
    >
      {/* Faixa verde de identidade no topo */}
      <div
        className="
          h-0.5 w-full
          bg-gradient-to-r
          from-[var(--color-vitaly-primary)]
          via-[var(--color-vitaly-border)]
          to-[var(--color-vitaly-primary)]
        "
        aria-hidden
      />

      <div className="app-header-inner mx-auto flex h-16 w-full items-center gap-2 px-3 sm:px-6">
        {/* Hamburger (mobile) */}
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Abrir menu"
          className="
            flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
            text-[var(--color-vitaly-primary)] transition
            hover:bg-[var(--color-vitaly-light)]
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--color-vitaly-primary)]
            lg:hidden
          "
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Logo */}
        <Link
          to={ROUTE_PATHS.DASHBOARD}
          className="
            flex shrink-0 items-center gap-2 rounded-xl px-1 py-1 transition
            hover:bg-[var(--color-vitaly-light)]
          "
        >
          <span className="app-logo-frame">
            <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
          </span>
        </Link>

        {/* Seletor de perfil */}
        <div ref={profileMenuRef} className="app-profile-switcher relative min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              setProfileMenuOpen((v) => !v);
              setUserMenuOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            className="
              flex w-full items-center gap-2 rounded-xl
              border border-transparent
              px-2.5 py-1.5 text-left transition
              hover:border-[var(--color-vitaly-border)]
              hover:bg-[var(--color-vitaly-light)]
              focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-[var(--color-vitaly-primary)]
            "
          >
            <span
              className="
                flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                bg-[var(--color-vitaly-primary)] text-xs font-bold text-white
              "
              aria-hidden
            >
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[var(--color-text-main)]">
                {activeProfile?.full_name ?? 'Carregando…'}
              </span>
              <span className="block truncate text-[11px] text-[var(--color-text-muted)]">
                {activeProfile
                  ? PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type
                  : '—'}
              </span>
            </span>
            {hasMultipleProfiles && (
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
                aria-hidden
              />
            )}
          </button>

          {/* Dropdown de perfis */}
          {profileMenuOpen && hasMultipleProfiles && (
            <div
              role="menu"
              className="
                absolute left-0 right-0 top-full z-50 mt-2
                overflow-hidden rounded-xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-card)] shadow-xl
              "
            >
              <ul className="max-h-80 overflow-y-auto py-1">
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
                          flex w-full items-center gap-3 px-3 py-2.5 text-left transition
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
                                : 'bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-dark)]'
                            }
                          `}
                          aria-hidden
                        >
                          {pInit}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[var(--color-text-main)]">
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
            </div>
          )}
        </div>

        {/* Ações */}
        <div className="flex shrink-0 items-center gap-1">
          {/* Notificações */}
          <button
            type="button"
            aria-label="Notificações"
            className="
              relative flex h-10 w-10 items-center justify-center rounded-xl
              text-[var(--color-text-muted)] transition
              hover:bg-[var(--color-vitaly-light)]
              hover:text-[var(--color-vitaly-primary)]
            "
          >
            <Bell className="h-5 w-5" />
            <span
              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-sos)]"
              aria-hidden
            />
          </button>

          {/* User menu */}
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
                flex h-10 w-10 items-center justify-center rounded-xl
                text-[var(--color-text-muted)] transition
                hover:bg-[var(--color-vitaly-light)]
                hover:text-[var(--color-vitaly-primary)]
              "
            >
              <UserIcon className="h-5 w-5" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="
                  absolute right-0 top-full z-50 mt-2 w-60
                  overflow-hidden rounded-xl
                  border border-[var(--color-border-subtle)]
                  bg-[var(--color-surface-card)] shadow-xl
                "
              >
                <div className="border-b border-[var(--color-border-subtle)] px-4 py-3">
                  <p className="truncate text-sm font-medium text-[var(--color-text-main)]">
                    {user?.email ?? '—'}
                  </p>
                </div>
                <ul className="py-1">
                  <li>
                    <Link
                      to={ROUTE_PATHS.PROFILE}
                      className="
                        flex items-center gap-3 px-4 py-2.5 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-vitaly-light)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <UserIcon className="h-4 w-4" /> Meu perfil
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.DEPENDENTS}
                      className="
                        flex items-center gap-3 px-4 py-2.5 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-vitaly-light)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Plus className="h-4 w-4" /> Dependentes
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.SETTINGS}
                      className="
                        flex items-center gap-3 px-4 py-2.5 text-sm
                        text-[var(--color-text-main)]
                        hover:bg-[var(--color-vitaly-light)]
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="h-4 w-4" /> Configurações
                    </Link>
                  </li>
                  <li className="border-t border-[var(--color-border-subtle)]">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        flex w-full items-center gap-3 px-4 py-2.5 text-sm
                        text-[var(--color-sos)] hover:bg-red-50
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
