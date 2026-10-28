import { useState } from 'react';
import { FileText, Plus, UserCircle, Upload } from 'lucide-react';

import { useDocuments, useDeleteDocument } from '@/hooks/useDocuments';
import { useProfile } from '@/hooks/useProfile';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { DocumentUploadModal } from '@/components/documents/DocumentUploadModal';
import type { DocumentType, MedicalDocument } from '@/types';

type FilterKey = 'ALL' | DocumentType;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: 'RECEITA_MEDICA', label: 'Receitas' },
  { key: 'EXAME_LABORATORIAL', label: 'Exames' },
  { key: 'CARTEIRA_VACINACAO', label: 'Vacinação' },
  { key: 'OUTRO', label: 'Outros' },
];

export function DocumentsPage() {
  const { activeProfile } = useProfile();
  const profileId = activeProfile?.id;

  const { data: documents, isLoading, isError } = useDocuments(profileId);
  const deleteMutation = useDeleteDocument(profileId ?? '');

  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [uploadOpen, setUploadOpen] = useState(false);

  if (!activeProfile) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
        <UserCircle className="h-10 w-10 text-[var(--color-vitaly-primary)]" />
        <p className="text-base font-semibold text-[var(--color-text-main)]">
          Selecione um perfil
        </p>
        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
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
    <div>
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
              Documentos
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              {activeProfile.full_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--color-vitaly-dark)]"
        >
          <Plus className="h-4 w-4" />
          Enviar documento
        </button>
      </div>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`
              rounded-full px-3.5 py-1.5 text-xs font-semibold transition
              ${
                filter === f.key
                  ? 'bg-[var(--color-vitaly-primary)] text-white'
                  : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)] hover:bg-[var(--color-vitaly-light)] hover:text-[var(--color-vitaly-dark)]'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl bg-[var(--color-surface-card)]"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-[var(--color-sos)]">
          Erro ao carregar documentos. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <Upload className="h-8 w-8" />
          </span>
          <p className="text-base font-semibold text-[var(--color-text-main)]">
            {documents?.length === 0
              ? 'Nenhum documento enviado'
              : 'Nenhum documento neste filtro'}
          </p>
          <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
            {documents?.length === 0
              ? 'Envie receitas, exames e carteiras de vacinação para manter tudo à mão.'
              : 'Troque o filtro para ver outros documentos.'}
          </p>
          {documents?.length === 0 && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--color-vitaly-dark)]"
            >
              <Plus className="h-4 w-4" />
              Enviar primeiro documento
            </button>
          )}
        </div>
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
          onClose={() => setUploadOpen(false)}
        />
      )}
    </div>
  );
}