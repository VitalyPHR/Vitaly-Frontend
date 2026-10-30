import { useState } from 'react';
import {
  FileText,
  Plus,
  X,
  ExternalLink,
  FlaskConical,
  Syringe,
  File,
} from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import { useDocuments } from '@/hooks/useDocuments';
import { DocumentUploadModal } from './DocumentUploadModal';
import type { DocumentType, MedicalDocument } from '@/types';

interface SourceDocumentPickerProps {
  profileId: string;
  value: string | null;                    // UUID do documento ou null
  onChange: (documentId: string | null) => void;
  /** Tipo pré-selecionado no upload rápido. */
  defaultDocumentType?: DocumentType;
  /** Rótulo do campo. */
  label?: string;
  /** Texto auxiliar embaixo do picker. */
  hint?: string;
}

const TYPE_ICON: Record<DocumentType, typeof FileText> = {
  RECEITA_MEDICA: FileText,
  EXAME_LABORATORIAL: FlaskConical,
  CARTEIRA_VACINACAO: Syringe,
  OUTRO: File,
};

const TYPE_LABEL: Record<DocumentType, string> = {
  RECEITA_MEDICA: 'Receita',
  EXAME_LABORATORIAL: 'Exame',
  CARTEIRA_VACINACAO: 'Vacinação',
  OUTRO: 'Outro',
};

export function SourceDocumentPicker({
  profileId,
  value,
  onChange,
  defaultDocumentType = 'RECEITA_MEDICA',
  label = 'Documento de origem',
  hint = 'Vincule a receita, exame ou carteira que originou este registro.',
}: SourceDocumentPickerProps) {
  const [listOpen, setListOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const { data: documents = [], isLoading } = useDocuments(profileId);

  const selected: MedicalDocument | null = value
    ? documents.find((d) => d.id === value) ?? null
    : null;

  // ── Card com documento vinculado ─────────────────────
  if (selected) {
    const Icon = TYPE_ICON[selected.document_type];
    return (
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]">
          {label}
        </label>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-vitaly-border)] bg-[var(--color-vitaly-light)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70 text-[var(--color-vitaly-primary)]">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-vitaly-dark)]">
                {selected.title}
              </p>
              <p className="text-xs text-[var(--color-vitaly-dark)]/70">
                {TYPE_LABEL[selected.document_type]}
                {selected.document_date
                  ? ` · ${new Date(
                      selected.document_date + 'T00:00:00',
                    ).toLocaleDateString('pt-BR')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {selected.storage_url && (
              <a
                href={selected.storage_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg p-1.5 text-[var(--color-vitaly-primary)] transition hover:bg-white/60"
                aria-label="Abrir documento"
                title="Abrir documento"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Remover vínculo"
              className="rounded-lg p-1.5 text-[var(--color-vitaly-primary)] transition hover:bg-white/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {hint && (
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{hint}</p>
        )}
      </div>
    );
  }

  // ── Estado vazio ─────────────────────────────────────
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]">
        {label}
      </label>

      <button
        type="button"
        onClick={() => setListOpen(true)}
        className="
          flex w-full items-center gap-3 rounded-xl border
          border-dashed border-[var(--color-border-subtle)]
          bg-[var(--color-surface-bg)] px-4 py-3 text-left
          transition hover:border-[var(--color-vitaly-border)]
          hover:bg-[var(--color-vitaly-light)]/40
          focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-[var(--color-vitaly-primary)]
        "
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
          <Plus className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--color-text-main)]">
            Vincular documento
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">Opcional</p>
        </div>
      </button>

      {hint && (
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{hint}</p>
      )}

      {/* Modal de listagem */}
      <Modal
        isOpen={listOpen}
        onClose={() => setListOpen(false)}
        title="Selecionar documento"
        description="Escolha o documento que originou este registro."
      >
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-bg)]"
              />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="py-8 text-center">
            <FileText className="mx-auto mb-2 h-8 w-8 text-[var(--color-text-muted)]" />
            <p className="text-sm font-medium text-[var(--color-text-main)]">
              Nenhum documento enviado
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Envie um documento para vincular.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {documents.map((doc) => {
              const Icon = TYPE_ICON[doc.document_type];
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(doc.id);
                      setListOpen(false);
                    }}
                    className="
                      flex w-full items-center gap-3 rounded-xl border
                      border-[var(--color-border-subtle)]
                      bg-[var(--color-surface-card)] p-3 text-left
                      transition hover:border-[var(--color-vitaly-border)]
                      hover:bg-[var(--color-vitaly-light)]/30
                    "
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                        {doc.title}
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {TYPE_LABEL[doc.document_type]}
                        {doc.document_date
                          ? ` · ${new Date(
                              doc.document_date + 'T00:00:00',
                            ).toLocaleDateString('pt-BR')}`
                          : ''}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-3">
          <button
            type="button"
            onClick={() => {
              setListOpen(false);
              setUploadOpen(true);
            }}
            className="
              inline-flex w-full items-center justify-center gap-2 rounded-xl
              border border-[var(--color-border-subtle)]
              bg-[var(--color-surface-bg)] px-4 py-2.5 text-sm font-semibold
              text-[var(--color-text-main)] transition
              hover:border-[var(--color-vitaly-border)]
              hover:bg-[var(--color-vitaly-light)]/40
            "
          >
            <Plus className="h-4 w-4" />
            Enviar novo documento
          </button>
        </div>
      </Modal>

      {/* Modal de upload rápido */}
      {uploadOpen && (
        <DocumentUploadModal
          profileId={profileId}
          defaultDocumentType={defaultDocumentType}
          onClose={() => setUploadOpen(false)}
          onUploaded={() => {
            setUploadOpen(false);
            setListOpen(true);
          }}
        />
      )}
    </div>
  );
}