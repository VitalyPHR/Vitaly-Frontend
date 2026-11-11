import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Eye,
  PlusCircle,
  Pencil,
  Trash2,
  Share2,
  LogIn,
  LogOut,
  UserPlus,
  Brain,
  Filter,
  X,
  ShieldCheck,
  ChevronRight,
  Link2,
  KeyRound,
  CheckCircle2,
  UserMinus,
  Pill,
} from 'lucide-react';

import { useAuditLogsPaginated } from '@/hooks/useAuditLogs';
import { useProfile } from '@/hooks/useProfile';
import { Pagination, getPageNumberFromUrl } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { AccessAuditLog, AuditAction } from '@/types';

// ─────────────────────────────────────────────────────────────
// Config visual por ação
// ─────────────────────────────────────────────────────────────

const ACTION_CONFIG: Record<
  AuditAction,
  { label: string; tone: string; Icon: typeof Eye }
> = {
  VISUALIZACAO: {
    label: 'Visualização',
    tone: 'bg-blue-50 text-blue-700',
    Icon: Eye,
  },
  CRIACAO: {
    label: 'Criação',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: PlusCircle,
  },
  ACEITO: {
    label: 'Aceito',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  EDICAO: {
    label: 'Edição',
    tone: 'bg-amber-50 text-amber-800',
    Icon: Pencil,
  },
  EXCLUSAO: {
    label: 'Exclusão',
    tone: 'bg-red-50 text-red-700',
    Icon: Trash2,
  },
  REMOCAO: {
    label: 'Remoção',
    tone: 'bg-red-50 text-red-700',
    Icon: UserMinus,
  },
  COMPARTILHAMENTO: {
    label: 'Compartilhamento',
    tone: 'bg-violet-50 text-violet-700',
    Icon: Share2,
  },
  VINCULAR_USUARIO: {
    label: 'Vínculo de usuário',
    tone: 'bg-cyan-50 text-cyan-700',
    Icon: Link2,
  },
  LOGIN: {
    label: 'Login',
    tone: 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]',
    Icon: LogIn,
  },
  LOGOUT: {
    label: 'Logout',
    tone: 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]',
    Icon: LogOut,
  },
  PASSWORD_RESET: {
    label: 'Solicitação de redefinição de senha',
    tone: 'bg-amber-50 text-amber-800',
    Icon: KeyRound,
  },
  PASSWORD_RESET_CONFIRM: {
    label: 'Redefinição de senha',
    tone: 'bg-amber-50 text-amber-800',
    Icon: KeyRound,
  },
  PASSWORD_CHANGE: {
    label: 'Alteração de senha',
    tone: 'bg-amber-50 text-amber-800',
    Icon: KeyRound,
  },
  REGISTRO: {
    label: 'Registro',
    tone: 'bg-cyan-50 text-cyan-700',
    Icon: UserPlus,
  },
  CONFIRM_DOSE: {
    label: 'Confirmação de dose',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: Pill,
  },
  CONSULTA_INTERACAO_EXTERNA: {
    label: 'Consulta de interação',
    tone: 'bg-violet-50 text-violet-700',
    Icon: Brain,
  },
};

const ACTION_OPTIONS: { value: AuditAction | ''; label: string }[] = [
  { value: '', label: 'Todas as ações' },
  { value: 'VISUALIZACAO', label: 'Visualização' },
  { value: 'CRIACAO', label: 'Criação' },
  { value: 'ACEITO', label: 'Aceito' },
  { value: 'EDICAO', label: 'Edição' },
  { value: 'EXCLUSAO', label: 'Exclusão' },
  { value: 'REMOCAO', label: 'Remoção' },
  { value: 'COMPARTILHAMENTO', label: 'Compartilhamento' },
  { value: 'VINCULAR_USUARIO', label: 'Vínculo de usuário' },
  { value: 'LOGIN', label: 'Login' },
  { value: 'LOGOUT', label: 'Logout' },
  { value: 'PASSWORD_RESET', label: 'Solicitação de redefinição de senha' },
  { value: 'PASSWORD_RESET_CONFIRM', label: 'Redefinição de senha' },
  { value: 'PASSWORD_CHANGE', label: 'Alteração de senha' },
  { value: 'REGISTRO', label: 'Registro' },
  { value: 'CONFIRM_DOSE', label: 'Confirmação de dose' },
  { value: 'CONSULTA_INTERACAO_EXTERNA', label: 'Consulta de interação' },
];

