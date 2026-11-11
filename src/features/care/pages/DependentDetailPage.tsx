import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  UserCircle,
  Syringe,
  FlaskConical,
  AlertTriangle,
  Users,
} from 'lucide-react';

import { useDependent } from '@/hooks/useDependents';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';

import { Tabs, TabPanel, type TabItem } from '@/components/ui/Tabs';
import { GeneralTab } from '@/components/caregiver/tabs/GeneralTab';
import { CaregiversTab } from '@/components/caregiver/tabs/CaregiversTab';
import { VaccinationsTab } from '@/components/caregiver/tabs/VaccinationsTab';
import { ExamsTab } from '@/components/caregiver/tabs/ExamsTab';
import { EmergencyTab } from '@/components/caregiver/tabs/EmergencyTab';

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

function calcAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

export function DependentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: dep, isLoading } = useDependent(id);
  const { setActiveProfile } = useProfile();

  const [activeTab, setActiveTab] = useState<TabKey>('general');

  // Sincroniza o perfil ativo com o dependente aberto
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

  if (isLoading || !dep) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-48 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
        <div className="h-10 animate-pulse rounded-xl bg-[var(--color-surface-card)]" />
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
      </div>
    );
  }

  const tabs: TabItem<TabKey>[] = [
    { key: 'general', label: 'Geral', icon: <UserCircle className="h-4 w-4" /> },
    { key: 'vaccinations', label: 'Vacinas', icon: <Syringe className="h-4 w-4" /> },
    { key: 'exams', label: 'Exames', icon: <FlaskConical className="h-4 w-4" /> },
    { key: 'emergency', label: 'Emergência', icon: <AlertTriangle className="h-4 w-4" /> },
    { key: 'caregivers', label: 'Cuidadores', icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="dependent-detail mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(ROUTE_PATHS.DEPENDENTS)}
        className="
          mb-4 inline-flex min-h-12 items-center gap-1.5 text-sm font-semibold
          text-[var(--color-vitaly-primary)] hover:underline
        "
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para dependentes
      </button>

      {/* Card identidade */}
      <div
        className="
          dependent-identity clinical-panel mb-5 overflow-hidden rounded-2xl
          border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
        "
      >
        <div className="bg-[var(--color-vitaly-dark)] p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span
                className="
                  dependent-avatar flex h-16 w-16 shrink-0 items-center justify-center
                  rounded-2xl border border-white/25 bg-white/15
                  text-2xl font-extrabold text-white
                "
              >
                {dep.full_name[0]?.toUpperCase() ?? '?'}
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {dep.full_name}
                </h1>
                <p className="mt-1 inline-flex rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white/90 tabular-nums">
                  {PROFILE_TYPE_LABEL[dep.profile_type] ?? dep.profile_type} ·{' '}
                  {calcAge(dep.date_of_birth)} anos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(ROUTE_PATHS.DEPENDENT_EDIT.replace(':id', dep.id))
              }
              className="
                dependent-edit inline-flex min-h-11 items-center gap-2 rounded-xl
                border border-white/25 bg-white/10 px-4 py-2
                text-sm font-semibold text-white transition
                hover:bg-white/20
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-white
              "
            >
              <Pencil className="h-4 w-4" />
              Editar
            </button>
          </div>
        </div>

        <div className="dependent-info grid gap-4 divide-y divide-[var(--color-border-subtle)] p-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:p-6">
          <InfoRow label="CPF" value={dep.cpf ?? 'Não informado'} />
          <div className="pt-3 sm:pl-4 sm:pt-0">
            <InfoRow
              label="Gênero"
              value={dep.gender_biologic === 'M' ? 'Masculino' : 'Feminino'}
            />
          </div>
          <div className="pt-3 sm:pl-4 sm:pt-0">
            <InfoRow
              label="Nascimento"
              value={dep.date_of_birth.split('-').reverse().join('/')}
            />
          </div>
        </div>
      </div>

      {/* Abas */}
      <Tabs
        items={tabs}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Seções do dependente"
        className="mb-4"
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
        <CaregiversTab profileId={dep.id} />
      </TabPanel>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-[var(--color-text-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--color-text-main)]">
        {value}
      </p>
    </div>
  );
}
