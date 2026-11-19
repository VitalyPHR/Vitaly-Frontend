import { type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  Brain,
  CalendarDays,
  FileText,
  Heart,
  Home,
  LogOut,
  Pill,
  ClipboardList,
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
import { useLogoutModal } from '@/hooks/useLogoutModal';

type DrawerItem = { to: string; label: string; icon: LucideIcon };
type DrawerSection = { title: string; items: DrawerItem[] };

const SECTIONS: DrawerSection[] = [
  {
    title: 'Painel',
    items: [
      { to: ROUTE_PATHS.DASHBOARD, label: 'Início', icon: Home },
      { to: ROUTE_PATHS.PRONTUARIOS, label: 'Meu prontuário', icon: FileText },
      { to: ROUTE_PATHS.TREATMENTS, label: 'Tratamentos', icon: Pill },
      { to: ROUTE_PATHS.TIMELINE, label: 'Linha do tempo', icon: CalendarDays },
    ],
  },
  {
    title: 'Saúde',
    items: [
      { to: ROUTE_PATHS.AI_DIAGNOSIS, label: 'Assistente Vitaly', icon: Brain },
      { to: ROUTE_PATHS.DOCUMENTS, label: 'Documentos', icon: FileText },
      { to: ROUTE_PATHS.ALLERGIES, label: 'Alergias', icon: ClipboardList },
    ],
  },
  {
    title: 'Cuidado',
    items: [
      { to: ROUTE_PATHS.DEPENDENTS, label: 'Dependentes', icon: Users },
      { to: ROUTE_PATHS.CAREGIVER_DASHBOARD, label: 'Painel do cuidador', icon: Heart },
    ],
  },
];

const EMERGENCY_ITEMS: DrawerItem[] = [
  { to: ROUTE_PATHS.EMERGENCY_QRCODE, label: 'QR Code médico', icon: QrCode },
  { to: ROUTE_PATHS.EMERGENCY_PROFILE, label: 'Perfil crítico', icon: ShieldCheck },
];

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente',
  DEPENDENTE_IDOSO: 'Dependente',
};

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

interface DrawerContentProps {
  variant: 'mobile' | 'desktop';
  onNavigate?: () => void;
}

export function DrawerContent({ variant, onNavigate }: DrawerContentProps) {
  const { user } = useAuth();
  const { activeProfile } = useProfile();
  const { openLogout } = useLogoutModal();

  const handleLogout = () => {
    onNavigate?.();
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
    <>
      {/* Cabeçalho verde — só no mobile */}
      {variant === 'mobile' && (
        <div className="bg-vitaly-dark px-5 py-6 text-white">
          <div className="flex items-center gap-3.5">
            <span
              className="
                flex h-12 w-12 shrink-0 items-center justify-center
                rounded-xl border border-white/25 bg-white/15 text-base font-bold text-white
              "
              aria-hidden="true"
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold capitalize text-white">
                {activeProfile?.full_name
                  ? formatDisplayName(activeProfile.full_name)
                  : 'Carregando…'}
              </p>
              <p className="truncate text-xs text-white/80">{user?.email ?? ''}</p>
              {activeProfile && (
                <span
                  className="
                    mt-1.5 inline-block rounded-full bg-white/15
                    px-2.5 py-0.5 text-xs font-semibold text-white/95
                  "
                >
                  {PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-5 overflow-y-auto p-4">
        {SECTIONS.map((section) => (
          <Section key={section.title} title={section.title}>
            {section.items.map((item) => (
              <NavItem key={item.to} item={item} onNavigate={onNavigate} />
            ))}
          </Section>
        ))}

        <Section title="Emergência">
          <NavLink
            to={ROUTE_PATHS.EMERGENCY_SOS}
            onClick={onNavigate}
            className={({ isActive }) =>
              `
                app-nav-link app-nav-sos flex min-h-11 items-center gap-3 rounded-[10px]
                px-3 py-2.5 text-sm font-semibold transition
                ${isActive ? 'ring-2 ring-red-300' : ''}
              `
            }
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">SOS Emergência</span>
          </NavLink>

          {EMERGENCY_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </Section>
      </nav>

      {/* Rodapé */}
      <div className="border-t border-border-subtle bg-surface-card px-4 py-3">
        <Link
          to={ROUTE_PATHS.SETTINGS}
          onClick={onNavigate}
          className="
            flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-2.5
            text-sm font-medium text-text-main
            transition hover:bg-surface-bg
          "
        >
          <Settings className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          Configurações
        </Link>

        <Link
          to={ROUTE_PATHS.PROFILE}
          onClick={onNavigate}
          className="
            flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-2.5
            text-sm font-medium text-text-main
            transition hover:bg-surface-bg
          "
        >
          <UserCircle className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          Meu perfil
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="
            mt-1 flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 py-2.5
            text-sm font-medium text-critical
            transition hover:bg-critical-bg
          "
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          Sair da conta
        </button>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="app-nav-section-title mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
        {title}
      </p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({
  item,
  onNavigate,
}: {
  item: DrawerItem;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `
          app-nav-link flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-2.5
          text-sm transition
          ${
            isActive
              ? 'bg-vitaly-light font-semibold text-vitaly-dark'
              : 'font-medium text-text-main hover:bg-surface-bg'
          }
        `
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-4 w-4 shrink-0 transition ${
              isActive ? 'text-vitaly-primary' : 'text-text-muted'
            }`}
            aria-hidden="true"
          />
          <span className="flex-1">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}
