import { useState, type FormEvent } from 'react';
import { Phone, Plus, Pencil, Trash2, Users } from 'lucide-react';

import {
  useEmergencyContacts,
  useCreateEmergencyContact,
  useUpdateEmergencyContact,
  useDeleteEmergencyContact,
} from '@/hooks/useEmergency';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import type { EmergencyContact } from '@/types';

interface EmergencyContactsSectionProps {
  profileId: string;
}

interface FormState {
  contact_name: string;
  phone_number: string;
  phone_secondary: string;
  relationship: string;
  priority_order: string;
}

const EMPTY_FORM: FormState = {
  contact_name: '',
  phone_number: '',
  phone_secondary: '',
  relationship: '',
  priority_order: '1',
};

const CONTACT_NAME_MAX_LENGTH = 100;
const PHONE_LENGTH = 11;
const RELATIONSHIP_MAX_LENGTH = 50;

export function EmergencyContactsSection({
  profileId,
}: EmergencyContactsSectionProps) {
  const { data: contacts, isLoading } = useEmergencyContacts(profileId);
  const createMutation = useCreateEmergencyContact(profileId);
  const updateMutation = useUpdateEmergencyContact(profileId);
  const deleteMutation = useDeleteEmergencyContact(profileId);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmergencyContact | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (c: EmergencyContact) => {
    setEditing(c);
    setForm({
      contact_name: c.contact_name,
      phone_number: c.phone_number.replace(/\D/g, '').slice(0, PHONE_LENGTH),
      phone_secondary:
        c.phone_secondary?.replace(/\D/g, '').slice(0, PHONE_LENGTH) ?? '',
      relationship: c.relationship ?? '',
      priority_order: String(c.priority_order ?? 1),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const contactName = form.contact_name.trim();
    const phoneNumber = form.phone_number.trim();
    const phoneSecondary = form.phone_secondary.trim();
    const relationship = form.relationship.trim();

    if (contactName.length < 2) {
      setFormError('Informe um nome válido com pelo menos 2 caracteres.');
      return;
    }

    if (phoneNumber.length !== PHONE_LENGTH) {
      setFormError(
        `O telefone deve conter exatamente ${PHONE_LENGTH} dígitos.`
      );
      return;
    }

    if (phoneSecondary && phoneSecondary.length !== PHONE_LENGTH) {
      setFormError(
        `O telefone alternativo deve conter exatamente ${PHONE_LENGTH} dígitos.`
      );
      return;
    }

    const payload = {
      contact_name: contactName,
      phone_number: phoneNumber,
      phone_secondary: phoneSecondary || null,
      relationship: relationship || null,
      priority_order: Number(form.priority_order) || 1,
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

  const handleDelete = (c: EmergencyContact) => {
    if (!window.confirm(`Remover o contato "${c.contact_name}"?`)) return;
    deleteMutation.mutate(c.id);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <section className="emergency-contacts clinical-panel rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-main)]">
                Contatos de emergência
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Serão notificados em um evento SOS.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="
              inline-flex min-h-11 items-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-4 py-2.5
              text-xs font-bold text-white transition
              hover:bg-[var(--color-vitaly-dark)]
            "
          >
            <Plus className="h-4 w-4" />
            Adicionar
          </button>
        </div>

        <div className="p-5">
          {isLoading && (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-bg)]"
                />
              ))}
            </div>
          )}

          {!isLoading && (!contacts || contacts.length === 0) && (
            <div className="py-8 text-center">
              <Phone className="mx-auto mb-2 h-9 w-9 text-[var(--color-text-muted)]" />
              <p className="text-sm font-medium text-[var(--color-text-main)]">
                Nenhum contato cadastrado
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Adicione pessoas para serem avisadas em emergências.
              </p>
            </div>
          )}

          {!isLoading && contacts && contacts.length > 0 && (
            <ul className="space-y-3">
              {contacts.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                          {c.contact_name}
                        </p>
                        {c.priority_order === 1 && (
                          <span className="rounded-full bg-[var(--color-vitaly-primary)] px-2 py-0.5 text-[10px] font-bold text-white">
                            Principal
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {c.phone_number}
                        {c.phone_secondary ? ` · ${c.phone_secondary}` : ''}
                        {c.relationship ? ` · ${c.relationship}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      aria-label={`Editar contato ${c.contact_name}`}
                      className="
                        flex h-11 w-11 items-center justify-center rounded-xl
                        border border-[var(--color-border-subtle)]
                        text-[var(--color-text-muted)] transition
                        hover:border-[var(--color-vitaly-border)]
                        hover:text-[var(--color-vitaly-primary)]
                      "
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      disabled={deleteMutation.isPending}
                      aria-label={`Excluir contato ${c.contact_name}`}
                      className="
                        flex h-11 w-11 items-center justify-center rounded-xl
                        border border-[var(--color-border-subtle)]
                        text-[var(--color-text-muted)] transition
                        hover:border-[var(--color-critical)] hover:bg-[var(--color-critical-bg)]
                        hover:text-[var(--color-critical)]
                        disabled:opacity-50
                      "
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar contato' : 'Adicionar contato'}
        description="Pessoa que será avisada em uma emergência."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="contact_name" className={labelClass}>
              Nome *
            </label>
            <input
              id="contact_name"
              type="text"
              value={form.contact_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact_name: e.target.value }))
              }
              placeholder="Ex: Maria Silva"
              className={inputClass}
              maxLength={CONTACT_NAME_MAX_LENGTH}
              minLength={2}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="phone_number" className={labelClass}>
                Telefone *
              </label>
              <input
                id="phone_number"
                type="tel"
                value={form.phone_number}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    phone_number: e.target.value
                      .replace(/\D/g, '')
                      .slice(0, PHONE_LENGTH),
                  }))
                }
                placeholder="11999999999"
                className={inputClass}
                inputMode="numeric"
                maxLength={PHONE_LENGTH}
                minLength={PHONE_LENGTH}
                pattern="[0-9]{11}"
                required
              />
            </div>
            <div>
              <label htmlFor="phone_secondary" className={labelClass}>
                Telefone alternativo
              </label>
              <input
                id="phone_secondary"
                type="tel"
                value={form.phone_secondary}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    phone_secondary: e.target.value
                      .replace(/\D/g, '')
                      .slice(0, PHONE_LENGTH),
                  }))
                }
                placeholder="11999999999"
                className={inputClass}
                inputMode="numeric"
                maxLength={PHONE_LENGTH}
                minLength={PHONE_LENGTH}
                pattern="[0-9]{11}"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="relationship" className={labelClass}>
                Parentesco
              </label>
              <input
                id="relationship"
                type="text"
                value={form.relationship}
                onChange={(e) =>
                  setForm((f) => ({ ...f, relationship: e.target.value }))
                }
                placeholder="Ex: Mãe, cônjuge"
                className={inputClass}
                maxLength={RELATIONSHIP_MAX_LENGTH}
              />
            </div>
            <div>
              <label htmlFor="priority_order" className={labelClass}>
                Prioridade
              </label>
              <input
                id="priority_order"
                type="number"
                min={1}
                max={99}
                value={form.priority_order}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    priority_order: e.target.value.slice(0, 2),
                  }))
                }
                className={inputClass}
                inputMode="numeric"
                maxLength={2}
              />
            </div>
          </div>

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
              {isSaving
                ? 'Salvando…'
                : editing
                  ? 'Salvar alterações'
                  : 'Adicionar'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
