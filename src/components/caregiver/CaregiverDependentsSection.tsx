import { useNavigate } from 'react-router-dom';
import { Eye, HeartHandshake, ShieldCheck } from 'lucide-react';

import { useCaregiverDependents } from '@/hooks/useCaregiverDependents';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { CaregiverLink, CaregiverPermission } from '@/types';

const PERMISSION_META: Record<
  CaregiverPermission,
  { label: string; tone: string; Icon: typeof Eye }
> = {
  VISUALIZACAO: {
    label: 'Visualização',
    tone: 'bg-blue-50 text-blue-700',
    Icon: Eye,
  },
  GESTAO_COMPLETA: {
    label: 'Gestão completa',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: ShieldCheck,
  },
  APENAS_EMERGENCIA: {
    label: 'Apenas emergência',
    tone: 'bg-amber-50 text-amber-700',
    Icon: HeartHandshake,
  },
};

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lower = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      const l = w.toLocaleLowerCase('pt-BR');
      if (i > 0 && lower.has(l)) return l;
      return l.charAt(0).toLocaleUpperCase('pt-BR') + l.slice(1);
    })
    .join(' ');
}

export function CaregiverDependentsSection() {
  const navigate = useNavigate();
  const { data: links, isLoading, isError } = useCaregiverDependents();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl bg-surface-card"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-critical">
        Não foi possível carregar os dependentes que você acompanha.
      </div>
    );
  }

  if (!links || links.length === 0) return null;

  return (
    <section className="space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-text-main">
            Que eu acompanho
          </h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Dependentes de outras contas que autorizaram seu cuidado.
          </p>
        </div>
        <span className="rounded-full bg-vitaly-light px-2.5 py-0.5 text-xs font-semibold tabular-nums text-vitaly-dark">
          {links.length}
        </span>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {links.map((link: CaregiverLink) => (
          <CaregiverDependentCard
            key={link.id}
            link={link}
            onOpen={() =>
              navigate(
                ROUTE_PATHS.DEPENDENT_DETAIL.replace(
                  ':id',
                  link.dependent_profile,
                ),
              )
            }
          />
        ))}     
      </div>
    </section>  
  );
}

function CaregiverDependentCard({
  link,
  onOpen,
}: {
  link: CaregiverLink;
  onOpen: () => void;
}) {
  const meta = PERMISSION_META[link.permission_level];
  const { Icon } = meta;
  const name = formatDisplayName(link.dependent_profile_name);
  const initial = name.charAt(0).toUpperCase() || '?';

  return (
    <article
      className="
        flex flex-col gap-4 rounded-xl border border-border-subtle
        bg-surface-card p-5 transition
        hover:border-vitaly-border
      "
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="
            flex h-11 w-11 shrink-0 items-center justify-center
            rounded-full bg-vitaly-light
            text-sm font-bold text-vitaly-primary
          "
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold capitalize text-text-main">
            {name}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted">
            Você é cuidador
          </p>
        </div>
      </div>

      <div>
        <span
          className={`
            inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
            text-xs font-semibold ${meta.tone}
          `}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {meta.label}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="
          inline-flex min-h-10 w-full items-center justify-center
          rounded-xl bg-vitaly-primary px-3 py-2
          text-xs font-semibold text-white transition
          hover:bg-vitaly-dark
        "
      >
        Ver prontuário
      </button>
    </article>
  );
}