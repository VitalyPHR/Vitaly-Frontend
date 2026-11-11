import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  HeartHandshake,
  KeyRound,
  LogOut,
  Mail,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Type,
  UserRound,
  Users,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal';
import { useLogoutModal } from '@/hooks/useLogoutModal';

const panel =
  'clinical-panel rounded-2xl border border-border-subtle bg-surface-card';
const sections = [
  {
    id: 'settings-appearance',
    label: 'Aparência e acessibilidade',
    icon: Monitor,
  },
  { id: 'settings-account', label: 'Minha conta', icon: UserRound },
  { id: 'settings-care', label: 'Família e cuidado', icon: HeartHandshake },
  { id: 'settings-privacy', label: 'Acesso e privacidade', icon: ShieldCheck },
];

export function SettingsPage() {
  const { user } = useAuth();
  const { activeProfile } = useProfile();
  const { isDark, isElderly, toggleDarkMode, toggleElderlyMode, setMode } =
    useTheme();
  const [feedback, setFeedback] = useState('');
  const { openLogout } = useLogoutModal();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const toggleDark = () => {
    toggleDarkMode();
    setFeedback(
      `Modo escuro ${isDark ? 'desativado' : 'ativado'}. Preferência salva neste navegador.`
    );
  };
  const toggleReading = () => {
    toggleElderlyMode();
    setFeedback(
      `Leitura ampliada ${isElderly ? 'desativada' : 'ativada'}. Preferência salva neste navegador.`
    );
  };

  return (
    <div className="space-y-6 pb-4 text-text-main">
      <header className="page-heading">
        <p className="page-eyebrow mb-2">Sua experiência Vitaly</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Configurações
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-muted">
          Ajuste a visualização e encontre os cuidados com sua conta em um só
          lugar.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside
          className="min-w-0 space-y-5 xl:sticky xl:top-24"
          aria-label="Seções das configurações"
        >
          <div className={`${panel} p-5`}>
            <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
              <UserRound className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="font-semibold">Sua conta</h2>
            <p className="mt-2 break-words text-sm text-text-muted">
              {user?.email ?? 'Carregando conta…'}
            </p>
            <Link
              to={ROUTE_PATHS.PROFILE}
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-vitaly-primary hover:underline"
            >
              Acessar meu perfil{' '}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <nav
            className={`${panel} flex flex-wrap gap-1 p-2 xl:flex-col`}
            aria-label="Navegação das configurações"
          >
            {sections.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-vitaly-light hover:text-vitaly-primary"
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-vitaly-primary"
                  aria-hidden="true"
                />
                {label}
              </a>
            ))}
          </nav>
          <p className="px-2 text-sm leading-relaxed text-text-muted">
            As preferências de aparência são aplicadas a todos os perfis neste
            navegador.
          </p>
        </aside>

        <div className="min-w-0 space-y-6">
          <SettingsSection
            id="settings-appearance"
            icon={Monitor}
            title="Aparência e acessibilidade"
            description="Uma experiência confortável para o seu jeito de cuidar."
          >
            <div className="divide-y divide-border-subtle">
              <PreferenceSwitch
                id="settings-dark"
                icon={Moon}
                label="Modo escuro"
                description="Use fundos escuros para uma visualização mais confortável em ambientes com pouca luz."
                checked={isDark}
                onChange={toggleDark}
              />
              <PreferenceSwitch
                id="settings-reading"
                icon={Type}
                label="Leitura ampliada (modo idoso)"
                description="Amplie textos e áreas de toque para facilitar a leitura e a navegação."
                checked={isElderly}
                onChange={toggleReading}
              />
            </div>
            <div className="mt-5 rounded-xl border border-border-subtle bg-surface-bg p-5">
              <p className="mb-4 flex items-center gap-2 text-sm font-medium text-text-muted">
                {isDark ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
                Prévia da aparência
              </p>
              <div className="rounded-xl border border-border-subtle bg-surface-card p-5">
                <span className="mb-3 inline-flex rounded-lg bg-vitaly-light p-2 text-vitaly-primary">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold">
                  Seu cuidado, com clareza.
                </h3>
                <p className="mt-2 text-base leading-relaxed text-text-muted">
                  Textos e controles adaptados à sua preferência de leitura.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <span className="rounded-lg bg-vitaly-light px-3 py-1.5 text-vitaly-primary">
                    {isDark ? 'Fundo escuro' : 'Fundo claro'}
                  </span>
                  <span className="rounded-lg border border-border-subtle px-3 py-1.5 text-text-muted">
                    {isElderly ? 'Leitura ampliada' : 'Leitura padrão'}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-text-muted">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-vitaly-primary"
                  aria-hidden="true"
                />
                Salvas automaticamente neste navegador
              </p>
              <button
                type="button"
                disabled={!isDark && !isElderly}
                onClick={() => {
                  setMode('PADRAO');
                  setFeedback('Aparência padrão restaurada neste navegador.');
                }}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold transition-colors hover:bg-vitaly-light disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Restaurar padrão
              </button>
            </div>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="mt-3 text-sm font-medium text-vitaly-primary"
            >
              {feedback}
            </p>
          </SettingsSection>

          <SettingsSection
            id="settings-account"
            icon={UserRound}
            title="Minha conta"
            description="Gerencie suas informações e seu acesso ao Vitaly."
          >
            <div className="mb-3 flex items-start gap-3 rounded-xl bg-surface-bg p-4">
              <Mail
                className="mt-0.5 h-5 w-5 shrink-0 text-vitaly-primary"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm text-text-muted">E-mail da conta</p>
                <p className="mt-1 break-words text-sm font-semibold">
                  {user?.email ?? 'Carregando…'}
                </p>
              </div>
            </div>
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                icon={UserRound}
                title="Dados pessoais"
                description="Consulte e atualize suas informações no perfil da conta."
                to={ROUTE_PATHS.PROFILE}
              />
              <SettingsButton
                icon={KeyRound}
                title="Alterar senha"
                description="Troque a senha da sua conta agora mesmo."
                onClick={() => setPasswordModalOpen(true)}
              />
            </div>
          </SettingsSection>

          <SettingsSection
            id="settings-care"
            icon={HeartHandshake}
            title="Família e cuidado"
            description="Organize os perfis e as informações de quem você acompanha."
          >
            {activeProfile && (
              <p className="mb-3 break-words rounded-xl bg-vitaly-light p-4 text-sm">
                <span className="text-text-muted">
                  Perfil em acompanhamento:{' '}
                </span>
                <strong className="font-semibold">
                  {activeProfile.full_name}
                </strong>
              </p>
            )}
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                icon={Users}
                title="Gerenciar dependentes"
                description="Acesse os perfis das pessoas sob sua responsabilidade."
                to={ROUTE_PATHS.DEPENDENTS}
              />
              <SettingsLink
                icon={HeartHandshake}
                title="Painel do cuidador"
                description="Consulte seus vínculos e convites de cuidado."
                to={ROUTE_PATHS.CAREGIVER_DASHBOARD}
              />
              <SettingsLink
                icon={ShieldCheck}
                title="Informações de emergência"
                description="Atualize o perfil crítico, os contatos e o QR Code da pessoa selecionada."
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
              />
            </div>
          </SettingsSection>

          <SettingsSection
            id="settings-privacy"
            icon={ShieldCheck}
            title="Acesso e privacidade"
            description="Consulte as informações sobre o uso da plataforma."
          >
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                icon={ScrollText}
                title="Histórico de acessos"
                description="Consulte quem acessou, criou ou alterou informações de saúde (LGPD)."
                to={ROUTE_PATHS.AUDIT_LOGS}
              />
              <SettingsLink
                icon={ShieldCheck}
                title="Política de privacidade"
                description="Entenda como suas informações são tratadas."
                to={ROUTE_PATHS.PRIVACY}
              />
              <SettingsLink
                icon={FileText}
                title="Termos de uso"
                description="Consulte as condições de uso do Vitaly."
                to={ROUTE_PATHS.TERMS}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
              <div>
                <h3 className="text-sm font-semibold">Encerrar sessão</h3>
                <p className="mt-1 text-sm text-text-muted">
                  Saia da sua conta neste dispositivo.
                </p>
              </div>
              <button
                type="button"
                onClick={openLogout}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--color-critical)] px-4 py-2 text-sm font-semibold text-[var(--color-critical)] transition-colors hover:bg-[var(--color-critical-bg)]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair da conta
              </button>
            </div>
          </SettingsSection>
        </div>
      </div>
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  );
}

