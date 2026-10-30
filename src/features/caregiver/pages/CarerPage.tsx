import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardList,
  HandHeart,
  PackageCheck,
  Pill,
  Search,
  TriangleAlert,
  Users,
  UsersRound,
} from 'lucide-react';

import { PendingInvitesSection } from '@/components/caregiver/PendingInvitesSection';
import { TreatmentCard } from '@/components/treatments/TreatmentCard';
import { useDependents } from '@/hooks/useDependents';
import { qk } from '@/lib/queryKeys';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { treatmentService } from '@/services/treatmentService';
import { calcStockStatus } from '@/utils/treatmentHelpers';

const panel = 'rounded-2xl border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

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
    <div className="space-y-6 pb-4 text-text-main">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-vitaly-primary/10 text-vitaly-primary ring-1 ring-inset ring-vitaly-primary/15">
            <HandHeart
              className="h-6 w-6"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Painel do cuidador
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Acompanhe seus dependentes e os remédios de cada um.
            </p>
          </div>
        </div>
        <Link
          to={ROUTE_PATHS.DEPENDENTS}
          className={`inline-flex items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          <UsersRound
            className="h-4 w-4"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Gerenciar dependentes
        </Link>
      </header>

      <PendingInvitesSection />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: 'Dependentes acompanhados',
            value: dependentsQuery.isSuccess ? dependents.length : '—',
            Icon: UsersRound,
            tone: 'bg-vitaly-primary/10 text-vitaly-primary ring-vitaly-primary/15',
          },
          {
            label: 'Tratamentos ativos',
            value: treatmentsReady ? treatments.length : '—',
            Icon: ClipboardList,
            tone: 'bg-sky-500/10 text-sky-700 ring-sky-500/15 dark:text-sky-300',
          },
          {
            label: 'Estoques baixos ou esgotados',
            value: treatmentsReady ? stockAlerts : '—',
            Icon: stockAlerts > 0 ? TriangleAlert : PackageCheck,
            tone:
              stockAlerts > 0
                ? 'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300'
                : 'bg-vitaly-primary/10 text-vitaly-primary ring-vitaly-primary/15',
          },
        ].map(({ label, value, Icon, tone }) => (
          <div key={label} className={`${panel} flex items-center gap-4 p-5`}>
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${tone}`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-text-muted">{label}</p>
            </div>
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
            <div key={item} className={`${panel} h-64 animate-pulse`} />
          ))}
        </div>
      )}

      {dependentsQuery.isError && (
        <div role="alert" className={`${panel} space-y-3 p-6 text-center`}>
          <p>Não foi possível carregar os dependentes.</p>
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
          className={`${panel} flex flex-col items-center gap-3 border-dashed p-10 text-center`}
        >
          <span className="mb-1 flex h-16 w-16 items-center justify-center rounded-2xl bg-vitaly-primary/5 ring-1 ring-inset ring-vitaly-primary/10">
            <Users
              className="h-8 w-8 text-vitaly-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </span>
          <h2 className="text-lg font-bold">
            Nenhum dependente para acompanhar
          </h2>
          <p className="max-w-md text-sm text-text-muted">
            Adicione um dependente ou aceite um convite de cuidado para
            acompanhar os remédios por aqui.
          </p>
          <Link
            to={ROUTE_PATHS.DEPENDENT_NEW}
            className={`mt-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-vitaly-dark ${focus}`}
          >
            Adicionar dependente
          </Link>
        </div>
      )}

      {dependentsQuery.isSuccess && dependents.length > 0 && (
        <section aria-labelledby="dependents-heading" className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 id="dependents-heading" className="text-lg font-bold">
                Dependentes e remédios
              </h2>
              <p className="mt-1 text-xs text-text-muted">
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
                placeholder="Buscar dependente"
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
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-vitaly-light/30 p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-vitaly-light font-bold text-vitaly-primary"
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
                        className="break-words font-bold"
                      >
                        {dependent.full_name}
                      </h3>
                      <p className="mt-1 text-xs text-text-muted">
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
                      className="h-4 w-4"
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
                      Carregando remédios…
                    </p>
                  )}
                  {treatmentsQuery.isError && (
                    <div
                      role="alert"
                      className="space-y-2 py-4 text-center text-sm"
                    >
                      <p className="text-text-muted">
                        Não foi possível carregar os remédios deste dependente.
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
                      <div className="flex flex-col items-center gap-2 py-6 text-center text-text-muted">
                        <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-bg ring-1 ring-inset ring-border-subtle">
                          <Pill
                            className="h-6 w-6"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </span>
                        <p className="text-sm">
                          Nenhum remédio em tratamento ativo.
                        </p>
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
