import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal';
import { useLogoutModal } from '@/hooks/useLogoutModal';

const panel =
  'clinical-panel rounded-xl border border-border-subtle bg-surface-card';
const sections = [
  { id: 'settings-appearance', label: 'Aparência e acessibilidade' },
  { id: 'settings-account', label: 'Minha conta' },
  { id: 'settings-care', label: 'Família e cuidado' },
  { id: 'settings-privacy', label: 'Acesso e privacidade' },
];

export function SettingsPage() {
  const { user } = useAuth();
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
    <div className="space-y-6 pb-6 text-text-main">
      <header className="page-heading">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Configurações
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-muted">
          Ajuste a visualização e gerencie as preferências da sua conta.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside
          className="min-w-0 space-y-4 xl:sticky xl:top-24"
          aria-label="Seções das configurações"
        >
          <div className={`${panel} p-5`}>
            <p className="text-xs font-medium text-text-muted">Sua conta</p>
            <p className="mt-1 break-words text-sm font-semibold text-text-main">
              {user?.email ?? 'Carregando conta…'}
            </p>
            <Link
              to={ROUTE_PATHS.PROFILE}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm"
            >
              Acessar meu perfil{' '}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <nav
            className={`${panel} flex flex-wrap gap-1 p-2 xl:flex-col`}
            aria-label="Navegação das configurações"
          >
            {sections.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-text-main transition-colors hover:bg-vitaly-light hover:text-vitaly-dark"
              >
                {label}
              </a>
            ))}
          </nav>
          <p className="px-2 text-xs leading-relaxed text-text-muted">
            As preferências de aparência são aplicadas a todos os perfis neste
            navegador.
          </p>
        </aside>

        <div className="min-w-0 space-y-6">
          <SettingsSection
            id="settings-appearance"
            title="Aparência e acessibilidade"
            description="Uma experiência confortável para o seu jeito de cuidar."
          >
            <div className="divide-y divide-border-subtle">
              <PreferenceSwitch
                id="settings-dark"
                label="Modo escuro"
                description="Use fundos escuros para uma visualização mais confortável em ambientes com pouca luz."
                checked={isDark}
                onChange={toggleDark}
              />
              <PreferenceSwitch
                id="settings-reading"
                label="Leitura ampliada (modo idoso)"
                description="Amplie textos e áreas de toque para facilitar a leitura e a navegação."
                checked={isElderly}
                onChange={toggleReading}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <p className="text-xs text-text-muted sm:text-sm">
                Preferências salvas automaticamente neste navegador.
              </p>
              <button
                type="button"
                disabled={!isDark && !isElderly}
                onClick={() => {
                  setMode('PADRAO');
                  setFeedback('Aparência padrão restaurada neste navegador.');
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-vitaly-light disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restaurar padrão
              </button>
            </div>
            {feedback && (
              <p
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="mt-3 text-sm font-medium text-vitaly-primary"
              >
                {feedback}
              </p>
            )}
          </SettingsSection>

          <SettingsSection
            id="settings-account"
            title="Minha conta"
            description="Gerencie suas informações e seu acesso ao Vitaly."
          >
            <div className="mb-3 rounded-xl border border-border-subtle bg-surface-bg/50 px-4 py-3">
              <p className="text-xs font-medium text-text-muted">
                E-mail da conta
              </p>
              <p className="mt-0.5 break-words text-sm font-semibold text-text-main">
                {user?.email ?? 'Carregando…'}
              </p>
            </div>
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                title="Dados pessoais"
                description="Consulte e atualize suas informações no perfil da conta."
                to={ROUTE_PATHS.PROFILE}
              />
              <SettingsButton
                title="Alterar senha"
                description="Troque a senha da sua conta agora mesmo."
                onClick={() => setPasswordModalOpen(true)}
              />
            </div>
          </SettingsSection>

          <SettingsSection
            id="settings-care"
            title="Família e cuidado"
            description="Organize os perfis e as informações de quem você acompanha."
          >
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                title="Gerenciar dependentes"
                description="Acesse os perfis das pessoas sob sua responsabilidade."
                to={ROUTE_PATHS.DEPENDENTS}
              />
              <SettingsLink
                title="Painel do cuidador"
                description="Consulte seus vínculos e convites de cuidado."
                to={ROUTE_PATHS.CAREGIVER_DASHBOARD}
              />
              <SettingsLink
                title="Informações de emergência"
                description="Atualize o perfil crítico, os contatos e o QR Code da pessoa selecionada."
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
              />
            </div>
          </SettingsSection>

          <SettingsSection
            id="settings-privacy"
            title="Acesso e privacidade"
            description="Consulte as informações sobre o uso da plataforma."
          >
            <div className="divide-y divide-border-subtle">
              <SettingsLink
                title="Histórico de acessos"
                description="Consulte quem acessou, criou ou alterou informações de saúde (LGPD)."
                to={ROUTE_PATHS.AUDIT_LOGS}
              />
              <SettingsLink
                title="Política de privacidade"
                description="Entenda como suas informações são tratadas."
                to={ROUTE_PATHS.PRIVACY}
              />
              <SettingsLink
                title="Termos de uso"
                description="Consulte as condições de uso do Vitaly."
                to={ROUTE_PATHS.TERMS}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
              <div>
                <h3 className="text-sm font-semibold">Encerrar sessão</h3>
                <p className="mt-0.5 text-xs text-text-muted sm:text-sm">
                  Saia da sua conta neste dispositivo.
                </p>
              </div>
              <button
                type="button"
                onClick={openLogout}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-critical px-4 py-2 text-xs font-semibold text-critical transition-colors hover:bg-critical-bg sm:text-sm"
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
  title,
  description,
  children,
}: {
  id: string;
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
      <div className="mb-4 border-b border-border-subtle pb-4">
        <h2
          id={`${id}-title`}
          className="text-base font-semibold tracking-tight text-text-main sm:text-lg"
        >
          {title}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-text-muted sm:text-sm">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

function PreferenceSwitch({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <h3 id={`${id}-label`} className="text-sm font-semibold text-text-main">
          {label}
        </h3>
        <p
          id={`${id}-description`}
          className="mt-0.5 max-w-lg text-xs leading-relaxed text-text-muted sm:text-sm"
        >
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        onClick={onChange}
        className="inline-flex min-h-11 min-w-12 shrink-0 items-center justify-center rounded-xl px-1"
      >
        <span
          aria-hidden="true"
          className={`relative block h-7 w-12 rounded-full border transition-colors ${checked ? 'border-vitaly-primary bg-vitaly-primary' : 'border-field-border bg-border-subtle'}`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </span>
      </button>
    </div>
  );
}

function SettingsLink({
  title,
  description,
  to,
}: {
  title: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between gap-3 rounded-lg py-3.5 transition-colors hover:bg-surface-bg/70"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text-main">
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-text-muted sm:text-sm">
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
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center justify-between gap-3 rounded-lg py-3.5 text-left transition-colors hover:bg-surface-bg/70"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text-main">
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-text-muted sm:text-sm">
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
