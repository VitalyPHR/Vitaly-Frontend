import { useState, type ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { Link, generatePath } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Droplets,
  ExternalLink,
  FileText,
  FlaskConical,
  HeartPulse,
  Pencil,
  Pill,
  Search,
  ShieldCheck,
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

const panel =
  'rounded-2xl border border-border-subtle bg-surface-card shadow-sm';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';
const sections = [
  { id: 'overview', label: 'Visão geral', icon: ClipboardList },
  { id: 'exams', label: 'Exames', icon: FlaskConical },
  { id: 'vaccines', label: 'Vacinas', icon: Syringe },
  { id: 'treatments', label: 'Tratamentos', icon: Pill },
  { id: 'documents', label: 'Documentos', icon: FileText },
] as const;
type Section = (typeof sections)[number]['id'];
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
      <div role="status" className={`${panel} p-8 text-sm text-text-muted`}>
        Carregando perfil do prontuário…
      </div>
    );
  return <PatientRecord key={activeProfile.id} profile={activeProfile} />;
}

function PatientRecord({ profile }: { profile: ProfileSummary }) {
  const [section, setSection] = useState<Section>('overview');
  const [editing, setEditing] = useState(false);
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
    .slice(0, 3);
  const filteredDocuments = [...(documents.data ?? [])]
    .filter((document) =>
      `${document.title} ${documentLabels[document.document_type]} ${document.issuing_institution ?? ''}`
        .toLocaleLowerCase('pt-BR')
        .includes(search.trim().toLocaleLowerCase('pt-BR'))
    )
    .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));

  return (
    <div className="space-y-6 pb-4 text-text-main">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-vitaly-primary">
            Informações de saúde
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Prontuário
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Histórico e informações clínicas de quem você cuida.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSection('overview');
            setEditing((value) => !value);
          }}
          className={`flex min-h-11 items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          {editing ? 'Fechar edição' : 'Editar resumo clínico'}
        </button>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-5" aria-label="Identificação do perfil">
          <section className={`${panel} overflow-hidden`}>
            <div className="h-20 bg-vitaly-light" aria-hidden="true" />
            <div className="px-5 pb-5">
              <span
                aria-hidden="true"
                className="relative -mt-8 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-surface-card bg-vitaly-primary text-xl font-semibold text-white"
              >
                {initials || '?'}
              </span>
              <h2 className="break-words text-lg font-semibold">
                {profile.full_name}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {profileLabels[profile.profile_type]}
              </p>
              <dl className="mt-5 space-y-4 border-t border-border-subtle pt-5">
                <Detail
                  icon={CalendarDays}
                  label="Nascimento"
                  value={formatDate(profile.date_of_birth)}
                />
                <Detail
                  icon={UserRound}
                  label="Idade"
                  value={ageFromBirth(profile.date_of_birth)}
                />
                <Detail
                  icon={Droplets}
                  label="Tipo sanguíneo"
                  value={
                    emergency.isPending
                      ? 'Carregando…'
                      : emergency.isError && !missingClinicalProfile
                        ? 'Indisponível'
                        : clinical?.blood_type &&
                            clinical.blood_type !== 'DESCONHECIDO'
                          ? clinical.blood_type
                          : 'Não informado'
                  }
                />
              </dl>
            </div>
          </section>
          <section className="rounded-2xl border border-vitaly-border bg-vitaly-light p-5">
            <ShieldCheck
              className="mb-3 h-5 w-5 text-vitaly-primary"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold">Cuidado com contexto</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Este prontuário acompanha o perfil selecionado no cabeçalho.
              Confira o nome antes de adicionar ou editar informações.
            </p>
          </section>
          {clinical?.last_updated_at && (
            <p className="px-1 text-xs leading-relaxed text-text-muted">
              Resumo clínico atualizado em{' '}
              {formatDate(clinical.last_updated_at)}.
            </p>
          )}
        </aside>

        <div className="min-w-0 space-y-6">
          <section
            aria-label="Resumo de registros"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            <Metric
              icon={FlaskConical}
              label="Exames"
              value={exams.isSuccess ? exams.data.length : null}
              onClick={() => setSection('exams')}
            />
            <Metric
              icon={Syringe}
              label="Vacinas"
              value={vaccines.isSuccess ? vaccines.data.length : null}
              onClick={() => setSection('vaccines')}
            />
            <Metric
              icon={Pill}
              label="Tratamentos ativos"
              value={treatments.isSuccess ? activeTreatments.length : null}
              onClick={() => setSection('treatments')}
            />
            <Metric
              icon={FileText}
              label="Documentos"
              value={documents.isSuccess ? documents.data.length : null}
              onClick={() => setSection('documents')}
            />
          </section>
          <nav
            aria-label="Seções do prontuário"
            className="flex gap-1 overflow-x-auto border-b border-border-subtle pb-1"
          >
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={section === id}
                onClick={() => setSection(id)}
                className={`flex min-h-12 shrink-0 items-center gap-2 rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition ${focus} ${section === id ? 'border-vitaly-primary bg-vitaly-light text-vitaly-primary' : 'border-transparent text-text-muted hover:bg-surface-card hover:text-text-main'}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>

          {section === 'overview' && (
            <div className="space-y-6">
              <section
                className={`${panel} p-5 sm:p-6`}
                aria-labelledby="clinical-title"
              >
                <SectionHeading
                  icon={HeartPulse}
                  title="Resumo clínico"
                  id="clinical-title"
                  description="Informações essenciais para o acompanhamento"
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
                        label="Alergias registradas"
                        value={clinical?.allergies_list}
                        highlight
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
                        label="Histórico cirúrgico"
                        value={clinical?.surgical_history}
                      />
                    </div>
                    {clinical?.additional_notes && (
                      <div className="mt-4 rounded-xl border border-border-subtle p-4">
                        <h3 className="text-sm font-semibold">
                          Observações adicionais
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-text-muted">
                          {clinical.additional_notes}
                        </p>
                      </div>
                    )}
                    <p className="mt-4 text-xs leading-relaxed text-text-muted">
                      Informações não preenchidas não indicam ausência de
                      alergias ou condições de saúde.
                    </p>
                  </QueryState>
                )}
              </section>
              <section
                className={`${panel} p-5 sm:p-6`}
                aria-labelledby="recent-exams-title"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <SectionHeading
                    icon={FlaskConical}
                    title="Exames recentes"
                    id="recent-exams-title"
                    description="Últimos resultados registrados neste perfil"
                  />
                  <button
                    type="button"
                    onClick={() => setSection('exams')}
                    className={`flex min-h-11 items-center gap-1 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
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
                  {latestExams.length ? (
                    <ul className="divide-y divide-border-subtle">
                      {latestExams.map((exam) => (
                        <li
                          key={exam.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-4"
                        >
                          <div>
                            <h3 className="text-sm font-semibold">
                              {exam.test_name}
                            </h3>
                            <p className="mt-1 text-xs text-text-muted">
                              Coleta em {formatDate(exam.collected_at)}
                            </p>
                          </div>
                          <p className="text-sm font-semibold tabular-nums">
                            {exam.result_value == null
                              ? 'Resultado não informado'
                              : `${exam.result_value} ${exam.result_unit ?? ''}`}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty
                      icon={FlaskConical}
                      title="Nenhum exame registrado"
                      description="Adicione seus resultados na seção Exames para acompanhar o histórico."
                    />
                  )}
                </QueryState>
              </section>
            </div>
          )}

          {section === 'exams' && (
            <section
              className={`${panel} p-5 sm:p-6`}
              aria-labelledby="exams-title"
            >
              <SectionHeading
                icon={FlaskConical}
                title="Exames laboratoriais"
                id="exams-title"
                description="Consulte, adicione e atualize resultados de exames"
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
              className={`${panel} p-5 sm:p-6`}
              aria-labelledby="vaccines-title"
            >
              <SectionHeading
                icon={Syringe}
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
                  icon={Pill}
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
                              {treatment.dosage_instruction}
                            </p>
                            <p className="mt-2 text-xs text-text-muted">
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
              className={`${panel} p-5 sm:p-6`}
              aria-labelledby="documents-title"
            >
              <SectionHeading
                icon={FileText}
                title="Documentos de saúde"
                id="documents-title"
                description="Receitas, laudos e arquivos vinculados ao perfil"
              />
              <div className="relative mb-5">
                <label htmlFor="record-document-search" className="sr-only">
                  Buscar documentos por título, tipo ou instituição
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="record-document-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por título, tipo ou instituição…"
                  className={`min-h-11 w-full rounded-xl border border-border-subtle bg-surface-bg py-3 pl-10 pr-4 text-sm text-text-main placeholder:text-text-muted ${focus}`}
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
                          className="flex flex-wrap items-center gap-3 py-4"
                        >
                          <span className="rounded-xl bg-vitaly-light p-3 text-vitaly-primary">
                            <FileText className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="break-words text-sm font-semibold">
                              {document.title}
                            </h3>
                            <p className="mt-1 text-xs text-text-muted">
                              {documentLabels[document.document_type]} ·{' '}
                              {formatDate(
                                document.document_date ?? document.uploaded_at
                              )}
                            </p>
                            {document.issuing_institution && (
                              <p className="mt-1 break-words text-xs text-text-muted">
                                {document.issuing_institution}
                              </p>
                            )}
                          </div>
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Abrir ${document.title} em nova aba`}
                              className={`flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle px-3 text-sm font-semibold text-vitaly-primary hover:bg-vitaly-light ${focus}`}
                            >
                              Abrir{' '}
                              <ExternalLink
                                className="h-4 w-4"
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
                    icon={FileText}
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
      </div>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
      <div>
        <dt className="text-xs text-text-muted">{label}</dt>
        <dd className="mt-1 text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}
function Metric({
  icon: Icon,
  label,
  value,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: number | null;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${panel} p-4 text-left transition hover:border-vitaly-border ${focus}`}
    >
      <div className="flex items-center justify-between gap-2">
        <Icon className="h-5 w-5 text-vitaly-primary" aria-hidden="true" />
        <span className="text-2xl font-semibold tabular-nums">
          {value ?? '—'}
        </span>
      </div>
      <span className="mt-3 block text-xs font-medium text-text-muted">
        {label}
      </span>
    </button>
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
      <Icon
        className="mt-0.5 h-5 w-5 shrink-0 text-vitaly-primary"
        aria-hidden="true"
      />
      <div>
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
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
  return (
    <div
      className={`rounded-xl border p-4 ${highlight ? 'border-amber-500/25 bg-amber-500/5' : 'border-border-subtle bg-surface-bg/50'}`}
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
        {label}
      </h3>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-text-muted">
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
    <div className="flex flex-col items-center px-3 py-10 text-center">
      <span className="mb-4 rounded-2xl bg-vitaly-light p-4 text-vitaly-primary">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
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
        <p className="text-sm text-text-muted">Carregando registros…</p>
        <div
          aria-hidden="true"
          className="h-24 rounded-xl bg-surface-bg motion-safe:animate-pulse"
        />
      </div>
    );
  if (error)
    return (
      <div role="alert" className="rounded-xl border border-border-subtle p-5">
        <p className="text-sm text-text-muted">
          Não foi possível carregar estes registros.
        </p>
        <button
          type="button"
          onClick={retry}
          className={`mt-3 min-h-11 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
        >
          Tentar novamente
        </button>
      </div>
    );
  return <>{children}</>;
}
