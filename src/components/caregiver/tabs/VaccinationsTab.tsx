import { useState, type FormEvent } from 'react';
import {
  Calendar,
  MapPin,
  Pencil,
  Plus,
  Syringe,
  Trash2,
  Hash,
} from 'lucide-react';

import {
  useVaccinations,
  useCreateVaccination,
  useUpdateVaccination,
  useDeleteVaccination,
} from '@/hooks/useVaccinations';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import type { VaccinationRecord } from '@/types';
import { SourceDocumentPicker } from '@/components/documents/SourceDocumentPicker';
import { SourceDocumentLink } from '@/components/documents/SourceDocumentLink';

interface VaccinationsTabProps {
  profileId: string;
}

interface FormState {
  vaccine_name: string;
  dose_label: string;
  batch_number: string;
  administered_at: string;
  next_dose_due_at: string;
  administered_at_location: string;
}

const EMPTY_FORM: FormState = {
  vaccine_name: '',
  dose_label: '',
  batch_number: '',
  administered_at: '',
  next_dose_due_at: '',
  administered_at_location: '',
};

export function VaccinationsTab({ profileId }: VaccinationsTabProps) {
  const { data: vaccinations, isLoading } = useVaccinations(profileId);
  const createMutation = useCreateVaccination(profileId);
  const updateMutation = useUpdateVaccination(profileId);
  const deleteMutation = useDeleteVaccination(profileId);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VaccinationRecord | null>(null);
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

  const openEdit = (v: VaccinationRecord) => {
    setEditing(v);
    setForm({
      vaccine_name: v.vaccine_name,
      dose_label: v.dose_label ?? '',
      batch_number: v.batch_number ?? '',
      administered_at: v.administered_at,
      next_dose_due_at: v.next_dose_due_at ?? '',
      administered_at_location: v.administered_at_location ?? '',
    });
    setSourceDocument(v.source_document ?? null);  
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      profile: profileId,
      vaccine_name: form.vaccine_name.trim(),
      dose_label: form.dose_label.trim() || null,
      batch_number: form.batch_number.trim() || null,
      administered_at: form.administered_at,
      next_dose_due_at: form.next_dose_due_at || null,
      administered_at_location: form.administered_at_location.trim() || null,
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

  const handleDelete = (v: VaccinationRecord) => {
    if (!window.confirm(`Remover a vacina "${v.vaccine_name}"?`)) return;
    deleteMutation.mutate(v.id);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <Syringe className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-main)]">
                Vacinas
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Registro de imunizações deste dependente.
              </p>
            </div>
          </div>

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

          {!isLoading && vaccinations?.length === 0 && (
            <div className="py-8 text-center">
              <Syringe className="mx-auto mb-2 h-9 w-9 text-[var(--color-text-muted)]" />
              <p className="text-sm font-medium text-[var(--color-text-main)]">
                Nenhuma vacina registrada
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Adicione as vacinas para acompanhar o calendário de imunização.
              </p>
            </div>
          )}

          {!isLoading && vaccinations && vaccinations.length > 0 && (
            <ul className="space-y-3">
              {vaccinations.map((v) => {
                const daysUntil =
                  typeof v.days_until_next_dose === 'number'
                    ? v.days_until_next_dose
                    : null;

                return (
                  <li
                    key={v.id}
                    className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[var(--color-text-main)]">
                            {v.vaccine_name}
                          </h3>
                          {v.dose_label && (
                            <span className="rounded-full bg-[var(--color-vitaly-light)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-vitaly-dark)]">
                              {v.dose_label}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(v.administered_at).toLocaleDateString(
                              'pt-BR',
                            )}
                          </span>

                          {v.administered_at_location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {v.administered_at_location}
                            </span>
                          )}

                          {v.batch_number && (
                            <span className="inline-flex items-center gap-1">
                              <Hash className="h-3 w-3" />
                              {v.batch_number}
                            </span>
                          )}
                        </div>

                        {v.source_document && (
                          <div className="mt-2">
                            <SourceDocumentLink
                              documentId={v.source_document}
                              variant="compact"
                            />
                          </div>
                        )}

                        {v.next_dose_due_at && (
                          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                            Próxima dose em{' '}
                            {new Date(v.next_dose_due_at).toLocaleDateString(
                              'pt-BR',
                            )}
                            {daysUntil !== null && (
                              <>
                                {' '}
                                {daysUntil > 0
                                  ? `· faltam ${daysUntil} dias`
                                  : daysUntil === 0
                                  ? '· hoje'
                                  : `· ${Math.abs(daysUntil)} dias em atraso`}
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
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
                          onClick={() => handleDelete(v)}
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
        title={editing ? 'Editar vacina' : 'Adicionar vacina'}
        description="Registre as informações de imunização."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="vaccine_name" className={labelClass}>
              Nome da vacina *
            </label>
            <input
              id="vaccine_name"
              type="text"
              value={form.vaccine_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, vaccine_name: e.target.value }))
              }
              placeholder="Ex: COVID-19, Gripe, Tríplice Viral"
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dose_label" className={labelClass}>
                Dose
              </label>
              <input
                id="dose_label"
                type="text"
                value={form.dose_label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dose_label: e.target.value }))
                }
                placeholder="1ª dose, Reforço"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="batch_number" className={labelClass}>
                Lote
              </label>
              <input
                id="batch_number"
                type="text"
                value={form.batch_number}
                onChange={(e) =>
                  setForm((f) => ({ ...f, batch_number: e.target.value }))
                }
                placeholder="Opcional"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="administered_at" className={labelClass}>
              Data de aplicação *
            </label>
            <input
              id="administered_at"
              type="date"
              value={form.administered_at}
              onChange={(e) =>
                setForm((f) => ({ ...f, administered_at: e.target.value }))
              }
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="next_dose_due_at" className={labelClass}>
              Próxima dose
            </label>
            <input
              id="next_dose_due_at"
              type="date"
              value={form.next_dose_due_at}
              onChange={(e) =>
                setForm((f) => ({ ...f, next_dose_due_at: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="administered_at_location" className={labelClass}>
              Local de aplicação
            </label>
            <input
              id="administered_at_location"
              type="text"
              value={form.administered_at_location}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  administered_at_location: e.target.value,
                }))
              }
              placeholder="Ex: UBS Centro, Clínica X"
              className={inputClass}
            />
          </div>

          <SourceDocumentPicker
            profileId={profileId}
            value={sourceDocument}
            onChange={setSourceDocument}
            defaultDocumentType="CARTEIRA_VACINACAO"
            label="Carteira de vacinação de origem"
            hint="Vincule a carteira que comprova esta dose (opcional)."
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