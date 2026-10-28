import {
  FileText,
  FlaskConical,
  Syringe,
  File,
  ExternalLink,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

import type { MedicalDocument, DocumentType, ProcessedStatus } from '@/types';

const TYPE_CONFIG: Record<
  DocumentType,
  { label: string; Icon: typeof FileText; tone: string }
> = {
  RECEITA_MEDICA: {
    label: 'Receita',
    Icon: FileText,
    tone: 'bg-emerald-50 text-emerald-700',
  },
  EXAME_LABORATORIAL: {
    label: 'Exame',
    Icon: FlaskConical,
    tone: 'bg-blue-50 text-blue-700',
  },
  CARTEIRA_VACINACAO: {
    label: 'Vacinação',
    Icon: Syringe,
    tone: 'bg-amber-50 text-amber-700',
  },
  OUTRO: {
    label: 'Outro',
    Icon: File,
    tone: 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]',
  },
};

const STATUS_CONFIG: Record<
  ProcessedStatus,
  { label: string; tone: string; Icon: typeof Loader2 }
> = {
  PENDING: {
    label: 'Não processado',
    tone: 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]',
    Icon: File,
  },
  PROCESSING: {
    label: 'Processando…',
    tone: 'bg-blue-50 text-blue-700',
    Icon: Loader2,
  },
  DONE: {
    label: 'Processado',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  FAILED: {
    label: 'Falhou',
    tone: 'bg-red-50 text-red-700',
    Icon: AlertCircle,
  },
};

interface DocumentCardProps {
  document: MedicalDocument;
  onDelete: (doc: MedicalDocument) => void;
  isDeleting: boolean;
}

export function DocumentCard({
  document,
  onDelete,
  isDeleting,
}: DocumentCardProps) {
  const { label: typeLabel, Icon, tone: typeTone } = TYPE_CONFIG[document.document_type];
  const status = STATUS_CONFIG[document.processed_status];
  const StatusIcon = status.Icon;
  const isProcessing = document.processed_status === 'PROCESSING';

  const uploadedAt = new Date(document.uploaded_at).toLocaleDateString('pt-BR');
  const documentDate = document.document_date
    ? new Date(document.document_date + 'T00:00:00').toLocaleDateString('pt-BR')
    : null;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${typeTone}`}
        >
          <Icon className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-[var(--color-text-main)]">
              {document.title}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${typeTone}`}
            >
              {typeLabel}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
            {documentDate && <span>{documentDate}</span>}
            {document.issuing_doctor_name && (
              <span className="truncate">{document.issuing_doctor_name}</span>
            )}
            <span>enviado em {uploadedAt}</span>
          </div>

          <div className="mt-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${status.tone}`}
            >
              <StatusIcon
                className={`h-3 w-3 ${isProcessing ? 'animate-spin' : ''}`}
              />
              {status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-t border-[var(--color-border-subtle)] pt-3">
        {document.storage_url ? (
          <a
            href={document.storage_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir
          </a>
        ) : (
          <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-text-muted)] opacity-60">
            Sem arquivo
          </span>
        )}

        <button
          type="button"
          onClick={() => onDelete(document)}
          disabled={isDeleting}
          aria-label="Excluir documento"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] text-[var(--color-text-muted)] transition hover:border-red-200 hover:bg-red-50 hover:text-[var(--color-sos)] disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}