const RESOURCE_TYPE_SUGGESTIONS = [
  'MedicalDocument',
  'Treatment',
  'VaccinationRecord',
  'LabResult',
  'EmergencyProfile',
  'EmergencyContact',
  'Profile',
  'CaregiverLink',
  'SharedLink',
  'ConsentRecord',
];

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function relativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffMs = now - then;
  const min = Math.round(diffMs / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `há ${d}d`;
  return new Date(iso).toLocaleDateString('pt-BR');
}

function humanizeResourceType(t: string): string {
  return t.replace(/([A-Z])/g, ' $1').trim();
}

// ─────────────────────────────────────────────────────────────
// Página
// ─────────────────────────────────────────────────────────────

export function AuditLogsPage() {
  const { availableProfiles, hasMultipleProfiles } = useProfile();

  // Filtros
  const [profileId, setProfileId] = useState('');
  const [action, setAction] = useState<AuditAction | ''>('');
  const [resourceType, setResourceType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Paginação URL-driven
  const [pageUrl, setPageUrl] = useState<string | undefined>(undefined);

  // Modal de detalhe
  const [selectedLog, setSelectedLog] = useState<AccessAuditLog | null>(null);

  const filters = useMemo(
    () => ({
      profile_id: profileId || undefined,
      action: action || undefined,
      resource_type: resourceType.trim() || undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
    }),
    [profileId, action, resourceType, fromDate, toDate],
  );

  const query = useAuditLogsPaginated({ ...filters, pageUrl });

  const logs = query.data?.results ?? [];
  const total = query.data?.count ?? 0;

  const currentPage = getPageNumberFromUrl(pageUrl);
  const observedPageSize = logs.length || 20;
  const totalPages = Math.max(1, Math.ceil(total / observedPageSize));
  const hasNext = !!query.data?.next;
  const hasPrevious = !!query.data?.previous;

  const activeFilterCount = [
    profileId,
    action,
    resourceType,
    fromDate,
    toDate,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setProfileId('');
    setAction('');
    setResourceType('');
    setFromDate('');
    setToDate('');
    setPageUrl(undefined);
  };

  // Toda mudança de filtro reseta paginação
  const updateFilter = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPageUrl(undefined);
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
              Histórico de acessos
            </h1>
            <p className="mt-0.5 max-w-xl text-xs text-[var(--color-text-muted)]">
              Registro de quem acessou, criou ou alterou informações de saúde
              deste perfil (LGPD).
            </p>
          </div>
        </div>

        <Link
          to={ROUTE_PATHS.SETTINGS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para configurações
        </Link>
      </div>

      {/* Botão de toggle dos filtros (mobile) */}
      <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="
            inline-flex items-center gap-2 rounded-xl border
            border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]
            px-3 py-2 text-xs font-semibold text-[var(--color-text-main)]
            transition hover:border-[var(--color-vitaly-border)]
          "
        >
          <Filter className="h-3.5 w-3.5" />
          Filtros
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-[var(--color-vitaly-primary)] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Filtros */}
      <div
        className={`
          mb-4 rounded-2xl border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)] p-4
          ${showFilters ? 'block' : 'hidden lg:block'}
        `}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hasMultipleProfiles && (
            <div>
              <label htmlFor="filter-profile" className={labelClass}>
                Perfil
              </label>
              <select
                id="filter-profile"
                value={profileId}
                onChange={(e) => updateFilter(setProfileId)(e.target.value)}
                className={inputClass}
              >
                <option value="">Todos os perfis</option>
                {availableProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-action" className={labelClass}>
              Ação
            </label>
            <select
              id="filter-action"
              value={action}
              onChange={(e) =>
                updateFilter(setAction)(e.target.value as AuditAction | '')
              }
              className={inputClass}
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-resource" className={labelClass}>
              Tipo de recurso
            </label>
            <input
              id="filter-resource"
              type="text"
              list="resource-types"
              value={resourceType}
              onChange={(e) =>
                updateFilter(setResourceType)(e.target.value)
              }
              placeholder="Ex: MedicalDocument"
              className={inputClass}
            />
            <datalist id="resource-types">
              {RESOURCE_TYPE_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="filter-from" className={labelClass}>
              De
            </label>
            <input
              id="filter-from"
              type="date"
              value={fromDate}
              onChange={(e) => updateFilter(setFromDate)(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="filter-to" className={labelClass}>
              Até
            </label>
            <input
              id="filter-to"
              type="date"
              value={toDate}
              onChange={(e) => updateFilter(setToDate)(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
              className="
                inline-flex w-full items-center justify-center gap-2 rounded-xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-bg)] px-3 py-2.5
                text-sm font-semibold text-[var(--color-text-main)]
                transition hover:border-[var(--color-vitaly-border)]
                disabled:cursor-not-allowed disabled:opacity-40
              "
            >
              <X className="h-4 w-4" />
              Limpar filtros
            </button>
          </div>
        </div>
      </div>

      {/* Estados */}
      {query.isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-card)]"
            />
          ))}
        </div>
      )}

      {query.isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-[var(--color-sos)]">
          Erro ao carregar o histórico. Tente novamente.
        </div>
      )}

      {!query.isLoading && !query.isError && logs.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
          <ShieldCheck className="h-10 w-10 text-[var(--color-text-muted)]" />
          <p className="text-base font-semibold text-[var(--color-text-main)]">
            Nenhum registro encontrado
          </p>
          <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
            {activeFilterCount > 0
              ? 'Tente remover alguns filtros para ver mais resultados.'
              : 'Ainda não há acessos registrados para seus perfis.'}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-vitaly-dark)]"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {!query.isLoading && !query.isError && logs.length > 0 && (
        <>
          <div className="mb-3 flex items-center justify-between px-1 text-xs text-[var(--color-text-muted)]">
            <span>
              {total} registro{total === 1 ? '' : 's'} encontrado
              {total === 1 ? '' : 's'}
            </span>
            {activeFilterCount > 0 && (
              <span>{activeFilterCount} filtro(s) ativo(s)</span>
            )}
          </div>

          <ul className="space-y-2">
            {logs.map((log) => (
              <LogRow
                key={log.id}
                log={log}
                onClick={() => setSelectedLog(log)}
              />
            ))}
          </ul>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              hasNext={hasNext}
              hasPrevious={hasPrevious}
              onNext={() => {
                if (query.data?.next) setPageUrl(query.data.next);
              }}
              onPrevious={() => {
                if (query.data?.previous) setPageUrl(query.data.previous);
              }}
            />
          )}
        </>
      )}

      {/* Modal de detalhe */}
      {selectedLog && (
        <LogDetailModal
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Linha da lista
// ─────────────────────────────────────────────────────────────

function LogRow({
  log,
  onClick,
}: {
  log: AccessAuditLog;
  onClick: () => void;
}) {
  const config = ACTION_CONFIG[log.action] ?? ACTION_CONFIG.VISUALIZACAO;
  const { Icon } = config;

  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="
          flex w-full items-start gap-3 rounded-xl
          border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)] p-3 text-left transition
          hover:border-[var(--color-vitaly-border)]
          hover:bg-[var(--color-vitaly-light)]/30
          focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-[var(--color-vitaly-primary)]
        "
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.tone}`}
        >
          <Icon className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-main)]">
              {config.label}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              em {humanizeResourceType(log.resource_type)}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--color-text-muted)]">
            {log.profile_name && <span>{log.profile_name}</span>}
            {log.acting_user_email && (
              <span className="truncate">{log.acting_user_email}</span>
            )}
            <span
              className="inline-flex items-center gap-1"
              title={formatDateTime(log.created_at)}
            >
              <Calendar className="h-3 w-3" />
              {relativeTime(log.created_at)}
            </span>
          </div>
        </div>

        <ChevronRight className="h-4 w-4 shrink-0 self-center text-[var(--color-text-muted)]" />
      </button>
    </li>
  );
}

// ─────────────────────────────────────────────────────────────
// Modal de detalhe
// ─────────────────────────────────────────────────────────────

function LogDetailModal({
  log,
  onClose,
}: {
  log: AccessAuditLog;
  onClose: () => void;
}) {
  const config = ACTION_CONFIG[log.action] ?? ACTION_CONFIG.VISUALIZACAO;
  const { Icon } = config;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Detalhe do registro"
      description="Informação de auditoria (LGPD)"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-[var(--color-surface-bg)] p-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${config.tone}`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-main)]">
              {log.action_display || config.label}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {humanizeResourceType(log.resource_type)}
            </p>
          </div>
        </div>

        <dl className="space-y-3">
          <Row label="Data/hora" value={formatDateTime(log.created_at)} />
          <Row
            label="Perfil"
            value={log.profile_name ?? 'Sem perfil associado'}
          />
          <Row
            label="Usuário"
            value={log.acting_user_email ?? 'Não registrado'}
          />
          {log.resource_id && (
            <Row
              label="ID do recurso"
              value={log.resource_id}
              mono
            />
          )}
          <Row label="Endereço IP" value={log.ip_address ?? 'Não registrado'} mono />
        </dl>

        <div className={buttonRowClass}>
          <button
            type="button"
            onClick={onClose}
            className={primaryButtonClass}
          >
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-2 last:border-b-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
        {label}
      </dt>
      <dd
        className={`text-right text-sm font-medium text-[var(--color-text-main)] ${
          mono ? 'break-all font-mono text-xs' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}