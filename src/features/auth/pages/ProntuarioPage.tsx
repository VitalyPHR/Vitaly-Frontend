import { useState, type ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { Link, generatePath } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Droplets,
  ExternalLink,
  FileText,
  FlaskConical,
  HeartPulse,
  Pencil,
  Pill,
  QrCode,
  Search,
  Syringe,
  UserRound,
  type LucideIcon,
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
import {
  describeSchedule,
  medicationDisplayName,
} from '@/utils/treatmentHelpers';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { ProfileSummary } from '@/contexts/ProfileContext';

const cardClass =
  'rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-2xs';

const sections = [
  { id: 'overview', label: 'Visão geral', icon: ClipboardList },
  { id: 'exams', label: 'Exames', icon: FlaskConical },
  { id: 'vaccines', label: 'Vacinas', icon: Syringe },
  { id: 'treatments', label: 'Medicamentos', icon: Pill },
  { id: 'documents', label: 'Documentos', icon: FileText },
] as const;

type Section = (typeof sections)[number]['id'];

const profileLabels: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente · Criança',
  DEPENDENTE_IDOSO: 'Dependente · Idoso',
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

function formatDate(value?: string | null) {
  if (!value) return 'Não informado';
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime())
    ? 'Não informado'
    : date.toLocaleDateString('pt-BR');
}

function ageFromBirth(value: string) {
  const birth = new Date(`${value}T12:00:00`);
  if (Number.isNaN(birth.getTime())) return 'Idade não informada';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  )
    age--;
  return age >= 0 ? `${age} anos` : 'Idade não informada';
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
      <div
        role="status"
        className={`${cardClass} p-8 text-sm text-[var(--color-text-muted)]`}
      >
        Carregando perfil do prontuário…
      </div>
    );
  return <PatientRecord key={activeProfile.id} profile={activeProfile} />;
}

