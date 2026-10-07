import { type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Brain,
  CalendarDays,
  FileText,
  Heart,
  Home,
  LogOut,
  Pill,
  QrCode,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserCircle,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';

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
      { to: ROUTE_PATHS.VITAL_SIGNS, label: 'Sinais vitais', icon: Activity },
      { to: ROUTE_PATHS.AI_DIAGNOSIS, label: 'IA Diagnóstico', icon: Brain },
      { to: ROUTE_PATHS.DOCUMENTS, label: 'Documentos', icon: FileText },
      { to: ROUTE_PATHS.AGENDAR_CONSULTA, label: 'Agendar consulta', icon: Stethoscope },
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

interface DrawerContentProps {
  variant: 'mobile' | 'desktop';
  onNavigate?: () => void;
}

export function DrawerContent({ variant, onNavigate }: DrawerContentProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeProfile } = useProfile();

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
    <>
      {/* Cabeçalho verde — só no mobile */}
      {variant === 'mobile' && (
        <div
          className="
            relative overflow-hidden
            bg-gradient-to-br
            from-[var(--color-vitaly-primary)]
            to-[var(--color-vitaly-dark)]
            px-5 pb-6 pt-5 text-white
          "
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/5" />

          <div className="relative z-10 mt-2 flex items-center gap-3">
            <span
              className="
                flex h-14 w-14 shrink-0 items-center justify-center
                rounded-2xl bg-white/20 text-lg font-bold text-white
                ring-2 ring-white/30
              "
              aria-hidden
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold">
                {activeProfile?.full_name ?? 'Carregando…'}
              </p>
              <p className="truncate text-xs text-white/75">{user?.email ?? ''}</p>
              {activeProfile && (
                <span
                  className="
                    mt-1 inline-block rounded-full bg-white/20
                    px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide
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
      <nav className="flex-1 overflow-y-auto pb-4">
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
                mb-2 flex items-center gap-3 rounded-xl
                bg-gradient-to-r from-red-500 to-red-600
                px-4 py-3.5 text-white shadow-md
                transition hover:from-red-600 hover:to-red-700
                ${isActive ? 'ring-2 ring-red-300' : ''}
              `
            }
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">SOS Emergência</span>
              <span className="block text-[11px] text-white/85">
                Acionar ajuda agora
              </span>
            </span>
          </NavLink>

          {EMERGENCY_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </Section>
      </nav>

      {/* Rodapé */}
      <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 py-3">
        <Link
          to={ROUTE_PATHS.SETTINGS}
          onClick={onNavigate}
          className="
            flex items-center gap-3 rounded-xl px-3 py-2.5
            text-sm font-medium text-[var(--color-text-main)]
            transition hover:bg-[var(--color-vitaly-light)]
          "
        >
          <Settings className="h-4 w-4 text-[var(--color-text-muted)]" />
          Configurações
        </Link>

        <Link
          to={ROUTE_PATHS.PROFILE}
          onClick={onNavigate}
          className="
            flex items-center gap-3 rounded-xl px-3 py-2.5
            text-sm font-medium text-[var(--color-text-main)]
            transition hover:bg-[var(--color-vitaly-light)]
          "
        >
          <UserCircle className="h-4 w-4 text-[var(--color-text-muted)]" />
          Meu perfil
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="
            mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5
            text-sm font-medium text-[var(--color-sos)]
            transition hover:bg-red-50
          "
        >
          <LogOut className="h-4 w-4" />
          Sair da conta
        </button>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5 px-3 first:mt-3">
      <h3
        className="
          mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider
          text-[var(--color-vitaly-primary)]
        "
      >
        {title}
      </h3>
      <div>{children}</div>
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
          flex items-center gap-3 rounded-xl px-3 py-2.5
          text-sm font-medium transition
          ${
            isActive
              ? 'bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-dark)]'
              : 'text-[var(--color-text-main)] hover:bg-[var(--color-surface-bg)]'
          }
        `
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`
              flex h-8 w-8 items-center justify-center rounded-lg transition
              ${
                isActive
                  ? 'bg-[var(--color-vitaly-primary)] text-white'
                  : 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]'
              }
            `}
          >
            <Icon className="h-4 w-4" />
          </span>
          <span className="flex-1">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}