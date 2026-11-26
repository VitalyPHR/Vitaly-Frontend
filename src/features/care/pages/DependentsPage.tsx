import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ShieldCheck,
  HeartHandshake,
} from 'lucide-react';

import { useDependents, useDeleteDependent } from '@/hooks/useDependents';
import { useCaregiverDependents } from '@/hooks/useCaregiverDependents';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { PendingInvitesSection } from '@/components/caregiver/PendingInvitesSection';
import type {
  Profile,
  CaregiverLink,
  CaregiverPermission,
} from '@/types';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const PROFILE_TYPE_LABEL: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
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

type UnifiedItem =
  | { kind: 'owned'; profile: Profile; key: string }
  | { kind: 'shared'; link: CaregiverLink; key: string };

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

export function DependentsPage() {
  const navigate = useNavigate();
  const ownedQuery = useDependents();
  const sharedQuery = useCaregiverDependents();
  const deleteMutation = useDeleteDependent();

  const isLoading = ownedQuery.isLoading || sharedQuery.isLoading;
  const isError = ownedQuery.isError || sharedQuery.isError;

  const items: UnifiedItem[] = useMemo(() => {
    const owned: UnifiedItem[] = (ownedQuery.data ?? []).map((p) => ({
      kind: 'owned',
      profile: p,
      key: `owned-${p.id}`,
    }));
    const shared: UnifiedItem[] = (sharedQuery.data ?? []).map((l) => ({
      kind: 'shared',
      link: l,
      key: `shared-${l.id}`,
    }));
    return [...owned, ...shared];
  }, [ownedQuery.data, sharedQuery.data]);

  const ownedCount = ownedQuery.data?.length ?? 0;
  const sharedCount = sharedQuery.data?.length ?? 0;

  const handleDeleteOwned = (dep: Profile) => {
    if (
      !window.confirm(
        `Remover ${dep.full_name}? Esta ação pode ser revertida.`,
      )
    )
      return;
    deleteMutation.mutate(dep.id);
  };

  const totalEmpty = !isLoading && !isError && items.length === 0;

  const subtitle =
    ownedCount + sharedCount === 0
      ? 'Gerencie os prontuários das pessoas sob sua responsabilidade.'
      : [
          `${ownedCount} próprio${ownedCount === 1 ? '' : 's'}`,
          sharedCount > 0
            ? `${sharedCount} compartilhado${sharedCount === 1 ? '' : 's'}`
            : null,
        ]
          .filter(Boolean)
          .join(' · ');

  return (
    <div className="family-page space-y-6 pb-6 text-text-main">
      {/* Header */}
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Meus dependentes
          </h1>
          <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
          className="
            inline-flex min-h-11 items-center gap-2 rounded-xl
            bg-vitaly-primary px-4 py-2.5
            text-sm font-semibold text-white transition
            hover:bg-vitaly-dark
          "
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Adicionar dependente
        </button>
      </header>

      <PendingInvitesSection />

      {/* Estados */}
      {isLoading && (
        <div className="family-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl bg-surface-card"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="clinical-error rounded-xl border p-6 text-center text-sm">
          Erro ao carregar dependentes. Tente novamente.
        </div>
      )}

      {totalEmpty && (
        <div
          className="
            clinical-panel flex flex-col items-center gap-2 rounded-xl
            border border-border-subtle
            bg-surface-card px-6 py-10 text-center
          "
        >
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            Nenhum dependente cadastrado
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
            Adicione crianças, idosos ou familiares que você acompanha para
            gerenciar tratamentos e emergências.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
            className="
              mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl
              border border-border-subtle bg-surface-bg px-4 py-2
              text-xs font-semibold text-vitaly-primary transition
              hover:bg-vitaly-light
            "
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar primeiro dependente
          </button>
        </div>
      )}

      {/* Grid unificado */}
      {!isLoading && !isError && items.length > 0 && (
        <div className="family-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) =>
            item.kind === 'owned' ? (
              <OwnedDependentCard
                key={item.key}
                profile={item.profile}
                onOpen={() =>
                  navigate(
                    ROUTE_PATHS.DEPENDENT_DETAIL.replace(
                      ':id',
                      item.profile.id,
                    ),
                  )
                }
                onEdit={() =>
                  navigate(
                    ROUTE_PATHS.DEPENDENT_EDIT.replace(':id', item.profile.id),
                  )
                }
                onDelete={() => handleDeleteOwned(item.profile)}
                isDeleting={deleteMutation.isPending}
              />
            ) : (
              <SharedDependentCard
                key={item.key}
                link={item.link}
                onOpen={() => {
                  if (item.link.permission_level === 'APENAS_EMERGENCIA') {
                    navigate(ROUTE_PATHS.EMERGENCY_PROFILE);
                  } else {
                    navigate(
                      ROUTE_PATHS.DEPENDENT_DETAIL.replace(
                        ':id',
                        item.link.dependent_profile,
                      ),
                    );
                  }
                }}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Card: dependente PRÓPRIO (owner)
// ─────────────────────────────────────────────────────────────

function OwnedDependentCard({
  profile,
  onOpen,
  onEdit,
  onDelete,
  isDeleting,
}: {
  profile: Profile;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}) {
  const name = formatDisplayName(profile.full_name);
  const initials =
    profile.full_name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || '?';

  return (
    <article
      className="
        dependent-card flex flex-col gap-4 rounded-xl
        border border-border-subtle
        bg-surface-card p-5
        transition hover:border-vitaly-border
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
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight capitalize text-text-main">
            {name}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted tabular-nums">
            {PROFILE_TYPE_LABEL[profile.profile_type] ?? profile.profile_type} ·{' '}
            {calcAge(profile.date_of_birth)} anos
          </p>
        </div>
      </div>

      <div className="dependent-actions flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="
            inline-flex min-h-10 flex-1 items-center justify-center rounded-xl
            bg-vitaly-primary px-3 py-2
            text-xs font-semibold text-white transition
            hover:bg-vitaly-dark
          "
        >
          Ver prontuário
        </button>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Editar ${profile.full_name}`}
          className="
            flex h-10 w-10 items-center justify-center rounded-xl
            border border-border-subtle
            text-text-muted transition
            hover:border-vitaly-border
            hover:text-vitaly-primary
          "
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          aria-label={`Remover ${profile.full_name}`}
          className="
            flex h-10 w-10 items-center justify-center rounded-xl
            border border-border-subtle
            text-text-muted transition
            hover:border-critical hover:bg-critical-bg hover:text-critical
            disabled:opacity-50
          "
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────
// Card: dependente COMPARTILHADO (caregiver)
// ─────────────────────────────────────────────────────────────

function SharedDependentCard({
  link,
  onOpen,
}: {
  link: CaregiverLink;
  onOpen: () => void;
}) {
  const name = formatDisplayName(link.dependent_profile_name);
  const initial = name.charAt(0).toUpperCase() || '?';
  const meta = SHARED_PERMISSION[link.permission_level];
  const { Icon } = meta;
  const isEmergencyOnly = link.permission_level === 'APENAS_EMERGENCIA';

  return (
    <article
      className="
        dependent-card flex flex-col gap-4 rounded-xl
        border border-vitaly-border
        bg-surface-card p-5
        transition hover:border-vitaly-primary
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
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold tracking-tight capitalize text-text-main">
              {name}
            </h3>
            <span className="shrink-0 rounded-full bg-vitaly-light px-2 py-0.5 text-xs font-semibold text-vitaly-dark">
              Compartilhado
            </span>
          </div>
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
        {isEmergencyOnly ? 'Ver perfil crítico' : 'Ver prontuário'}
      </button>
    </article>
  );
}