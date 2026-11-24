import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';

import { useAuditLogsPaginated } from '@/hooks/useAuditLogs';
import { useProfile } from '@/hooks/useProfile';
import { Pagination } from '@/components/ui/Pagination';
import { getPageNumberFromUrl } from '@/components/ui/paginationUtils';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  buttonRowClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { AccessAuditLog, AuditAction } from '@/types';

// ─────────────────────────────────────────────────────────────
// Config visual por ação
// ─────────────────────────────────────────────────────────────

const ACTION_CONFIG: Record<AuditAction, { label: string; tone: string }> = {
  VISUALIZACAO: { label: 'Visualização', tone: 'badge-info' },
  CRIACAO: { label: 'Criação', tone: 'badge-success' },
  ACEITO: { label: 'Aceito', tone: 'badge-success' },
  EDICAO: { label: 'Edição', tone: 'badge-warning' },
  EXCLUSAO: { label: 'Exclusão', tone: 'badge-critical' },
  REMOCAO: { label: 'Remoção', tone: 'badge-critical' },
  COMPARTILHAMENTO: {
    label: 'Compartilhamento',
    tone: 'bg-vitaly-light text-vitaly-dark',
  },
  VINCULAR_USUARIO: {
    label: 'Vínculo de usuário',
    tone: 'bg-vitaly-light text-vitaly-dark',
  },
  LOGIN: { label: 'Login', tone: 'bg-surface-elevated text-text-muted' },
  LOGOUT: { label: 'Logout', tone: 'bg-surface-elevated text-text-muted' },
  PASSWORD_RESET: {
    label: 'Solicitação de redefinição de senha',
    tone: 'badge-warning',
  },
  PASSWORD_RESET_CONFIRM: {
    label: 'Redefinição de senha',
    tone: 'badge-warning',
  },
  PASSWORD_CHANGE: {
    label: 'Alteração de senha',
    tone: 'badge-warning',
  },
  REGISTRO: {
    label: 'Registro',
    tone: 'bg-vitaly-light text-vitaly-dark',
  },
  CONFIRM_DOSE: { label: 'Confirmação de dose', tone: 'badge-success' },
  CONSULTA_INTERACAO_EXTERNA: {
    label: 'Consulta de interação',
    tone: 'bg-vitaly-light text-vitaly-dark',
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

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function relativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const min = Math.round((now - then) / 60_000);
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
  const { availableProfiles, hasMultipleProfiles, activeProfile } =
    useProfile();

  const [profileId, setProfileId] = useState('');
  const [action, setAction] = useState<AuditAction | ''>('');
  const [resourceType, setResourceType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [pageUrl, setPageUrl] = useState<string | undefined>(undefined);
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

  const updateFilter = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPageUrl(undefined);
  };

  return (
    <div className="space-y-6 pb-6 text-text-main">
      {/* Back */}
      <Link
        to={ROUTE_PATHS.SETTINGS}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Voltar para configurações
      </Link>

      {/* Header */}
      <header className="page-heading">
        <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
          Histórico de acessos
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Registro de quem acessou, criou ou alterou informações de saúde
          {activeProfile ? (
            <>
              {' '}
              de{' '}
              <strong className="font-semibold capitalize text-text-main">
                {formatDisplayName(activeProfile.full_name)}
              </strong>
            </>
          ) : (
            ' dos seus perfis'
          )}{' '}
          (LGPD).
        </p>
      </header>

      {/* Botão de toggle dos filtros (mobile) */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="
            inline-flex items-center gap-2 rounded-xl border
            border-border-subtle bg-surface-card
            px-3 py-2 text-xs font-semibold text-text-main
            transition hover:border-vitaly-border
          "
        >
          Filtros
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-vitaly-primary px-1.5 py-0.5 text-xs font-semibold tabular-nums text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-vitaly-primary hover:underline"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Filtros */}
      <div
        className={`
          rounded-2xl border border-border-subtle bg-surface-card p-4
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
              onChange={(e) => updateFilter(setResourceType)(e.target.value)}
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
                border border-border-subtle bg-surface-bg px-3 py-2.5
                text-sm font-semibold text-text-main
                transition hover:border-vitaly-border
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
              className="h-16 animate-pulse rounded-xl bg-surface-card"
            />
          ))}
        </div>
      )}

      {query.isError && (
        <div className="clinical-error rounded-xl border p-6 text-center text-sm">
          Erro ao carregar o histórico. Tente novamente.
        </div>
      )}

      {!query.isLoading && !query.isError && logs.length === 0 && (
        <div className="clinical-panel flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-6 py-10 text-center">
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            Nenhum registro encontrado
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
            {activeFilterCount > 0
              ? 'Tente remover alguns filtros para ver mais resultados.'
              : 'Ainda não há acessos registrados para seus perfis.'}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-bg px-4 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {!query.isLoading && !query.isError && logs.length > 0 && (
        <>
          <div className="flex items-center justify-between px-1 text-xs text-text-muted">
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

  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="
          flex w-full items-center justify-between gap-3 rounded-xl
          border border-border-subtle bg-surface-card px-4 py-3.5
          text-left transition
          hover:border-vitaly-border hover:bg-vitaly-light/30
          focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-vitaly-primary
        "
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.tone}`}
            >
              {config.label}
            </span>
            <span className="text-xs font-medium text-text-main">
              {humanizeResourceType(log.resource_type)}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums text-text-muted">
            {log.profile_name && <span>{log.profile_name} ·</span>}
            {log.acting_user_email && (
              <span className="truncate">{log.acting_user_email} ·</span>
            )}
            <span title={formatDateTime(log.created_at)}>
              {relativeTime(log.created_at)}
            </span>
          </div>
        </div>

        <ChevronRight
          className="h-4 w-4 shrink-0 text-text-muted"
          aria-hidden="true"
        />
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

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Detalhe do registro"
      description="Informação de auditoria (LGPD)"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-bg p-3.5">
          <div>
            <p className="text-sm font-semibold text-text-main">
              {log.action_display || config.label}
            </p>
            <p className="text-xs text-text-muted">
              {humanizeResourceType(log.resource_type)}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.tone}`}
          >
            {config.label}
          </span>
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
            <Row label="ID do recurso" value={log.resource_id} mono />
          )}
          <Row
            label="Endereço IP"
            value={log.ip_address ?? 'Não registrado'}
            mono
          />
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
    <div className="flex justify-between gap-3 border-b border-border-subtle pb-2 last:border-b-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-text-muted">
        {label}
      </dt>
      <dd
        className={`text-right text-sm font-medium text-text-main ${
          mono ? 'break-all font-mono text-xs' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
