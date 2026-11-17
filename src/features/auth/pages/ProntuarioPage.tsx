import { useState, type ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { Link, generatePath } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  Pencil,
  Plus,
  Search,
} from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useEmergencyProfile } from '@/hooks/useEmergency';
import { useLabResults } from '@/hooks/useLabResults';
import { useVaccinations } from '@/hooks/useVaccinations';
import { useTreatments } from '@/hooks/useTreatments';
import { useDocuments } from '@/hooks/useDocuments';
import { ExamsTab } from '@/components/caregiver/tabs/ExamsTab';
import { VaccinationsTab } from '@/components/caregiver/tabs/VaccinationsTab';
import { EmergencyProfileForm } from '@/components/emergency/EmergencyProfileForm';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import {
  describeSchedule,
  medicationDisplayName,
} from '@/utils/treatmentHelpers';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { ProfileSummary } from '@/contexts/ProfileContext';

const panel =
  'clinical-panel rounded-xl border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

type Section = 'overview' | 'exams' | 'vaccines' | 'treatments' | 'documents';

const profileLabels: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente · criança',
  DEPENDENTE_IDOSO: 'Dependente · idoso',
};
const documentLabels: Record<string, string> = {
  RECEITA_MEDICA: 'Receita médica',
  EXAME_LABORATORIAL: 'Exame laboratorial',
  CARTEIRA_VACINACAO: 'Carteira de vacinação',
  OUTRO: 'Outro documento',
};
const statusLabels: Record<string, string> = {
  ATIVO: 'Ativo',
  PAUSADO: 'Pausado',
  CONCLUIDO: 'Concluído',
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

function formatDosage(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed) return 'Conforme prescrição';
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(',', '.'));
    return num === 1 ? '1 comprimido' : `${trimmed} comprimidos`;
  }
  return trimmed;
}

function parseClinicalItems(raw?: string | null): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatDate(value?: string | null) {
  if (!value) return 'Não informado';
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime())
    ? 'Não informado'
    : date.toLocaleDateString('pt-BR');
}

