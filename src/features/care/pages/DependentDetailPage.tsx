import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Eye, ShieldCheck, HeartHandshake } from 'lucide-react';

import { useDependent } from '@/hooks/useDependents';
import { useCaregiverDependents } from '@/hooks/useCaregiverDependents';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';

import { Tabs, TabPanel, type TabItem } from '@/components/ui/Tabs';
import { GeneralTab } from '@/components/caregiver/tabs/GeneralTab';
import { CaregiversTab } from '@/components/caregiver/tabs/CaregiversTab';
import { VaccinationsTab } from '@/components/caregiver/tabs/VaccinationsTab';
import { ExamsTab } from '@/components/caregiver/tabs/ExamsTab';
import { EmergencyTab } from '@/components/caregiver/tabs/EmergencyTab';

import type { CaregiverPermission } from '@/types';

// ─────────────────────────────────────────────────────────────
// Types e constantes
// ─────────────────────────────────────────────────────────────

type TabKey =
  | 'general'
  | 'vaccinations'
  | 'exams'
  | 'emergency'
  | 'caregivers';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
  TITULAR: 'Titular',
};

const SHARED_PERMISSION: Record<
  CaregiverPermission,
  { label: string; tone: string; Icon: typeof Eye }
> = {
  VISUALIZACAO: {
    label: 'Visualização',
    tone: 'badge-info',
    Icon: Eye,
  },
  GESTAO_COMPLETA: {
    label: 'Gestão completa',
    tone: 'badge-success',
    Icon: ShieldCheck,
  },
  APENAS_EMERGENCIA: {
    label: 'Apenas emergência',
    tone: 'badge-warning',
    Icon: HeartHandshake,
  },
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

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

function calcAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

// ─────────────────────────────────────────────────────────────
// Página
// ─────────────────────────────────────────────────────────────

export function DependentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: dep, isLoading } = useDependent(id);
  const { data: caregiverLinks } = useCaregiverDependents();
  const { setActiveProfile } = useProfile();

  const [activeTab, setActiveTab] = useState<TabKey>('general');

  // ── Detecção de cuidador / permissão ──────────────────────
  const sharedLink = caregiverLinks?.find(
    (l) => l.dependent_profile === id,
  );
  const isShared = !!sharedLink;
  const permission = sharedLink?.permission_level;

  const canEdit = !isShared || permission === 'GESTAO_COMPLETA';
  const canManageCaregivers = !isShared;
  const canSeeFullRecord = !isShared || permission !== 'APENAS_EMERGENCIA';

  // Sincroniza perfil ativo
  useEffect(() => {
    if (dep) {
      setActiveProfile({
        id: dep.id,
        full_name: dep.full_name,
        profile_type: dep.profile_type,
        gender_biologic: dep.gender_biologic,
        date_of_birth: dep.date_of_birth,
        view_mode_preference: dep.view_mode_preference,
      });
    }
  }, [dep, setActiveProfile]);

  // ── Loading ───────────────────────────────────────────────
  if (isLoading || !dep) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl bg-surface-card" />
        <div className="h-10 animate-pulse rounded-xl bg-surface-card" />
        <div className="h-64 animate-pulse rounded-xl bg-surface-card" />
      </div>
    );
  }

  // ── Sem permissão de ver o prontuário completo ────────────
  if (!canSeeFullRecord) {
    return (
      <div className="space-y-4 pb-6 text-text-main">
        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.DEPENDENTS)}
          className="
            inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold
            text-vitaly-primary hover:underline sm:text-sm
          "
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar para dependentes
        </button>

        <div
          className="
            clinical-panel flex flex-col items-center gap-3 rounded-xl
            border border-border-subtle bg-surface-card px-6 py-10 text-center
          "
        >
          <HeartHandshake className="h-10 w-10 text-amber-600" />
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            Acesso restrito
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
            Você tem permissão apenas de <strong>Emergência</strong> para este
            dependente. Para acessar o prontuário completo, solicite ao
            responsável uma alteração no nível de acesso.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.EMERGENCY_PROFILE)}
            className="
              mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-xl
              bg-vitaly-primary px-4 py-2
              text-xs font-semibold text-white transition
              hover:bg-vitaly-dark
            "
          >
            Ver perfil crítico
          </button>
        </div>
      </div>
    );
  }

  // ── Dados derivados ───────────────────────────────────────
  const tabs: TabItem<TabKey>[] = [
    { key: 'general', label: 'Geral' },
    { key: 'vaccinations', label: 'Vacinas' },
    { key: 'exams', label: 'Exames' },
    { key: 'emergency', label: 'Emergência' },
    { key: 'caregivers', label: 'Cuidadores' },
  ];

  const displayName = formatDisplayName(dep.full_name);
  const initials =
    dep.full_name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || '?';

  const permissionMeta = permission ? SHARED_PERMISSION[permission] : null;
  const PermissionIcon = permissionMeta?.Icon;

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.DEPENDENTS)}
          className="
            inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold
            text-vitaly-primary hover:underline sm:text-sm
          "
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar para dependentes
        </button>

        {canEdit && (
          <button
            type="button"
            onClick={() =>
              navigate(ROUTE_PATHS.DEPENDENT_EDIT.replace(':id', dep.id))
            }
            className="
              inline-flex min-h-10 items-center gap-2 rounded-xl
              border border-border-subtle bg-surface-card px-3.5 py-2
              text-xs font-semibold text-text-main transition
              hover:bg-vitaly-light
            "
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Editar dependente
          </button>
        )}
      </div>

      {/* Banner do dependente */}
      <section
        aria-label="Identificação do dependente"
        className="
          clinical-panel flex flex-col justify-between gap-4 rounded-xl
          border border-border-subtle bg-surface-card
          px-5 py-4 sm:px-6
          lg:flex-row lg:items-center
        "
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="
              flex h-12 w-12 shrink-0 items-center justify-center
              rounded-full bg-vitaly-light text-base font-bold text-vitaly-primary
            "
          >
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-lg font-bold tracking-tight capitalize text-text-main sm:text-xl">
                {displayName}
              </h1>
              <span
                className="
                  inline-flex items-center rounded-full bg-vitaly-light
                  px-2.5 py-0.5 text-xs font-semibold
                  text-vitaly-dark tabular-nums
                "
              >
                {PROFILE_TYPE_LABEL[dep.profile_type] ?? dep.profile_type} ·{' '}
                {calcAge(dep.date_of_birth)} anos
              </span>
              {isShared && permissionMeta && PermissionIcon && (
                <span
                  className={`
                    inline-flex items-center gap-1 rounded-full
                    px-2.5 py-0.5 text-xs font-semibold ${permissionMeta.tone}
                  `}
                >
                  <PermissionIcon className="h-3 w-3" aria-hidden="true" />
                  {permissionMeta.label}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              {isShared
                ? 'Prontuário compartilhado · você é cuidador'
                : 'Prontuário individual do dependente'}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-3 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border-subtle lg:border-t-0 lg:pt-0">
          <div className="sm:px-4 lg:first:pl-0">
            <dt className="text-xs font-medium text-text-muted">CPF</dt>
            <dd className="mt-0.5 text-xs font-semibold text-text-main tabular-nums sm:text-sm">
              {dep.cpf ?? 'Não informado'}
            </dd>
          </div>
          <div className="sm:px-4">
            <dt className="text-xs font-medium text-text-muted">Gênero</dt>
            <dd className="mt-0.5 text-xs font-semibold text-text-main sm:text-sm">
              {dep.gender_biologic === 'M' ? 'Masculino' : 'Feminino'}
            </dd>
          </div>
          <div className="sm:pl-4">
            <dt className="text-xs font-medium text-text-muted">Nascimento</dt>
            <dd className="mt-0.5 text-xs font-semibold text-text-main tabular-nums sm:text-sm">
              {dep.date_of_birth.split('-').reverse().join('/')}
            </dd>
          </div>
        </dl>
      </section>

      {/* Abas */}
      <Tabs
        items={tabs}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Seções do dependente"
      />

      {/* Conteúdo */}
      <TabPanel tabKey="general" activeKey={activeTab}>
        <GeneralTab profileId={dep.id} />
      </TabPanel>
      <TabPanel tabKey="vaccinations" activeKey={activeTab}>
        <VaccinationsTab profileId={dep.id} />
      </TabPanel>
      <TabPanel tabKey="exams" activeKey={activeTab}>
        <ExamsTab profileId={dep.id} />
      </TabPanel>
      <TabPanel tabKey="emergency" activeKey={activeTab}>
        <EmergencyTab profileId={dep.id} />
      </TabPanel>
      <TabPanel tabKey="caregivers" activeKey={activeTab}>
        {canManageCaregivers ? (
          <CaregiversTab profileId={dep.id} />
        ) : (
          <div
            className="
              clinical-panel flex flex-col items-center gap-2 rounded-xl
              border border-border-subtle bg-surface-card px-6 py-10 text-center
            "
          >
            <h2 className="text-base font-semibold tracking-tight text-text-main">
              Gestão de cuidadores
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
              A gestão dos cuidadores deste dependente é feita pelo responsável
              pelo perfil. Você pode consultar os dados de saúde nas outras
              abas.
            </p>
          </div>
        )}
      </TabPanel>
    </div>
  );
}