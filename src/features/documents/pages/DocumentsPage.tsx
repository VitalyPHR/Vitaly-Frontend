import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link, useMatch, useNavigate } from 'react-router-dom';

import { useDocuments, useDeleteDocument } from '@/hooks/useDocuments';
import { useProfile } from '@/hooks/useProfile';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { DocumentUploadModal } from '@/components/documents/DocumentUploadModal';
import type { DocumentType, MedicalDocument } from '@/types';
import { ROUTE_PATHS } from '@/routes/routePaths';

type FilterKey = 'ALL' | DocumentType;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: 'RECEITA_MEDICA', label: 'Receitas' },
  { key: 'EXAME_LABORATORIAL', label: 'Exames' },
  { key: 'CARTEIRA_VACINACAO', label: 'Vacinação' },
  { key: 'OUTRO', label: 'Outros' },
];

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

export function DocumentsPage() {
  const { activeProfile } = useProfile();
  const profileId = activeProfile?.id;

  const { data: documents, isLoading, isError } = useDocuments(profileId);
  const deleteMutation = useDeleteDocument(profileId ?? '');

  const [filter, setFilter] = useState<FilterKey>('ALL');
  const uploadOpen = useMatch(ROUTE_PATHS.DOCUMENT_UPLOAD) !== null;
  const navigate = useNavigate();

  if (!activeProfile) {
    return (
      <div className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-10 text-center">
        <p className="text-base font-semibold tracking-tight text-text-main">
          Selecione um perfil
        </p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-text-muted">
          Escolha um perfil no topo da tela para ver os documentos.
        </p>
      </div>
    );
  }

  const handleDelete = (doc: MedicalDocument) => {
    if (!window.confirm(`Excluir "${doc.title}"? Esta ação não pode ser desfeita.`))
      return;
    deleteMutation.mutate(doc.id);
  };

  const filtered =
    filter === 'ALL'
      ? documents ?? []
      : (documents ?? []).filter((d) => d.document_type === filter);

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* Header */}
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Documentos
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Receitas médicas, laudos laboratoriais e comprovantes de{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile.full_name)}
            </strong>
            .
          </p>
        </div>

        <Link
          to={ROUTE_PATHS.DOCUMENT_UPLOAD}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Enviar documento
        </Link>
      </header>

      {/* Filtros */}
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`
              rounded-full px-3.5 py-2 text-xs font-semibold transition
              ${
                filter === f.key
                  ? 'bg-vitaly-primary text-white'
                  : 'border border-border-subtle bg-surface-card text-text-muted hover:bg-vitaly-light hover:text-vitaly-dark'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl bg-surface-card"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="clinical-error rounded-xl border p-6 text-center text-sm">
          Erro ao carregar documentos. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <div className="clinical-panel flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-6 py-10 text-center">
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            {documents?.length === 0
              ? 'Nenhum documento enviado'
              : 'Nenhum documento neste filtro'}
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
            {documents?.length === 0
              ? 'Envie receitas, exames e carteiras de vacinação para manter o histórico sempre acessível.'
              : 'Troque o filtro acima para visualizar outros documentos.'}
          </p>
          {documents?.length === 0 && (
            <Link
              to={ROUTE_PATHS.DOCUMENT_UPLOAD}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-bg px-4 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Enviar primeiro documento
            </Link>
          )}
        </div>
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </div>
      )}

      {uploadOpen && (
        <DocumentUploadModal
          profileId={activeProfile.id}
          onClose={() => navigate(ROUTE_PATHS.DOCUMENTS, { replace: true })}
        />
      )}
    </div>
  );
}
