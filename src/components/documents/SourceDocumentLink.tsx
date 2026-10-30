import {
  FileText,
  FlaskConical,
  Syringe,
  File,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

import { useDocument } from '@/hooks/useDocuments';
import type { DocumentType } from '@/types';

const TYPE_CONFIG: Record<
  DocumentType,
  { label: string; Icon: typeof FileText }
> = {
  RECEITA_MEDICA: { label: 'Receita', Icon: FileText },
  EXAME_LABORATORIAL: { label: 'Exame', Icon: FlaskConical },
  CARTEIRA_VACINACAO: { label: 'Vacinação', Icon: Syringe },
  OUTRO: { label: 'Documento', Icon: File },
};

interface SourceDocumentLinkProps {
  /** UUID do documento. Se null/undefined, o componente não renderiza nada. */
  documentId: string | null | undefined;
  /**
   * `compact` → pílula pequena com ícone + tipo + data + seta (ideal pra listas)
   * `card`    → card completo com título, tipo, data, médico e botão "Abrir" (ideal pra detalhe)
   */
  variant?: 'compact' | 'card';
}

export function SourceDocumentLink({
  documentId,
  variant = 'compact',
}: SourceDocumentLinkProps) {
  const { data: doc, isLoading, isError } = useDocument(documentId);

  // Sem ID → não renderiza nada (aplicação não exibe nada)
  if (!documentId) return null;

  // Carregando
  if (isLoading) {
    return variant === 'card' ? (
      <div className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-bg)]" />
    ) : (
      <span className="inline-flex h-7 w-32 animate-pulse rounded-full bg-[var(--color-surface-bg)]" />
    );
  }

  // Não encontrado / erro / deletado
  if (isError || !doc) {
    if (variant === 'compact') return null;   // em lista, silencia
    return (
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        Documento vinculado não encontrado (pode ter sido removido).
      </div>
    );
  }

  const { label, Icon } = TYPE_CONFIG[doc.document_type];
  const docDate = doc.document_date
    ? new Date(doc.document_date + 'T00:00:00').toLocaleDateString('pt-BR')
    : null;

  const canOpen = !!doc.storage_url;

  // ── Variante COMPACTA (listas) ────────────────────────
  if (variant === 'compact') {
    const content = (
      <>
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          {label}
          {docDate ? ` · ${docDate}` : ''}
        </span>
        {canOpen && <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />}
      </>
    );

    const baseClass = `
      inline-flex max-w-full items-center gap-1.5 rounded-full
      border border-[var(--color-border-subtle)]
      bg-[var(--color-surface-bg)] px-2.5 py-1
      text-[11px] font-medium text-[var(--color-text-muted)]
      transition
    `;

    if (!canOpen) {
      return <span className={baseClass}>{content}</span>;
    }

    return (
      <a
        href={doc.storage_url!}
        target="_blank"
        rel="noreferrer"
        className={`${baseClass} hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40 hover:text-[var(--color-vitaly-dark)]`}
        title={`Abrir: ${doc.title}`}
      >
        {content}
      </a>
    );
  }

  // ── Variante CARD (detalhes) ──────────────────────────
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
            {doc.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
            {label}
            {docDate ? ` · ${docDate}` : ''}
            {doc.issuing_doctor_name ? ` · ${doc.issuing_doctor_name}` : ''}
          </p>
        </div>
      </div>

      {canOpen ? (
        <a
          href={doc.storage_url!}
          target="_blank"
          rel="noreferrer"
          className="
            inline-flex shrink-0 items-center gap-1.5 rounded-xl
            border border-[var(--color-border-subtle)]
            bg-[var(--color-surface-bg)] px-3 py-2
            text-xs font-semibold text-[var(--color-text-main)]
            transition hover:border-[var(--color-vitaly-border)]
            hover:bg-[var(--color-vitaly-light)]/40
          "
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Abrir
        </a>
      ) : (
        <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
          Sem arquivo
        </span>
      )}
    </div>
  );
}