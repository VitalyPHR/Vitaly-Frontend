import { ExternalLink, Trash2, Loader2 } from 'lucide-react';
import { generatePath, Link } from 'react-router-dom';

import type { MedicalDocument, DocumentType, ProcessedStatus } from '@/types';
import { ROUTE_PATHS } from '@/routes/routePaths';

const TYPE_CONFIG: Record<DocumentType, { label: string; tone: string }> = {
  RECEITA_MEDICA: {
    label: 'Receita',
    tone: 'badge-success',
  },
  EXAME_LABORATORIAL: {
    label: 'Exame',
    tone: 'badge-info',
  },
  CARTEIRA_VACINACAO: {
    label: 'Vacinação',
    tone: 'badge-warning',
  },
  OUTRO: {
    label: 'Outro',
    tone: 'bg-surface-elevated text-text-muted',
  },
};

const STATUS_CONFIG: Record<ProcessedStatus, { label: string; tone: string }> =
  {
    PENDING: {
      label: 'Não processado',
      tone: 'bg-surface-elevated text-text-muted',
    },
    PROCESSING: {
      label: 'Processando…',
      tone: 'badge-info',
    },
    DONE: {
      label: 'Processado',
      tone: 'badge-success',
    },
    FAILED: {
      label: 'Falhou',
      tone: 'badge-critical',
    },
  };

interface DocumentCardProps {
  document: MedicalDocument;
  onDelete?: (doc: MedicalDocument) => void;
  isDeleting?: boolean;
}

export function DocumentCard({
  document,
  onDelete,
  isDeleting,
}: DocumentCardProps) {
  const { label: typeLabel, tone: typeTone } =
    TYPE_CONFIG[document.document_type];
  const status = STATUS_CONFIG[document.processed_status];
  const isProcessing = document.processed_status === 'PROCESSING';

  const uploadedAt = new Date(document.uploaded_at).toLocaleDateString('pt-BR');
  const documentDate = document.document_date
    ? new Date(document.document_date + 'T00:00:00').toLocaleDateString('pt-BR')
    : null;

  return (
    <article className="clinical-panel flex flex-col justify-between gap-3.5 rounded-xl border border-border-subtle bg-surface-card p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${typeTone}`}
          >
            {typeLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${status.tone}`}
          >
            {isProcessing && (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            )}
            {status.label}
          </span>
        </div>

        <h3 className="mt-2.5 truncate text-sm font-semibold tracking-tight text-text-main sm:text-base">
          {onDelete ? (
            <Link className="underline underline-offset-4" to={generatePath(ROUTE_PATHS.DOCUMENT_DETAIL, { id: document.id })}>
              {document.title}
            </Link>
          ) : document.title}
        </h3>

        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs text-text-muted tabular-nums">
          {documentDate && <span>{documentDate} ·</span>}
          {document.issuing_doctor_name && (
            <span className="truncate">{document.issuing_doctor_name} ·</span>
          )}
          <span>Enviado em {uploadedAt}</span>
        </div>
      </div>

      <div className="flex gap-2 border-t border-border-subtle pt-3">
        {document.storage_url ? (
          <a
            href={document.storage_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3 py-2 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light/40"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir documento
          </a>
        ) : (
          <span className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-border-subtle bg-surface-bg px-3 py-2 text-xs font-semibold text-text-muted opacity-60">
            Sem arquivo
          </span>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(document)}
            disabled={isDeleting}
            aria-label="Excluir documento"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-text-muted transition hover:border-critical hover:bg-critical-bg hover:text-critical disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