function SettingsSection({
  id,
  icon: Icon,
  title,
  description,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${panel} scroll-mt-28 p-5 sm:p-6`}
    >
      <div className="mb-5 flex items-start gap-3 border-b border-border-subtle pb-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-text-muted">
            {description}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

function PreferenceSwitch({
  id,
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  icon: LucideIcon;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="flex min-w-0 items-start gap-3">
        <Icon
          className="mt-1 hidden h-5 w-5 shrink-0 text-vitaly-primary sm:block"
          aria-hidden="true"
        />
        <div>
          <h3 id={`${id}-label`} className="font-semibold">
            {label}
          </h3>
          <p
            id={`${id}-description`}
            className="mt-1 max-w-lg text-sm leading-relaxed text-text-muted"
          >
            {description}
          </p>
        </div>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        onClick={onChange}
        className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl px-1"
      >
        <span
          aria-hidden="true"
          className={`relative block h-7 w-12 rounded-full transition-colors ${checked ? 'bg-vitaly-primary' : 'bg-slate-500'}`}
        >
          <span
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </span>
      </button>
    </div>
  );
}

function SettingsLink({
  icon: Icon,
  title,
  description,
  to,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="group flex min-h-16 items-center gap-3 rounded-xl px-2 py-4 transition-colors hover:bg-surface-bg"
    >
      <Icon
        className="h-5 w-5 shrink-0 text-vitaly-primary"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-text-muted">
          {description}
        </span>
      </span>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-text-muted transition-colors group-hover:text-vitaly-primary"
        aria-hidden="true"
      />
    </Link>
  );
}

function SettingsButton({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-16 w-full items-center gap-3 rounded-xl px-2 py-4 text-left transition-colors hover:bg-surface-bg"
    >
      <Icon
        className="h-5 w-5 shrink-0 text-vitaly-primary"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-text-muted">
          {description}
        </span>
      </span>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-text-muted transition-colors group-hover:text-vitaly-primary"
        aria-hidden="true"
      />
    </button>
  );
}