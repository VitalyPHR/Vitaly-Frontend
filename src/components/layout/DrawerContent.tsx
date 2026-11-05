import { type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Brain,
  CalendarDays,
  FileText,
  FolderOpen,
  Heart,
  Home,
  LogOut,
  Pill,
  QrCode,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';

type DrawerItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
};
type DrawerSection = { title: string; items: DrawerItem[] };

const SECTIONS: DrawerSection[] = [
  {
    title: 'Acompanhamento',
    items: [
      { to: ROUTE_PATHS.DASHBOARD, label: 'Visão Geral', icon: Home },
      { to: ROUTE_PATHS.PRONTUARIOS, label: 'Prontuário', icon: FileText },
      { to: ROUTE_PATHS.TREATMENTS, label: 'Medicamentos', icon: Pill },
      { to: ROUTE_PATHS.TIMELINE, label: 'Lembretes e Horários', icon: CalendarDays },
    ],
  },
  {
    title: 'Exames e Apoio',
    items: [
      { to: ROUTE_PATHS.DOCUMENTS, label: 'Documentos e Exames', icon: FolderOpen },
      { to: ROUTE_PATHS.AI_DIAGNOSIS, label: 'IA Diagnóstico', icon: Brain },
    ],
  },
  {
    title: 'Família e Rede',
    items: [
      { to: ROUTE_PATHS.DEPENDENTS, label: 'Dependentes', icon: Users },
      { to: ROUTE_PATHS.CAREGIVER_DASHBOARD, label: 'Cuidadores', icon: Heart },
    ],
  },
];

const EMERGENCY_ITEMS: DrawerItem[] = [
  { to: ROUTE_PATHS.EMERGENCY_PROFILE, label: 'Perfil de Emergência', icon: ShieldCheck },
  { to: ROUTE_PATHS.EMERGENCY_QRCODE, label: 'QR Code Médico', icon: QrCode },
];

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente · Criança',
  DEPENDENTE_IDOSO: 'Dependente · Idoso',
};

interface DrawerContentProps {
  variant: 'mobile' | 'desktop';
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function DrawerContent({
  variant,
  collapsed = false,
  onNavigate,
}: DrawerContentProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeProfile } = useProfile();

  const isCompact = variant === 'desktop' && collapsed;

  const handleLogout = () => {
    onNavigate?.();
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
    <div className="flex h-full flex-col justify-between">
      {/* Cabeçalho de perfil — apenas no drawer mobile */}
      {variant === 'mobile' && (
        <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-5 pb-4 pt-5">
          <div className="flex items-center gap-3 pr-8">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-primary)] text-sm font-bold text-white"
              aria-hidden
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[var(--color-text-main)]">
                {activeProfile?.full_name ?? 'Carregando…'}
              </p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                {user?.email ?? ''}
              </p>
              {activeProfile && (
                <span className="mt-1 inline-block rounded-md bg-[var(--color-vitaly-light)] px-2 py-0.5 text-xs font-medium text-[var(--color-vitaly-primary)]">
                  {PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navegação Principal */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3">
        {SECTIONS.map((section) => (
          <Section
            key={section.title}
            title={section.title}
            collapsed={isCompact}
          >
            {section.items.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                collapsed={isCompact}
                onNavigate={onNavigate}
              />
            ))}
          </Section>
        ))}

        <Section title="Emergência" collapsed={isCompact}>
          {EMERGENCY_ITEMS.map((item) => (
            <NavItem
              key={item.to}
              item={item}
              collapsed={isCompact}
              onNavigate={onNavigate}
            />
          ))}

          <NavLink
            to={ROUTE_PATHS.EMERGENCY_SOS}
            onClick={onNavigate}
            title="SOS Emergência — Acionar ajuda rápida"
            className={({ isActive }) =>
              `app-nav-sos mt-1.5 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isCompact ? 'justify-center px-0' : ''
              } ${isActive ? 'ring-2 ring-red-300' : ''}`
            }
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
            {!isCompact && <span className="truncate">SOS Emergência</span>}
          </NavLink>
        </Section>
      </nav>

      {/* Rodapé da Sidebar */}
      <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-2.5">
        <Link
          to={ROUTE_PATHS.PROFILE}
          onClick={onNavigate}
          title="Meu perfil"
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)] ${
            isCompact ? 'justify-center px-0' : ''
          }`}
        >
          <UserCircle className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
          {!isCompact && <span>Meu perfil</span>}
        </Link>

        <Link
          to={ROUTE_PATHS.SETTINGS}
          onClick={onNavigate}
          title="Configurações e Acessibilidade"
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)] ${
            isCompact ? 'justify-center px-0' : ''
          }`}
        >
          <Settings className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
          {!isCompact && <span>Configurações</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title="Sair da conta"
          className={`mt-0.5 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-sos)] transition hover:bg-red-50 ${
            isCompact ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span>Sair da conta</span>}
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  collapsed,
  children,
}: {
  title: string;
  collapsed: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 last:mb-0">
      {!collapsed ? (
        <h3 className="app-nav-section-title px-2.5 font-semibold uppercase tracking-wider">
          {title}
        </h3>
      ) : (
        <div
          className="mx-auto my-2 h-px w-6 bg-[var(--color-border-subtle)]"
          aria-hidden
        />
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({
  item,
  collapsed,
  onNavigate,
}: {
  item: DrawerItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `app-nav-link flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
          collapsed ? 'justify-center px-0' : ''
        } ${
          isActive
            ? 'bg-[var(--color-vitaly-light)] font-semibold text-[var(--color-vitaly-primary)]'
            : 'font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-4 w-4 shrink-0 transition ${
              isActive
                ? 'text-[var(--color-vitaly-primary)]'
                : 'text-[var(--color-text-muted)]'
            }`}
            aria-hidden
          />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  );
}
