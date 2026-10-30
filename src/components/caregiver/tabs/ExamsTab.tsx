import { useState, type FormEvent } from 'react';
import {
  FlaskConical,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  TrendingUp,
  TrendingDown,
  Filter,
} from 'lucide-react';

import {
  useLabResults,
  useCreateLabResult,
  useUpdateLabResult,
  useDeleteLabResult,
} from '@/hooks/useLabResults';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import type { LabResult } from '@/types';
import { SourceDocumentPicker } from '@/components/documents/SourceDocumentPicker';
import { SourceDocumentLink } from '@/components/documents/SourceDocumentLink';

interface ExamsTabProps {
  profileId: string;
}

interface FormState {
  test_name: string;
  result_value: string;
  result_unit: string;
  reference_range_low: string;
  reference_range_high: string;
  collected_at: string;
}

const EMPTY_FORM: FormState = {
  test_name: '',
  result_value: '',
  result_unit: '',
  reference_range_low: '',
  reference_range_high: '',
  collected_at: '',
};

export function ExamsTab({ profileId }: ExamsTabProps) {
  const [onlyLatest, setOnlyLatest] = useState(false);
  const { data: results, isLoading } = useLabResults(
    profileId,
    onlyLatest ? { latest: true } : {},
  );

  const createMutation = useCreateLabResult(profileId);
  const updateMutation = useUpdateLabResult(profileId);
  const deleteMutation = useDeleteLabResult(profileId);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LabResult | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [sourceDocument, setSourceDocument] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setSourceDocument(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (r: LabResult) => {
    setEditing(r);
    setForm({
      test_name: r.test_name,
      result_value: r.result_value ?? '',
      result_unit: r.result_unit ?? '',
      reference_range_low: r.reference_range_low ?? '',
      reference_range_high: r.reference_range_high ?? '',
      collected_at: r.collected_at,
    });
    setSourceDocument(r.source_document ?? null);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      profile: profileId,
      test_name: form.test_name.trim(),
      result_value: form.result_value.trim() || null,
      result_unit: form.result_unit.trim() || null,
      reference_range_low: form.reference_range_low.trim() || null,
      reference_range_high: form.reference_range_high.trim() || null,
      collected_at: form.collected_at,
      source_document: sourceDocument,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao salvar. Verifique os dados.';
      setFormError(msg);
    }
  };

  const handleDelete = (r: LabResult) => {
    if (!window.confirm(`Remover o exame "${r.test_name}"?`)) return;
    deleteMutation.mutate(r.id);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <FlaskConical className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-main)]">
                Exames
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Resultados laboratoriais deste dependente.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyLatest((v) => !v)}
              className={`
                inline-flex items-center gap-1.5 rounded-xl border px-3 py-2
                text-xs font-semibold transition
                ${
                  onlyLatest
                    ? 'border-[var(--color-vitaly-primary)] bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-dark)]'
                    : 'border-[var(--color-border-subtle)] text-[var(--color-text-muted)] hover:border-[var(--color-vitaly-border)]'
                }
              `}
            >
              <Filter className="h-3.5 w-3.5" />
              {onlyLatest ? 'Só o mais recente' : 'Ver todos'}
            </button>

            <button
              type="button"
              onClick={openAdd}
              className="
                inline-flex items-center gap-2 rounded-xl
                bg-[var(--color-vitaly-primary)] px-3 py-2
                text-xs font-bold text-white transition
                hover:bg-[var(--color-vitaly-dark)]
              "
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="p-5">
          {isLoading && (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-xl bg-[var(--color-surface-bg)]"
                />
              ))}
            </div>
          )}

          {!isLoading && results?.length === 0 && (
            <div className="py-8 text-center">
              <FlaskConical className="mx-auto mb-2 h-9 w-9 text-[var(--color-text-muted)]" />
              <p className="text-sm font-medium text-[var(--color-text-main)]">
                Nenhum exame registrado
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Adicione os resultados para acompanhar a evolução clínica.
              </p>
            </div>
          )}

          {!isLoading && results && results.length > 0 && (
            <ul className="space-y-3">
              {results.map((r) => {
                const above = Boolean(r.is_above_reference);
                const below = Boolean(r.is_below_reference);
                const outOfRange = above || below;

                return (
                  <li
                    key={r.id}
                    className={`
                      rounded-xl border bg-[var(--color-surface-bg)] p-4
                      ${
                        outOfRange
                          ? 'border-amber-200'
                          : 'border-[var(--color-border-subtle)]'
                      }
                    `}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-[var(--color-text-main)]">
                          {r.test_name}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                          <span
                            className={`
                              text-2xl font-bold tabular-nums
                              ${
                                outOfRange
                                  ? 'text-amber-700'
                                  : 'text-[var(--color-text-main)]'
                              }
                            `}
                          >
                            {r.result_value ?? '—'}
                          </span>
                          {r.result_unit && (
                            <span className="text-xs text-[var(--color-text-muted)]">
                              {r.result_unit}
                            </span>
                          )}

                          {above && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              <TrendingUp className="h-3 w-3" />
                              Acima
                            </span>
                          )}
                          {below && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              <TrendingDown className="h-3 w-3" />
                              Abaixo
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(r.collected_at).toLocaleDateString('pt-BR')}
                          </span>
                          {(r.reference_range_low || r.reference_range_high) && (
                            <span className="tabular-nums">
                              Ref.: {r.reference_range_low ?? '?'} –{' '}
                              {r.reference_range_high ?? '?'}
                              {r.result_unit ? ` ${r.result_unit}` : ''}
                            </span>
                          )}
                          {r.source_document_title && (
                            <span className="truncate">
                              · {r.source_document_title}
                            </span>
                          )}
                        </div>

                        {r.source_document && (
                          <div className="mt-2">
                            <SourceDocumentLink
                              documentId={r.source_document}
                              variant="compact"
                            />
                          </div>
                        )}

                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          aria-label="Editar"
                          className="
                            flex h-8 w-8 items-center justify-center rounded-lg
                            border border-[var(--color-border-subtle)]
                            text-[var(--color-text-muted)] transition
                            hover:border-[var(--color-vitaly-border)]
                            hover:text-[var(--color-vitaly-primary)]
                          "
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r)}
                          disabled={deleteMutation.isPending}
                          aria-label="Excluir"
                          className="
                            flex h-8 w-8 items-center justify-center rounded-lg
                            border border-[var(--color-border-subtle)]
                            text-[var(--color-text-muted)] transition
                            hover:border-red-200 hover:bg-red-50
                            hover:text-[var(--color-sos)]
                            disabled:opacity-50
                          "
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar exame' : 'Adicionar exame'}
        description="Registre os resultados laboratoriais."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="test_name" className={labelClass}>
              Nome do exame *
            </label>
            <input
              id="test_name"
              type="text"
              value={form.test_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, test_name: e.target.value }))
              }
              placeholder="Ex: Glicemia, Hemograma, Colesterol"
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="result_value" className={labelClass}>
                Resultado
              </label>
              <input
                id="result_value"
                type="text"
                inputMode="decimal"
                value={form.result_value}
                onChange={(e) =>
                  setForm((f) => ({ ...f, result_value: e.target.value }))
                }
                placeholder="Ex: 98"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="result_unit" className={labelClass}>
                Unidade
              </label>
              <input
                id="result_unit"
                type="text"
                value={form.result_unit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, result_unit: e.target.value }))
                }
                placeholder="mg/dL, g/L…"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reference_range_low" className={labelClass}>
                Ref. mínima
              </label>
              <input
                id="reference_range_low"
                type="text"
                inputMode="decimal"
                value={form.reference_range_low}
                onChange={(e) =>
                  setForm((f) => ({ ...f, reference_range_low: e.target.value }))
                }
                placeholder="70"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reference_range_high" className={labelClass}>
                Ref. máxima
              </label>
              <input
                id="reference_range_high"
                type="text"
                inputMode="decimal"
                value={form.reference_range_high}
                onChange={(e) =>
                  setForm((f) => ({ ...f, reference_range_high: e.target.value }))
                }
                placeholder="99"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="collected_at" className={labelClass}>
              Data da coleta *
            </label>
            <input
              id="collected_at"
              type="date"
              value={form.collected_at}
              onChange={(e) =>
                setForm((f) => ({ ...f, collected_at: e.target.value }))
              }
              className={inputClass}
              required
            />
          </div>

          <SourceDocumentPicker
            profileId={profileId}
            value={sourceDocument}
            onChange={setSourceDocument}
            defaultDocumentType="EXAME_LABORATORIAL"
            label="Exame de origem"
            hint="Vincule o PDF/imagem do exame (opcional)."
          />

          {formError && <div className={errorClass}>{formError}</div>}

          <div className={buttonRowClass}>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={primaryButtonClass}
            >
              {isSaving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Adicionar'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}