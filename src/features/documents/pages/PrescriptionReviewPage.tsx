import type { FormEvent } from 'react';
import { generatePath, Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { inputClass } from '@/components/ui/formStyles';
import { useDocument } from '@/hooks/useDocuments';
import { ROUTE_PATHS } from '@/routes/routePaths';
import {
  extractPrescription,
  getPrescriptionOcr,
  reviewPrescription,
} from '@/services/aiServices';
import { qk } from '@/lib/queryKeys';

const button =
  'min-h-11 rounded-xl border border-border-subtle px-4 text-sm font-semibold disabled:opacity-50';

export function PrescriptionReviewPage() {
  const { id } = useParams();
  if (!id) return <p role="alert">Documento não encontrado.</p>;
  return <PrescriptionReview key={id} id={id} />;
}

function PrescriptionReview({ id }: { id: string }) {
  const detail = useDocument(id);
  const document = !detail.isError ? detail.data : undefined;
  const canExtract =
    document?.document_type === 'RECEITA_MEDICA' &&
    Boolean(document.storage_url);
  const client = useQueryClient();
  const key = ['documents', 'ocr', id];
  const ocr = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getPrescriptionOcr(id, signal),
    enabled: canExtract,
    gcTime: 0,
    retry: false,
  });
  const result = ocr.data;
  const extraction = useMutation({
    mutationFn: extractPrescription,
    onSuccess: (data, documentId) => {
      client.setQueryData(['documents', 'ocr', documentId], data);
      if (document?.profile)
        void client.invalidateQueries({
          queryKey: qk.documents(document.profile),
        });
    },
  });
  const review = useMutation({
    mutationFn: (payload: Parameters<typeof reviewPrescription>[1]) =>
      reviewPrescription(id, payload),
    onSuccess: (data) => client.setQueryData(key, data),
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409)
        void ocr.refetch();
    },
  });
  const working = extraction.isPending || review.isPending;
  const canReview = result?.status === 'PENDENTE_REVISAO_HUMANA';

  function approve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!result || !canReview || working) return;
    const values = new FormData(event.currentTarget);
    review.mutate({
      result_id: result.id,
      action: 'approve',
      medication: String(values.get('medication') ?? ''),
      dosage: String(values.get('dosage') ?? ''),
      document_date: String(values.get('document_date') ?? '') || null,
    });
  }

  return (
    <section className="max-w-2xl space-y-4 text-text-main">
      <Link
        className="inline-flex min-h-11 items-center underline underline-offset-4"
        to={generatePath(ROUTE_PATHS.DOCUMENT_DETAIL, { id })}
      >
        Voltar para o documento
      </Link>
      <h1 className="text-2xl font-bold">Digitalizar receita</h1>
      {detail.isPending && <p role="status">Carregando documento…</p>}
      {detail.isError && (
        <p role="alert">Não foi possível abrir este documento.</p>
      )}
      {document && !canExtract && (
        <p role="status">Selecione uma receita com arquivo anexado.</p>
      )}
      {canExtract && (
        <>
          <p>
            Confira o texto e os dados sugeridos com o arquivo original antes de
            aprovar.
          </p>
          <a
            href={document!.storage_url!}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            Abrir receita original
          </a>
          {ocr.isPending && <p role="status">Carregando extração…</p>}
          {ocr.isError && (
            <p role="alert">Não foi possível consultar a extração.</p>
          )}
          {ocr.isSuccess && (!result || result.status === 'REJEITADO') && (
            <div className="space-y-2">
              {result && <p role="status">Extração rejeitada.</p>}
              <button
                type="button"
                className={button}
                disabled={working}
                onClick={() => extraction.mutate(document!.id)}
              >
                {extraction.isPending
                  ? 'Extraindo texto…'
                  : 'Extrair texto da receita'}
              </button>
            </div>
          )}
          {extraction.isError && (
            <p role="alert">
              Não foi possível extrair o texto. Confira o formato e tente
              novamente.
            </p>
          )}
          {review.isError && (
            <p role="alert">
              Não foi possível salvar a revisão. Confira os campos e tente
              novamente.
            </p>
          )}
          {result?.status === 'APROVADO' && <p role="status">Revisão salva.</p>}
          {result && result.status !== 'REJEITADO' && (
            <>
              <details
                className="rounded-xl border border-border-subtle p-4"
                open={canReview}
              >
                <summary>Texto identificado</summary>
                <p className="mt-2 whitespace-pre-wrap wrap-anywhere">
                  {result.raw_text || 'Nenhum texto identificado.'}
                </p>
              </details>
              <form
                key={`${result.id}:${result.status}`}
                onSubmit={approve}
                className="space-y-3"
              >
                <fieldset
                  disabled={working || !canReview}
                  className="space-y-3"
                >
                  <label className="block">
                    Medicamento
                    <input
                      className={inputClass}
                      name="medication"
                      maxLength={255}
                      defaultValue={result.fields?.medication ?? ''}
                    />
                  </label>
                  <label className="block">
                    Posologia
                    <textarea
                      className={inputClass}
                      name="dosage"
                      maxLength={500}
                      defaultValue={result.fields?.dosage ?? ''}
                    />
                  </label>
                  <label className="block">
                    Data da receita
                    <input
                      className={inputClass}
                      name="document_date"
                      type="date"
                      defaultValue={result.fields?.document_date ?? ''}
                    />
                  </label>
                </fieldset>
                {canReview && (
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className={button} disabled={working}>
                      Aprovar revisão
                    </button>
                    <button
                      type="button"
                      className={button}
                      disabled={working}
                      onClick={() =>
                        review.mutate({
                          result_id: result.id,
                          action: 'reject',
                        })
                      }
                    >
                      Rejeitar extração
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </>
      )}
    </section>
  );
}
