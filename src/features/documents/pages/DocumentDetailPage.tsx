import { generatePath, Link, useParams } from 'react-router-dom';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { useDocument } from '@/hooks/useDocuments';
import { ROUTE_PATHS } from '@/routes/routePaths';

export function DocumentDetailPage() {
  const { id } = useParams();
  const { data: document, isPending, isError } = useDocument(id);

  return (
    <section className="max-w-2xl space-y-4 text-text-main">
      <Link
        to={ROUTE_PATHS.DOCUMENTS}
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Voltar para documentos
      </Link>
      <h1 className="text-2xl font-bold">Detalhes do documento</h1>
      {isPending && <p role="status">Carregando documento…</p>}
      {isError && <p role="alert">Não foi possível abrir este documento.</p>}
      {document && !isError && <DocumentCard document={document} />}
      {document?.document_type === 'RECEITA_MEDICA' &&
        document.storage_url &&
        !isError && (
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-vitaly-primary px-4 text-sm font-semibold text-white"
            to={generatePath(ROUTE_PATHS.OCR_REVIEW, { id: document.id })}
          >
            Digitalizar receita
          </Link>
        )}
    </section>
  );
}