function ageFromBirth(value: string): string | null {
  const birth = new Date(`${value}T12:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  )
    age--;
  return age >= 0 ? `${age} anos` : null;
}

function formatBirthWithAge(value?: string | null): string {
  if (!value) return 'Não informado';
  const dateStr = formatDate(value);
  if (dateStr === 'Não informado') return dateStr;
  const ageStr = ageFromBirth(value);
  return ageStr ? `${dateStr} · ${ageStr}` : dateStr;
}

function safeFileUrl(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function ProntuariosPage() {
  const { activeProfile } = useProfile();
  if (!activeProfile)
    return (
      <div role="status" className={`${panel} p-8 text-sm text-text-muted`}>
        Carregando perfil do prontuário…
      </div>
    );
  return <PatientRecord key={activeProfile.id} profile={activeProfile} />;
}

function PatientRecord({ profile }: { profile: ProfileSummary }) {
  const [section, setSection] = useState<Section>('overview');
  const [editing, setEditing] = useState(false);
  const [openAddExamOnSwitch, setOpenAddExamOnSwitch] = useState(false);
  const [search, setSearch] = useState('');

  const emergency = useEmergencyProfile(profile.id);
  const exams = useLabResults(profile.id);
  const vaccines = useVaccinations(profile.id);
  const treatments = useTreatments(profile.id);
  const documents = useDocuments(profile.id);

  const missingClinicalProfile =
    isAxiosError(emergency.error) && emergency.error.response?.status === 404;
  const clinical = emergency.data;

  const displayName = formatDisplayName(profile.full_name);
  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase();

  const activeTreatments =
    treatments.data?.filter((treatment) => treatment.status === 'ATIVO') ?? [];
  const latestExams = [...(exams.data ?? [])]
    .sort((a, b) => b.collected_at.localeCompare(a.collected_at))
    .slice(0, 4);
  const filteredDocuments = [...(documents.data ?? [])]
    .filter((document) =>
      `${document.title} ${documentLabels[document.document_type]} ${document.issuing_institution ?? ''}`
        .toLocaleLowerCase('pt-BR')
        .includes(search.trim().toLocaleLowerCase('pt-BR'))
    )
    .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));

  const hasValidBloodType =
    !emergency.isPending &&
    !(emergency.isError && !missingClinicalProfile) &&
    !!clinical?.blood_type &&
    clinical.blood_type !== 'DESCONHECIDO';

  const bloodTypeText = emergency.isPending
    ? 'Carregando…'
    : emergency.isError && !missingClinicalProfile
      ? 'Indisponível'
      : hasValidBloodType
        ? clinical.blood_type
        : 'Não informado';

  const tabItems: TabItem<Section>[] = [
    { key: 'overview', label: 'Visão geral' },
    {
      key: 'exams',
      label: 'Exames',
      badge: exams.isSuccess ? exams.data.length : undefined,
    },
    {
      key: 'vaccines',
      label: 'Vacinas',
      badge: vaccines.isSuccess ? vaccines.data.length : undefined,
    },
    {
      key: 'treatments',
      label: 'Tratamentos',
      badge: treatments.isSuccess ? activeTreatments.length : undefined,
    },
    {
      key: 'documents',
      label: 'Documentos',
      badge: documents.isSuccess ? documents.data.length : undefined,
    },
  ];

  const handleOpenQuickEdit = () => {
    setSection('overview');
    setEditing(true);
  };

  const handleRegisterExamFromOverview = () => {
    setOpenAddExamOnSwitch(true);
    setSection('exams');
  };

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* CABEÇALHO DA PÁGINA */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Prontuário clínico
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Histórico médico, exames, carteira de vacinação e tratamentos de{' '}
            <strong className="font-semibold capitalize text-text-main">
              {displayName}
            </strong>
            .
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSection('overview');
            setEditing((value) => !value);
          }}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          {editing ? 'Fechar edição' : 'Editar resumo clínico'}
        </button>
      </header>

      {/* 1. BANNER HORIZONTAL UNIFICADO DO PACIENTE (TOPO) */}
      <section
        aria-label="Identificação do paciente"
        className={`${panel} flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center sm:px-6`}
      >
        {/* Esquerda: Avatar circular suave, Nome capitalizado e Badge Titular */}
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-vitaly-light text-base font-bold text-vitaly-primary"
          >
            {initials || '?'}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="truncate text-lg font-bold tracking-tight capitalize text-text-main">
                {displayName}
              </h2>
              <span className="inline-flex items-center rounded-full bg-vitaly-light px-2.5 py-0.5 text-xs font-semibold text-vitaly-dark">
                {profileLabels[profile.profile_type] ?? profile.profile_type}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              Ficha clínica unificada e dados de emergência
            </p>
          </div>
        </div>

        {/* Direita: Metadados em linha separados por divisores sutis (Sem ícones redundantes) */}
        <dl className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-3 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border-subtle lg:border-t-0 lg:pt-0">
          {/* Nascimento + Idade */}
          <div className="sm:px-4 lg:first:pl-0">
            <dt className="text-xs font-medium text-text-muted">Nascimento</dt>
            <dd className="mt-0.5 text-xs font-semibold text-text-main tabular-nums sm:text-sm">
              {formatBirthWithAge(profile.date_of_birth)}
            </dd>
          </div>

          {/* Tipo sanguíneo */}
          <div className="sm:px-4">
            <dt className="text-xs font-medium text-text-muted">
              Tipo sanguíneo
            </dt>
            <dd className="mt-0.5 flex items-center gap-2">
              {hasValidBloodType ? (
                <span className="inline-flex items-center rounded-md bg-vitaly-light px-2 py-0.5 text-xs font-bold text-vitaly-dark tabular-nums">
                  {bloodTypeText}
                </span>
              ) : (
                <span className="text-xs font-semibold text-text-muted sm:text-sm">
                  {bloodTypeText}
                </span>
              )}
            </dd>
          </div>

          {/* Atualizado em */}
          <div className="sm:pl-4">
            <dt className="text-xs font-medium text-text-muted">
              Atualizado em
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-text-main tabular-nums sm:text-sm">
              {clinical?.last_updated_at
                ? formatDate(clinical.last_updated_at)
                : 'Não registrado'}
            </dd>
          </div>
        </dl>
      </section>

      {/* 2. BARRA DE ABAS EM LARGURA TOTAL */}
      <Tabs
        items={tabItems}
        value={section}
        onChange={setSection}
        ariaLabel="Seções do prontuário"
      />

      {/* 3. CONTEÚDO DAS ABAS */}
      {section === 'overview' && (
        <div className="space-y-6">
          {/* Resumo Clínico Compactado */}
          <section
            className={`${panel} p-5 sm:p-6`}
            aria-labelledby="clinical-title"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="clinical-title"
                  className="text-base font-semibold tracking-tight text-text-main"
                >
                  Resumo clínico
                </h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Alergias, condições crônicas, medicações contínuas e cirurgias
                </p>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Atualizar dados
                </button>
              )}
            </div>

            {editing ? (
              <EmergencyProfileForm profileId={profile.id} />
            ) : (
              <QueryState
                pending={emergency.isPending}
                error={emergency.isError && !missingClinicalProfile}
                retry={() => void emergency.refetch()}
              >
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <ClinicalInfo
                    label="Alergias registradas"
                    value={clinical?.allergies_list}
                    tone="warning"
                    onAdd={handleOpenQuickEdit}
                  />
                  <ClinicalInfo
                    label="Condições crônicas"
                    value={clinical?.chronic_conditions_list}
                    tone="teal"
                    onAdd={handleOpenQuickEdit}
                  />
                  <ClinicalInfo
                    label="Medicamentos de uso contínuo"
                    value={clinical?.continuous_medications}
                    tone="neutral"
                    onAdd={handleOpenQuickEdit}
                  />
                  <ClinicalInfo
                    label="Histórico cirúrgico"
                    value={clinical?.surgical_history}
                    tone="neutral"
                    onAdd={handleOpenQuickEdit}
                  />
                </div>

                {clinical?.additional_notes && (
                  <div className="mt-3.5 rounded-xl border border-border-subtle bg-surface-bg/50 px-4 py-3">
                    <h3 className="text-xs font-semibold text-text-main">
                      Observações adicionais
                    </h3>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-text-muted sm:text-sm">
                      {clinical.additional_notes}
                    </p>
                  </div>
                )}
              </QueryState>
            )}
          </section>

          {/* 4. GRID DE 2 COLUNAS NA PARTE INFERIOR DA VISÃO GERAL (50% / 50%) */}
          <div className="grid items-stretch gap-6 lg:grid-cols-2">
            {/* Coluna 1: Tratamentos ativos */}
            <section
              className={`${panel} flex flex-col justify-between p-5 sm:p-6`}
              aria-labelledby="overview-treatments-title"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2
                      id="overview-treatments-title"
                      className="text-base font-semibold tracking-tight text-text-main"
                    >
                      Tratamentos ativos
                    </h2>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Medicamentos em andamento deste perfil
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('treatments')}
                    className={`inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm ${focus}`}
                  >
                    Ver todos{' '}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <QueryState
                  pending={treatments.isPending}
                  error={treatments.isError}
                  retry={() => void treatments.refetch()}
                >
                  {activeTreatments.length > 0 ? (
                    <ul className="divide-y divide-border-subtle">
                      {activeTreatments.slice(0, 4).map((treatment) => (
                        <li key={treatment.id}>
                          <Link
                            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                              id: treatment.id,
                            })}
                            className={`flex items-center justify-between gap-3 rounded-lg py-3 transition hover:bg-surface-bg/70 ${focus}`}
                          >
                            <div className="min-w-0 flex-1">
                              <h3 className="truncate text-sm font-semibold text-text-main">
                                {medicationDisplayName(treatment)}
                              </h3>
                              <p className="mt-0.5 truncate text-xs text-text-muted">
                                {formatDosage(treatment.dosage_instruction)} ·{' '}
                                <span className="tabular-nums">
                                  {describeSchedule(treatment)}
                                </span>
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-vitaly-light px-2.5 py-0.5 text-xs font-semibold text-vitaly-dark">
                              {statusLabels[treatment.status]}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-bg/40 px-4 py-8 text-center">
                      <h3 className="text-sm font-semibold text-text-main">
                        Nenhum tratamento ativo
                      </h3>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
                        Cadastre medicamentos de uso contínuo ou temporário para acompanhar os horários.
                      </p>
                      <Link
                        to={ROUTE_PATHS.TREATMENT_NEW}
                        className={`mt-3.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3.5 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Adicionar tratamento
                      </Link>
                    </div>
                  )}
                </QueryState>
              </div>

              {activeTreatments.length > 0 && (
                <div className="mt-4 border-t border-border-subtle pt-3">
                  <Link
                    to={ROUTE_PATHS.TREATMENT_NEW}
                    className={`inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline ${focus}`}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Cadastrar novo medicamento
                  </Link>
                </div>
              )}
            </section>

            {/* Coluna 2: Exames recentes */}
            <section
              className={`${panel} flex flex-col justify-between p-5 sm:p-6`}
              aria-labelledby="recent-exams-title"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2
                      id="recent-exams-title"
                      className="text-base font-semibold tracking-tight text-text-main"
                    >
                      Exames recentes
                    </h2>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Últimos resultados laboratoriais registrados
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('exams')}
                    className={`inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm ${focus}`}
                  >
                    Ver todos{' '}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <QueryState
                  pending={exams.isPending}
                  error={exams.isError}
                  retry={() => void exams.refetch()}
                >
                  {latestExams.length > 0 ? (
                    <ul className="divide-y divide-border-subtle">
                      {latestExams.map((exam) => (
                        <li
                          key={exam.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-semibold text-text-main">
                              {exam.test_name}
                            </h3>
                            <p className="mt-0.5 text-xs text-text-muted tabular-nums">
                              Coleta em {formatDate(exam.collected_at)}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-surface-elevated px-2.5 py-1 text-xs font-semibold text-text-main tabular-nums">
                            {exam.result_value == null
                              ? 'Sem valor'
                              : `${exam.result_value} ${exam.result_unit ?? ''}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-bg/40 px-4 py-8 text-center">
                      <h3 className="text-sm font-semibold text-text-main">
                        Nenhum exame registrado
                      </h3>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
                        Registre resultados laboratoriais para acompanhar a evolução clínica.
                      </p>
                      <button
                        type="button"
                        onClick={handleRegisterExamFromOverview}
                        className={`mt-3.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3.5 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Registrar exame
                      </button>
                    </div>
                  )}
                </QueryState>
              </div>

              {latestExams.length > 0 && (
                <div className="mt-4 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={handleRegisterExamFromOverview}
                    className={`inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline ${focus}`}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Registrar exame
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {section === 'exams' && (
        <section
          className={`${panel} p-5 sm:p-6`}
          aria-labelledby="exams-title"
        >
          <SectionHeading
            title="Exames laboratoriais"
            id="exams-title"
            description="Consulte, adicione e atualize resultados de exames"
          />
          <QueryState
            pending={exams.isPending}
            error={exams.isError}
            retry={() => void exams.refetch()}
          >
            <ExamsTab
              profileId={profile.id}
              initialOpenAdd={openAddExamOnSwitch}
              onOpenAddHandled={() => setOpenAddExamOnSwitch(false)}
            />
          </QueryState>
        </section>
      )}

      {section === 'vaccines' && (
        <section
          className={`${panel} p-5 sm:p-6`}
          aria-labelledby="vaccines-title"
        >
          <SectionHeading
            title="Carteira de vacinação"
            id="vaccines-title"
            description="Doses aplicadas e próximos registros de vacinação"
          />
          <QueryState
            pending={vaccines.isPending}
            error={vaccines.isError}
            retry={() => void vaccines.refetch()}
          >
            <VaccinationsTab profileId={profile.id} />
          </QueryState>
        </section>
      )}

      {section === 'treatments' && (
        <section
          className={`${panel} p-5 sm:p-6`}
          aria-labelledby="treatments-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              title="Tratamentos"
              id="treatments-title"
              description="Medicamentos e orientações cadastradas"
            />
            <Link
              to={ROUTE_PATHS.TREATMENTS}
              className={`flex min-h-11 items-center gap-1 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
            >
              Gerenciar{' '}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <QueryState
            pending={treatments.isPending}
            error={treatments.isError}
            retry={() => void treatments.refetch()}
          >
            {treatments.data?.length ? (
              <ul className="divide-y divide-border-subtle">
                {treatments.data.map((treatment) => (
                  <li key={treatment.id}>
                    <Link
                      to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                        id: treatment.id,
                      })}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl py-4 transition hover:bg-surface-bg ${focus}`}
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold">
                          {medicationDisplayName(treatment)}
                        </h3>
                        <p className="mt-1 break-words text-sm text-text-muted">
                          {formatDosage(treatment.dosage_instruction)}
                        </p>
                        <p className="mt-1 text-xs text-text-muted tabular-nums">
                          {describeSchedule(treatment)}
                        </p>
                      </div>
                      <span className="rounded-full bg-vitaly-light px-3 py-1 text-xs font-medium text-vitaly-primary">
                        {statusLabels[treatment.status]}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-text-muted"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty
                title="Nenhum tratamento registrado"
                description="Cadastre seus medicamentos na área de tratamentos."
              />
            )}
          </QueryState>
        </section>
      )}

      {section === 'documents' && (
        <section
          className={`${panel} p-5 sm:p-6`}
          aria-labelledby="documents-title"
        >
          <SectionHeading
            title="Documentos de saúde"
            id="documents-title"
            description="Receitas, laudos e arquivos vinculados ao perfil"
          />
          <div className="relative mb-5">
            <label htmlFor="record-document-search" className="sr-only">
              Buscar documentos por título, tipo ou instituição
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-text-muted"
              aria-hidden="true"
            />
            <input
              id="record-document-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por título, tipo ou instituição…"
              className={`min-h-11 w-full rounded-xl border border-border-subtle bg-surface-bg py-2.5 pl-10 pr-4 text-sm text-text-main placeholder:text-text-muted ${focus}`}
            />
          </div>
          <QueryState
            pending={documents.isPending}
            error={documents.isError}
            retry={() => void documents.refetch()}
          >
            {filteredDocuments.length ? (
              <ul className="divide-y divide-border-subtle">
                {filteredDocuments.map((document) => {
                  const url = safeFileUrl(document.storage_url);
                  return (
                    <li
                      key={document.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-text-main">
                          {document.title}
                        </h3>
                        <p className="mt-1 text-xs text-text-muted tabular-nums">
                          {documentLabels[document.document_type]} ·{' '}
                          {formatDate(
                            document.document_date ?? document.uploaded_at
                          )}
                          {document.issuing_institution
                            ? ` · ${document.issuing_institution}`
                            : ''}
                        </p>
                      </div>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir ${document.title} em nova aba`}
                          className={`flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle px-3.5 text-xs font-semibold text-vitaly-primary hover:bg-vitaly-light ${focus}`}
                        >
                          Abrir{' '}
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <span className="text-xs text-text-muted">
                          Arquivo indisponível
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty
                title={
                  search.trim()
                    ? 'Nenhum documento encontrado'
                    : 'Nenhum documento registrado'
                }
                description={
                  search.trim()
                    ? 'Tente buscar por outro título, tipo ou instituição.'
                    : 'Os documentos vinculados a este perfil aparecerão aqui.'
                }
              />
            )}
          </QueryState>
        </section>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
  id,
}: {
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="mb-4">
      <h2
        id={id}
        className="text-base font-semibold tracking-tight text-text-main"
      >
        {title}
      </h2>
      <p className="mt-0.5 text-xs text-text-muted">{description}</p>
    </div>
  );
}

function ClinicalInfo({
  label,
  value,
  tone,
  onAdd,
}: {
  label: string;
  value?: string | null;
  tone: 'warning' | 'teal' | 'neutral';
  onAdd: () => void;
}) {
  const items = parseClinicalItems(value);
  const isWarning = tone === 'warning';

  const badgeStyle =
    tone === 'warning'
      ? 'badge-warning border border-attention/25'
      : tone === 'teal'
        ? 'bg-vitaly-light text-vitaly-dark border border-vitaly-border/60'
        : 'bg-surface-elevated text-text-main border border-border-subtle';

  return (
    <div
      className={`flex flex-col justify-between rounded-xl border px-4 py-3 ${
        isWarning && items.length > 0
          ? 'border-attention/35 bg-attention-bg/50'
          : 'border-border-subtle bg-surface-bg/40'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-text-main sm:text-sm">
          {label}
        </h3>

        {items.length === 0 && (
          <button
            type="button"
            onClick={onAdd}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
            Adicionar
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium ${badgeStyle}`}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1.5 text-xs text-text-muted">Não informado</p>
      )}
    </div>
  );
}

function Empty({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center px-3 py-8 text-center">
      <h3 className="text-sm font-semibold text-text-main">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
        {description}
      </p>
    </div>
  );
}

function QueryState({
  pending,
  error,
  retry,
  children,
}: {
  pending: boolean;
  error: boolean;
  retry: () => void;
  children: ReactNode;
}) {
  if (pending)
    return (
      <div role="status" className="space-y-3 py-3">
        <p className="text-xs text-text-muted sm:text-sm">
          Carregando registros…
        </p>
        <div
          aria-hidden="true"
          className="h-20 rounded-xl bg-surface-bg motion-safe:animate-pulse"
        />
      </div>
    );
  if (error)
    return (
      <div role="alert" className="rounded-xl border border-border-subtle p-4">
        <p className="text-xs text-text-muted sm:text-sm">
          Não foi possível carregar estes registros.
        </p>
        <button
          type="button"
          onClick={retry}
          className={`mt-2 min-h-9 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm ${focus}`}
        >
          Tentar novamente
        </button>
      </div>
    );
  return <>{children}</>;
}
