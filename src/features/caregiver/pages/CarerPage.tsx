import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Search } from 'lucide-react';

import { PendingInvitesSection } from '@/components/caregiver/PendingInvitesSection';
import { TreatmentCard } from '@/components/treatments/TreatmentCard';
import { useDependents } from '@/hooks/useDependents';
import { qk } from '@/lib/queryKeys';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { treatmentService } from '@/services/treatmentService';
import { calcStockStatus } from '@/utils/treatmentHelpers';

const panel =
  'clinical-panel rounded-xl border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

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

export function CarerPage() {
  const [search, setSearch] = useState('');
  const dependentsQuery = useDependents();
  const dependents = dependentsQuery.data ?? [];
  const treatmentsQueries = useQueries({
    queries: dependents.map((dependent) => ({
      queryKey: qk.treatments(dependent.id, { status: 'ATIVO' }),
      queryFn: () => treatmentService.list(dependent.id, { status: 'ATIVO' }),
    })),
  });
  const treatmentsReady =
    dependentsQuery.isSuccess &&
    treatmentsQueries.every((query) => query.isSuccess);
  const treatments = treatmentsQueries.flatMap((query) => query.data ?? []);
  const stockAlerts = treatments.filter((treatment) => {
    const status = calcStockStatus(treatment);
    return status === 'estoque_baixo' || status === 'esgotado';
  }).length;
  const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR');
  const visibleDependents = dependents
    .map((dependent, index) => ({
      dependent,
      treatmentsQuery: treatmentsQueries[index],
    }))
    .filter(({ dependent }) =>
      dependent.full_name.toLocaleLowerCase('pt-BR').includes(normalizedSearch)
    );

  return (
    <div className="space-y-6 pb-6 text-text-main">
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Painel do cuidador
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Acompanhe seus dependentes e os tratamentos ativos de cada um.
          </p>
        </div>
        <Link
          to={ROUTE_PATHS.DEPENDENTS}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          Gerenciar dependentes
        </Link>
      </header>

      <PendingInvitesSection />

      {/* 3 KPIs compactos com hierarquia tipográfica */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Dependentes acompanhados',
            value: dependentsQuery.isSuccess ? dependents.length : '—',
          },
          {
            label: 'Tratamentos ativos',
            value: treatmentsReady ? treatments.length : '—',
          },
          {
            label: 'Estoques baixos ou esgotados',
            value: treatmentsReady ? stockAlerts : '—',
          },
        ].map(({ label, value }) => (
          <div key={label} className={`${panel} p-4 sm:p-5`}>
            <p className="text-xs font-medium text-text-muted">{label}</p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {value}
            </p>
          </div>
        ))}
      </div>

      {dependentsQuery.isPending && (
        <div
          role="status"
          aria-label="Carregando dependentes"
          className="grid gap-4 lg:grid-cols-2"
        >
          {[1, 2].map((item) => (
            <div key={item} className={`${panel} h-56 animate-pulse`} />
          ))}
        </div>
      )}

      {dependentsQuery.isError && (
        <div role="alert" className={`${panel} space-y-3 p-6 text-center`}>
          <p className="text-sm text-text-muted">
            Não foi possível carregar os dependentes.
          </p>
          <button
            type="button"
            onClick={() => void dependentsQuery.refetch()}
            className={`text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {dependentsQuery.isSuccess && dependents.length === 0 && (
        <div
          className={`${panel} flex flex-col items-center gap-2 px-6 py-10 text-center`}
        >
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            Nenhum dependente para acompanhar
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
            Adicione um dependente ou aceite um convite de cuidado para
            acompanhar os medicamentos por aqui.
          </p>
          <Link
            to={ROUTE_PATHS.DEPENDENT_NEW}
            className={`mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-bg px-4 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar dependente
          </Link>
        </div>
      )}

      {dependentsQuery.isSuccess && dependents.length > 0 && (
        <section aria-labelledby="dependents-heading" className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2
                id="dependents-heading"
                className="text-base font-semibold tracking-tight text-text-main sm:text-lg"
              >
                Dependentes e medicamentos
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Dosagens, horários e estoque dos tratamentos ativos.
              </p>
            </div>
            <div className="relative sm:w-72">
              <Search
                strokeWidth={1.75}
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Buscar dependente pelo nome"
                placeholder="Buscar dependente…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={`w-full rounded-xl border border-border-subtle bg-surface-card py-2.5 pl-10 pr-3 text-sm placeholder:text-text-muted ${focus}`}
              />
            </div>
          </div>

          {visibleDependents.length === 0 && (
            <p
              role="status"
              className={`${panel} p-8 text-center text-sm text-text-muted`}
            >
              Nenhum dependente encontrado para essa busca.
            </p>
          )}

          <div className="grid items-start gap-4 xl:grid-cols-2">
            {visibleDependents.map(({ dependent, treatmentsQuery }) => (
              <article
                key={dependent.id}
                className={`${panel} overflow-hidden`}
                aria-labelledby={`dependent-${dependent.id}`}
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vitaly-light text-xs font-bold text-vitaly-primary"
                      aria-hidden="true"
                    >
                      {dependent.full_name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((name) => name[0])
                        .join('')
                        .toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3
                        id={`dependent-${dependent.id}`}
                        className="truncate text-sm font-semibold tracking-tight capitalize text-text-main sm:text-base"
                      >
                        {formatDisplayName(dependent.full_name)}
                      </h3>
                      <p className="mt-0.5 text-xs text-text-muted tabular-nums">
                        {dependent.profile_type === 'DEPENDENTE_CRIANCA'
                          ? 'Criança'
                          : dependent.profile_type === 'DEPENDENTE_IDOSO'
                            ? 'Idoso'
                            : 'Dependente'}
                        {treatmentsQuery.isSuccess &&
                          ` · ${treatmentsQuery.data.length} tratamento(s) ativo(s)`}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={ROUTE_PATHS.DEPENDENT_DETAIL.replace(
                      ':id',
                      dependent.id
                    )}
                    aria-label={`Ver prontuário de ${dependent.full_name}`}
                    className={`inline-flex items-center gap-1 text-xs font-semibold text-vitaly-primary hover:underline ${focus}`}
                  >
                    Ver prontuário{' '}
                    <ArrowUpRight
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </header>
                <div className="space-y-3 p-4 sm:p-5">
                  {treatmentsQuery.isPending && (
                    <p
                      role="status"
                      className="animate-pulse py-6 text-center text-sm text-text-muted"
                    >
                      Carregando medicamentos…
                    </p>
                  )}
                  {treatmentsQuery.isError && (
                    <div
                      role="alert"
                      className="space-y-2 py-4 text-center text-sm"
                    >
                      <p className="text-text-muted">
                        Não foi possível carregar os medicamentos deste dependente.
                      </p>
                      <button
                        type="button"
                        onClick={() => void treatmentsQuery.refetch()}
                        className={`font-semibold text-vitaly-primary hover:underline ${focus}`}
                      >
                        Tentar novamente
                      </button>
                    </div>
                  )}
                  {treatmentsQuery.isSuccess &&
                    treatmentsQuery.data.length === 0 && (
                      <div className="py-6 text-center text-xs text-text-muted sm:text-sm">
                        Nenhum medicamento em tratamento ativo.
                      </div>
                    )}
                  {treatmentsQuery.isSuccess &&
                    treatmentsQuery.data.map((treatment) => (
                      <TreatmentCard key={treatment.id} treatment={treatment} />
                    ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
