import { useMemo, useState } from 'react';
import { Plus, Search, Upload, UserCircle } from 'lucide-react';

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
  const [search, setSearch] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() => {
    const base =
      filter === 'ALL'
        ? documents ?? []
        : (documents ?? []).filter((d) => d.document_type === filter);
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        (d.issuing_institution ?? '').toLowerCase().includes(q),
    );
  }, [documents, filter, search]);

  if (!activeProfile) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
        <UserCircle className="h-10 w-10 text-[var(--color-vitaly-primary)]" />
        <p className="text-base font-semibold text-[var(--color-text-main)]">
          Selecione um perfil
        </p>
        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
          Escolha um paciente no topo da tela para consultar os documentos.
        </p>
      </div>
    );
  }

  const handleDelete = (doc: MedicalDocument) => {
    if (
      !window.confirm(
        `Excluir "${doc.title}"? Esta ação não pode ser desfeita.`,
      )
    )
      return;
    deleteMutation.mutate(doc.id);
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Cabeçalho Padronizado */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-vitaly-primary)]">
            Arquivos Clínicos
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)] sm:text-3xl">
            Documentos e Exames
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Receitas médicas, laudos laboratoriais e comprovantes de{' '}
            <strong className="font-semibold text-[var(--color-text-secondary)]">
              {activeProfile.full_name}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-[var(--color-vitaly-dark)]"
        >
          <Plus className="h-4 w-4" />
          Enviar documento
        </button>
      </header>

      {/* Filtros por Categoria + Busca */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filtrar documentos por tipo"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-1"
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={`
                  min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition
                  ${
                    active
                      ? 'bg-[var(--color-vitaly-primary)] text-white shadow-2xs'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]'
                  }
                `}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título ou laboratório…"
            aria-label="Buscar documentos"
            className="h-10 w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] pl-9 pr-3.5 text-xs text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-vitaly-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]"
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
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <Upload className="h-7 w-7" />
          </span>
          <p className="text-base font-semibold text-[var(--color-text-main)]">
            {documents?.length === 0
              ? 'Nenhum documento enviado'
              : 'Nenhum documento encontrado'}
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--color-text-muted)] sm:text-sm">
            {documents?.length === 0
              ? 'Envie receitas, exames e carteiras de vacinação para manter o histórico sempre acessível.'
              : 'Tente alterar o filtro ou o termo de busca.'}
          </p>
          {documents?.length === 0 && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--color-vitaly-dark)] sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Enviar primeiro documento
            </button>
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
          onClose={() => setUploadOpen(false)}
        />
      )}
    </div>
  );
}
