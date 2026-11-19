import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, generatePath, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Plus,
  Settings,
  User as UserIcon,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useConfirmDose, useTreatments } from '@/hooks/useTreatments';
import { useTreatmentSchedules } from '@/hooks/useTreatmentSchedules';
import { caregiverService } from '@/services/caregiverService';
import { calcStockStatus, medicationDisplayName } from '@/utils/treatmentHelpers';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { useLogoutModal } from '@/hooks/useLogoutModal';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
};

const READ_STORAGE_KEY = 'vitaly:read-notifications';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel?: string;
  tone: 'critical' | 'warning' | 'info' | 'neutral';
  badgeLabel: string;
  to: string;
  doseAction?: {
    treatmentId: string;
    scheduleId: string;
  };
}

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lowerPrepositions = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && lowerPrepositions.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

function loadReadIds(): string[] {
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveReadIds(ids: string[]) {
  try {
    window.localStorage.setItem(
      READ_STORAGE_KEY,
      JSON.stringify(ids.slice(-200))
    );
  } catch {
    // Ignore storage errors in private mode
  }
}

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
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() => loadReadIds());
  const [confirmingDoseId, setConfirmingDoseId] = useState<string | null>(null);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // ── Dados para notificações clínicas em tempo real ─────────
  const today = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const schedulesQuery = useTreatmentSchedules({
    profile_id: activeProfile?.id,
    from_date: today,
    to_date: today,
    ordering: 'scheduled_datetime',
  });
  const treatmentsQuery = useTreatments(activeProfile?.id, { status: 'ATIVO' });
  const confirmDose = useConfirmDose(activeProfile?.id ?? '');
  const invitesQuery = useQuery({
    queryKey: ['caregiver-invites-pending'],
    queryFn: () => caregiverService.listMyPendingInvites(),
    enabled: !!user,
    staleTime: 60_000,
  });

  const notifications = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];

    // 1. Doses em atraso ou pendentes hoje
    const schedules = schedulesQuery.data ?? [];
    for (const dose of schedules) {
      if (dose.status !== 'ATRASADO' && dose.status !== 'PENDENTE') continue;
      const isLate = dose.status === 'ATRASADO';
      const medName =
        dose.medication_name || dose.custom_medication_name || 'Medicamento';
      const timeStr = new Date(dose.scheduled_datetime).toLocaleTimeString(
        'pt-BR',
        { hour: '2-digit', minute: '2-digit' }
      );

      list.push({
        id: `dose-${dose.id}-${dose.status}`,
        title: medName,
        description: isLate
          ? `Dose das ${timeStr} está em atraso`
          : `Dose programada para ${timeStr}`,
        timeLabel: timeStr,
        tone: isLate ? 'warning' : 'neutral',
        badgeLabel: isLate ? 'Em atraso' : 'Pendente',
        to: generatePath(ROUTE_PATHS.TREATMENT_DETAIL, { id: dose.treatment }),
        doseAction: {
          treatmentId: dose.treatment,
          scheduleId: dose.id,
        },
      });
    }

    // 2. Alertas de estoque baixo ou esgotado
    const treatments = treatmentsQuery.data ?? [];
    for (const treatment of treatments) {
      const stockStatus = calcStockStatus(treatment);
      if (stockStatus !== 'esgotado' && stockStatus !== 'estoque_baixo') {
        continue;
      }
      const medName = medicationDisplayName(treatment);
      const remaining = treatment.inventory_remaining_units ?? 0;
      const isDepleted = stockStatus === 'esgotado';

      list.push({
        id: `stock-${treatment.id}-${stockStatus}-${remaining}`,
        title: medName,
        description: isDepleted
          ? 'Estoque esgotado · reponha para manter o tratamento'
          : `Restam apenas ${remaining} unidade(s) no estoque`,
        tone: isDepleted ? 'critical' : 'warning',
        badgeLabel: isDepleted ? 'Esgotado' : 'Estoque baixo',
        to: generatePath(ROUTE_PATHS.TREATMENT_DETAIL, { id: treatment.id }),
      });
    }

    // 3. Convites de cuidado pendentes
    const invites = invitesQuery.data ?? [];
    for (const invite of invites) {
      list.push({
        id: `invite-${invite.id}`,
        title: `Convite de cuidado: ${formatDisplayName(invite.dependent_profile_name)}`,
        description: `Enviado por ${invite.invited_by_email}`,
        tone: 'info',
        badgeLabel: 'Convite',
        to: ROUTE_PATHS.DEPENDENTS,
      });
    }

    return list;
  }, [schedulesQuery.data, treatmentsQuery.data, invitesQuery.data]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const unreadNotifications = useMemo(
    () => notifications.filter((item) => !readSet.has(item.id)),
    [notifications, readSet]
  );
  const unreadCount = unreadNotifications.length;

  const markAsRead = (id: string) => {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveReadIds(next);
      return next;
    });
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds((prev) => {
      const merged = Array.from(new Set([...prev, ...allIds]));
      saveReadIds(merged);
      return merged;
    });
  };

  const handleConfirmDoseFromBell = async (
    item: NotificationItem,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!item.doseAction || confirmingDoseId) return;
    setConfirmingDoseId(item.doseAction.scheduleId);
    try {
      await confirmDose.mutateAsync({
        treatmentId: item.doseAction.treatmentId,
        scheduleId: item.doseAction.scheduleId,
      });
      markAsRead(item.id);
    } finally {
      setConfirmingDoseId(null);
    }
  };

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setNotificationsOpen(false);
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
        border-b border-border-subtle
        bg-surface-card
      "
    >
      <div className="app-header-inner mx-auto flex h-16 w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Hamburger (mobile) */}
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Abrir menu"
          className="
            flex h-11 w-11 shrink-0 items-center justify-center rounded-xl
            text-vitaly-primary transition
            hover:bg-vitaly-light
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-vitaly-primary
            lg:hidden
          "
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Logo */}
        <Link
          to={ROUTE_PATHS.DASHBOARD}
          className="
            flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1 transition
            hover:bg-vitaly-light
          "
        >
          <span className="app-logo-frame">
            <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
          </span>
        </Link>

        {/* Seletor de perfil (formato pílula alinhado à direita) */}
        <div
          ref={profileMenuRef}
          className="app-profile-switcher relative ml-auto flex min-w-0 justify-end"
        >
          <button
            type="button"
            onClick={() => {
              setProfileMenuOpen((v) => !v);
              setNotificationsOpen(false);
              setUserMenuOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            className="
              flex min-h-11 max-w-full items-center gap-2.5 rounded-full
              border border-border-subtle bg-surface-bg
              py-1 pl-1.5 pr-3.5 text-left transition
              hover:border-vitaly-border
              hover:bg-vitaly-light
              focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-vitaly-primary
            "
          >
            <span
              className="
                flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                bg-vitaly-primary text-xs font-bold text-white
              "
              aria-hidden="true"
            >
              {initials}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-tight text-text-main">
                {activeProfile?.full_name
                  ? formatDisplayName(activeProfile.full_name)
                  : 'Carregando…'}
              </span>
              <span className="block truncate text-xs leading-tight text-text-muted">
                {activeProfile
                  ? PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type
                  : '—'}
              </span>
            </span>
            {hasMultipleProfiles && (
              <ChevronDown
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden="true"
              />
            )}
          </button>

          {/* Dropdown de perfis */}
          {profileMenuOpen && hasMultipleProfiles && (
            <div
              role="menu"
              className="
                absolute right-0 top-full z-50 mt-2 w-64
                overflow-hidden rounded-[14px]
                border border-border-subtle
                bg-surface-card shadow-lg
              "
            >
              <ul className="max-h-80 divide-y divide-border-subtle overflow-y-auto py-1">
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
                          flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition
                          ${
                            isActive
                              ? 'bg-vitaly-light'
                              : 'hover:bg-surface-bg'
                          }
                        `}
                      >
                        <span
                          className={`
                            flex h-8 w-8 shrink-0 items-center justify-center
                            rounded-full text-xs font-bold
                            ${
                              isActive
                                ? 'bg-vitaly-primary text-white'
                                : 'bg-vitaly-light text-vitaly-dark'
                            }
                          `}
                          aria-hidden="true"
                        >
                          {pInit}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold capitalize text-text-main">
                            {formatDisplayName(profile.full_name)}
                          </span>
                          <span className="block truncate text-xs text-text-muted">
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
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Sino de Notificações Funcional */}
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((v) => !v);
                setProfileMenuOpen(false);
                setUserMenuOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? `Notificações (${unreadCount} não lidas)`
                  : 'Notificações'
              }
              aria-haspopup="dialog"
              aria-expanded={notificationsOpen}
              className={`
                relative flex h-11 w-11 items-center justify-center rounded-xl
                transition
                ${
                  notificationsOpen
                    ? 'bg-vitaly-light text-vitaly-primary'
                    : 'text-text-muted hover:bg-vitaly-light hover:text-vitaly-primary'
                }
              `}
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="
                    absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center
                    justify-center rounded-full bg-sos px-1
                    text-xs font-bold leading-none text-white tabular-nums
                  "
                  aria-hidden="true"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="dialog"
                aria-label="Central de notificações"
                className="
                  fixed inset-x-3 top-[4.25rem] z-50
                  overflow-hidden rounded-xl
                  border border-border-subtle
                  bg-surface-card shadow-lg
                  sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96
                "
              >
                {/* Cabeçalho do Painel de Notificações */}
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-text-main">
                      Notificações
                    </h2>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-vitaly-light px-2 py-0.5 text-xs font-semibold text-vitaly-dark tabular-nums">
                        {unreadCount} nova{unreadCount === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-xs font-semibold text-vitaly-primary transition hover:underline"
                    >
                      Marcar todas como lidas
                    </button>
                  )}
                </div>

                {/* Lista de Notificações */}
                {notifications.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p className="text-sm font-semibold text-text-main">
                      Tudo em dia por aqui
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-text-muted">
                      Nenhuma dose pendente, alerta de estoque ou convite no momento.
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-80 divide-y divide-border-subtle overflow-y-auto">
                    {notifications.map((item) => {
                      const isUnread = !readSet.has(item.id);
                      const badgeTone =
                        item.tone === 'critical'
                          ? 'badge-critical'
                          : item.tone === 'warning'
                            ? 'badge-warning'
                            : item.tone === 'info'
                              ? 'badge-info'
                              : 'dose-pending';

                      return (
                        <li
                          key={item.id}
                          className={`transition ${
                            isUnread ? 'bg-vitaly-light/25' : 'bg-surface-card'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3 px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                markAsRead(item.id);
                                setNotificationsOpen(false);
                                navigate(item.to);
                              }}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                {isUnread && (
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full bg-vitaly-primary"
                                    aria-label="Não lida"
                                  />
                                )}
                                <span className="truncate text-sm font-semibold text-text-main">
                                  {item.title}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeTone}`}
                                >
                                  {item.badgeLabel}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-text-muted tabular-nums">
                                {item.description}
                              </p>
                            </button>

                            <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                              {item.doseAction ? (
                                <button
                                  type="button"
                                  disabled={
                                    confirmingDoseId ===
                                    item.doseAction.scheduleId
                                  }
                                  onClick={(e) =>
                                    void handleConfirmDoseFromBell(item, e)
                                  }
                                  className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-vitaly-border bg-vitaly-light px-2.5 py-1 text-xs font-semibold text-vitaly-dark transition hover:bg-vitaly-primary hover:text-white disabled:opacity-50"
                                >
                                  <Check
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {confirmingDoseId ===
                                  item.doseAction.scheduleId
                                    ? '…'
                                    : 'Confirmar'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    markAsRead(item.id);
                                    setNotificationsOpen(false);
                                    navigate(item.to);
                                  }}
                                  aria-label={`Abrir ${item.title}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface-bg hover:text-text-main"
                                >
                                  <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Rodapé do Painel */}
                <div className="flex items-center justify-between border-t border-border-subtle bg-surface-bg/60 px-4 py-2.5">
                  <Link
                    to={ROUTE_PATHS.DASHBOARD}
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-semibold text-vitaly-primary hover:underline"
                  >
                    Ver agenda de hoje
                  </Link>
                  <Link
                    to={ROUTE_PATHS.TREATMENTS}
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-medium text-text-muted hover:text-text-main"
                  >
                    Todos os tratamentos
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User menu */}
          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setNotificationsOpen(false);
                setProfileMenuOpen(false);
              }}
              aria-label="Abrir menu da conta"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              className="
                flex h-11 w-11 items-center justify-center rounded-xl
                text-text-muted transition
                hover:bg-vitaly-light
                hover:text-vitaly-primary
              "
            >
              <UserIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="
                  absolute right-0 top-full z-50 mt-2 w-60
                  overflow-hidden rounded-xl
                  border border-border-subtle
                  bg-surface-card shadow-lg
                "
              >
                <div className="border-b border-border-subtle px-4 py-3">
                  <p className="truncate text-sm font-semibold text-text-main">
                    {user?.email ?? '—'}
                  </p>
                </div>
                <ul className="py-1">
                  <li>
                    <Link
                      to={ROUTE_PATHS.PROFILE}
                      className="
                        flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm
                        text-text-main transition
                        hover:bg-vitaly-light
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <UserIcon
                        className="h-4 w-4 text-text-muted"
                        aria-hidden="true"
                      />
                      Meu perfil
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.DEPENDENTS}
                      className="
                        flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm
                        text-text-main transition
                        hover:bg-vitaly-light
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Plus
                        className="h-4 w-4 text-text-muted"
                        aria-hidden="true"
                      />
                      Dependentes
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTE_PATHS.SETTINGS}
                      className="
                        flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm
                        text-text-main transition
                        hover:bg-vitaly-light
                      "
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings
                        className="h-4 w-4 text-text-muted"
                        aria-hidden="true"
                      />
                      Configurações
                    </Link>
                  </li>
                  <li className="border-t border-border-subtle">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-sm
                        font-medium text-critical transition
                        hover:bg-critical-bg
                      "
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sair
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