function PatientRecord({ profile }: { profile: ProfileSummary }) {
  const [section, setSection] = useState<Section>('overview');
  const [editing, setEditing] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [search, setSearch] = useState('');

  const emergency = useEmergencyProfile(profile.id);
  const exams = useLabResults(profile.id);
  const vaccines = useVaccinations(profile.id);
  const treatments = useTreatments(profile.id);
  const documents = useDocuments(profile.id);

  const missingClinicalProfile =
    isAxiosError(emergency.error) && emergency.error.response?.status === 404;
  const clinical = emergency.data;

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
        .includes(search.trim().toLocaleLowerCase('pt-BR')),
    )
    .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));

  const counts: Record<Section, number | null> = {
    overview: null,
    exams: exams.isSuccess ? exams.data.length : null,
    vaccines: vaccines.isSuccess ? vaccines.data.length : null,
    treatments: treatments.isSuccess ? activeTreatments.length : null,
    documents: documents.isSuccess ? documents.data.length : null,
  };

  const bloodTypeLabel =
    emergency.isPending
      ? '…'
      : clinical?.blood_type && clinical.blood_type !== 'DESCONHECIDO'
        ? clinical.blood_type
        : 'Não informado';

  return (
    <div className="space-y-6 pb-6 text-[var(--color-text-main)]">
      {/* 1. FICHA DE IDENTIFICAÇÃO COMPACTA NO TOPO */}
      <header className={`${cardClass} p-5 sm:p-6`}>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <span
              aria-hidden
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-vitaly-primary)] text-lg font-bold text-white"
            >
              {initials || '?'}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-vitaly-primary)]">
                  Prontuário Digital
                </span>
                <span className="rounded-md bg-[var(--color-vitaly-light)] px-2 py-0.5 text-xs font-medium text-[var(--color-vitaly-primary)]">
                  {profileLabels[profile.profile_type]}
                </span>
              </div>

              <h1 className="mt-1 break-words text-xl font-bold tracking-tight sm:text-2xl">
                {profile.full_name}
              </h1>

              {/* Metadados vitais em linha */}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                  {ageFromBirth(profile.date_of_birth)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                  Nasc.: {formatDate(profile.date_of_birth)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 font-semibold text-red-700">
                  <Droplets className="h-3.5 w-3.5" />
                  Sangue: {bloodTypeLabel}
                </span>
                {clinical?.last_updated_at && (
                  <span className="text-[var(--color-text-muted)]">
                    Atualizado em {formatDate(clinical.last_updated_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={ROUTE_PATHS.EMERGENCY_QRCODE}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]"
            >
              <QrCode className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
              QR Code médico
            </Link>

            <button
              type="button"
              onClick={() => {
                setSection('overview');
                setEditing((value) => !value);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[var(--color-vitaly-dark)] sm:text-sm"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              {editing ? 'Fechar edição' : 'Editar resumo clínico'}
            </button>
          </div>
        </div>

        {/* 2. BARRA DE NAVEGAÇÃO DO PRONTUÁRIO COM CONTADORES */}
        <nav
          aria-label="Seções do prontuário"
          className="mt-5 flex gap-1.5 overflow-x-auto border-t border-[var(--color-border-subtle)] pt-4"
        >
          {sections.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            const count = counts[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setSection(id)}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-[var(--color-vitaly-primary)] text-white shadow-2xs'
                    : 'bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-vitaly-light)] hover:text-[var(--color-vitaly-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                <span>{label}</span>
                {count !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-xs tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* 3. CONTEÚDO DA ABA SELECIONADA */}
      {section === 'overview' && (
        <div className="space-y-6">
          <section
            className={`${cardClass} p-5 sm:p-6`}
            aria-labelledby="clinical-title"
          >
            <SectionHeading
              icon={HeartPulse}
              title="Quadros clínicos, alergias e histórico"
              id="clinical-title"
              description="Dados críticos compartilhados com médicos e no cartão de emergência"
            />

            {editing ? (
              <EmergencyProfileForm profileId={profile.id} />
            ) : (
              <QueryState
                pending={emergency.isPending}
                error={emergency.isError && !missingClinicalProfile}
                retry={() => void emergency.refetch()}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <ClinicalInfo
                    icon={AlertTriangle}
                    label="Alergias conhecidas"
                    value={clinical?.allergies_list}
                    highlight={!!clinical?.allergies_list?.trim()}
                  />
                  <ClinicalInfo
                    icon={Activity}
                    label="Condições crônicas"
                    value={clinical?.chronic_conditions_list}
                  />
                  <ClinicalInfo
                    icon={Pill}
                    label="Medicamentos de uso contínuo"
                    value={clinical?.continuous_medications}
                  />
                  <ClinicalInfo
                    icon={HeartPulse}
                    label="Histórico cirúrgico e internações"
                    value={clinical?.surgical_history}
                  />
                </div>

                {/* Divulgação Progressiva para Notas Clínicas Longas */}
                {clinical?.additional_notes && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50">
                    <button
                      type="button"
                      onClick={() => setNotesOpen((v) => !v)}
                      aria-expanded={notesOpen}
                      className="flex min-h-11 w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
                    >
                      <span>Observações clínicas adicionais</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          notesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {notesOpen && (
                      <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {clinical.additional_notes}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </QueryState>
            )}
          </section>

          {/* Grid inferior da Visão Geral: Exames Recentes + Medicamentos Ativos */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Coluna 1: Últimos Exames */}
            <section
              className={`${cardClass} p-5 sm:p-6`}
              aria-labelledby="recent-exams-title"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                    <FlaskConical className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <h2
                      id="recent-exams-title"
                      className="text-sm font-semibold"
                    >
                      Exames recentes
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Últimos valores registrados
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSection('exams')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
                >
                  Ver todos <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>

              <QueryState
                pending={exams.isPending}
                error={exams.isError}
                retry={() => void exams.refetch()}
              >
                {latestExams.length ? (
                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {latestExams.map((exam) => (
                      <li
                        key={exam.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold">
                            {exam.test_name}
                          </h3>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Coleta em {formatDate(exam.collected_at)}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-[var(--color-surface-bg)] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--color-text-main)]">
                          {exam.result_value == null
                            ? 'Ver laudo'
                            : `${exam.result_value} ${exam.result_unit ?? ''}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty
                    icon={FlaskConical}
                    title="Nenhum exame cadastrado"
                    description="Registre resultados laboratoriais na aba Exames."
                  />
                )}
              </QueryState>
            </section>

            {/* Coluna 2: Medicamentos em Uso */}
            <section
              className={`${cardClass} p-5 sm:p-6`}
              aria-labelledby="active-meds-title"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                    <Pill className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <h2
                      id="active-meds-title"
                      className="text-sm font-semibold"
                    >
                      Medicamentos ativos
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Tratamentos atualmente em andamento
                    </p>
                  </div>
                </div>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
                >
                  Gerenciar <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>

              <QueryState
                pending={treatments.isPending}
                error={treatments.isError}
                retry={() => void treatments.refetch()}
              >
                {activeTreatments.length ? (
                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {activeTreatments.slice(0, 4).map((treatment) => (
                      <li key={treatment.id}>
                        <Link
                          to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                            id: treatment.id,
                          })}
                          className="flex items-center justify-between gap-3 py-3 transition hover:text-[var(--color-vitaly-primary)] first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {medicationDisplayName(treatment)}
                            </p>
                            <p className="truncate text-xs text-[var(--color-text-muted)]">
                              {treatment.dosage_instruction} ·{' '}
                              {describeSchedule(treatment)}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty
                    icon={Pill}
                    title="Nenhum medicamento ativo"
                    description="Adicione medicamentos na área de Tratamentos."
                  />
                )}
              </QueryState>
            </section>
          </div>
        </div>
      )}

      {section === 'exams' && (
        <section
          className={`${cardClass} p-5 sm:p-6`}
          aria-labelledby="exams-title"
        >
          <SectionHeading
            icon={FlaskConical}
            title="Exames laboratoriais"
            id="exams-title"
            description="Consulte, adicione e acompanhe a evolução dos resultados"
          />
          <QueryState
            pending={exams.isPending}
            error={exams.isError}
            retry={() => void exams.refetch()}
          >
            <ExamsTab profileId={profile.id} />
          </QueryState>
        </section>
      )}

      {section === 'vaccines' && (
        <section
          className={`${cardClass} p-5 sm:p-6`}
          aria-labelledby="vaccines-title"
        >
          <SectionHeading
            icon={Syringe}
            title="Carteira de vacinação"
            id="vaccines-title"
            description="Histórico de imunizações e próximas doses de reforço"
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
          className={`${cardClass} p-5 sm:p-6`}
          aria-labelledby="treatments-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              icon={Pill}
              title="Histórico de medicamentos"
              id="treatments-title"
              description="Todos os tratamentos ativos, pausados e concluídos deste perfil"
            />
            <Link
              to={ROUTE_PATHS.TREATMENTS}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--color-vitaly-light)] px-3.5 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-vitaly-primary)] hover:text-white"
            >
              Ir para Gestão de Medicamentos
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <QueryState
            pending={treatments.isPending}
            error={treatments.isError}
            retry={() => void treatments.refetch()}
          >
            {treatments.data?.length ? (
              <ul className="divide-y divide-[var(--color-border-subtle)]">
                {treatments.data.map((treatment) => (
                  <li key={treatment.id}>
                    <Link
                      to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                        id: treatment.id,
                      })}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition hover:bg-[var(--color-surface-bg)]"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold">
                          {medicationDisplayName(treatment)}
                        </h3>
                        <p className="mt-0.5 break-words text-xs text-[var(--color-text-secondary)]">
                          {treatment.dosage_instruction} ·{' '}
                          {describeSchedule(treatment)}
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--color-vitaly-light)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-vitaly-primary)]">
                        {statusLabels[treatment.status]}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--color-text-muted)]"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty
                icon={Pill}
                title="Nenhum tratamento registrado"
                description="Cadastre seus medicamentos na área de tratamentos."
              />
            )}
          </QueryState>
        </section>
      )}

      {section === 'documents' && (
        <section
          className={`${cardClass} p-5 sm:p-6`}
          aria-labelledby="documents-title"
        >
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              icon={FileText}
              title="Documentos clínicos anexados"
              id="documents-title"
              description="Receitas, laudos laboratoriais e arquivos vinculados ao paciente"
            />
            <Link
              to={ROUTE_PATHS.DOCUMENTS}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--color-vitaly-light)] px-3.5 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-vitaly-primary)] hover:text-white"
            >
              Gerenciar documentos
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="relative mb-5">
            <label htmlFor="record-document-search" className="sr-only">
              Buscar documentos por título, tipo ou instituição
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden
            />
            <input
              id="record-document-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por título, tipo ou laboratório…"
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] pl-10 pr-4 text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-vitaly-primary)] focus:bg-[var(--color-surface-card)] focus:outline-none"
            />
          </div>

          <QueryState
            pending={documents.isPending}
            error={documents.isError}
            retry={() => void documents.refetch()}
          >
            {filteredDocuments.length ? (
              <ul className="divide-y divide-[var(--color-border-subtle)]">
                {filteredDocuments.map((document) => {
                  const url = safeFileUrl(document.storage_url);
                  return (
                    <li
                      key={document.id}
                      className="flex flex-wrap items-center gap-3 py-3.5"
                    >
                      <span className="rounded-xl bg-[var(--color-vitaly-light)] p-2.5 text-[var(--color-vitaly-primary)]">
                        <FileText className="h-5 w-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold">
                          {document.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          {documentLabels[document.document_type]} ·{' '}
                          {formatDate(
                            document.document_date ?? document.uploaded_at,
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
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-vitaly-light)]"
                        >
                          Abrir arquivo
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      ) : (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          Indisponível
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty
                icon={FileText}
                title={
                  search.trim()
                    ? 'Nenhum documento encontrado'
                    : 'Nenhum documento anexado'
                }
                description={
                  search.trim()
                    ? 'Tente buscar por outro termo.'
                    : 'Envie receitas e exames para consultá-los diretamente no prontuário.'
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
  icon: Icon,
  title,
  description,
  id,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div>
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function ClinicalInfo({
  icon: Icon,
  label,
  value,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
  highlight?: boolean;
}) {
  const hasValue = !!value?.trim();
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? 'border-amber-200 bg-amber-50/50'
          : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/60'
      }`}
    >
      <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
        <Icon
          className={`h-4 w-4 shrink-0 ${
            highlight ? 'text-amber-700' : 'text-[var(--color-vitaly-primary)]'
          }`}
          aria-hidden
        />
        {label}
      </h3>
      <p
        className={`mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed ${
          hasValue
            ? 'font-medium text-[var(--color-text-main)]'
            : 'text-[var(--color-text-muted)]'
        }`}
      >
        {value?.trim() || 'Não informado'}
      </p>
    </div>
  );
}

function Empty({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center px-3 py-8 text-center">
      <span className="mb-3 rounded-2xl bg-[var(--color-vitaly-light)] p-3 text-[var(--color-vitaly-primary)]">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--color-text-muted)]">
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
      <div role="status" className="space-y-3 py-4">
        <div
          aria-hidden
          className="h-20 rounded-xl bg-[var(--color-surface-subtle)] motion-safe:animate-pulse"
        />
      </div>
    );
  if (error)
    return (
      <div
        role="alert"
        className="rounded-xl border border-[var(--color-border-subtle)] p-5 text-center"
      >
        <p className="text-sm text-[var(--color-text-muted)]">
          Não foi possível carregar estes registros no momento.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-3 min-h-10 rounded-xl border border-[var(--color-border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-vitaly-light)]"
        >
          Tentar novamente
        </button>
      </div>
    );
  return <>{children}</>;
}
