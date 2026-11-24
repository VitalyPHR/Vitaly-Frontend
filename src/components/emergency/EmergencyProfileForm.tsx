import { useState, useEffect, type FormEvent } from 'react';
import { Save, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { useProfile } from '@/hooks/useProfile';

import {
  useEmergencyProfile,
  useUpdateEmergencyProfile,
} from '@/hooks/useEmergency';
import { inputClass, labelClass, errorClass } from '@/components/ui/formStyles';
import type { BloodType } from '@/types';

interface EmergencyProfileFormProps {
  profileId: string;
}

const BLOOD_TYPES: BloodType[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
  'DESCONHECIDO',
];

interface FormState {
  blood_type: BloodType | '';
  weight_kg: string;
  is_organ_donor: boolean;
  continuous_medications: string;
  chronic_conditions_list: string;
  surgical_history: string;
  additional_notes: string;
}

const EMPTY_FORM: FormState = {
  blood_type: '',
  weight_kg: '',
  is_organ_donor: false,
  continuous_medications: '',
  chronic_conditions_list: '',
  surgical_history: '',
  additional_notes: '',
};

const WEIGHT_MAX_LENGTH = 6;
const PROFILE_TEXT_MAX_LENGTH = 500;

export function EmergencyProfileForm({ profileId }: EmergencyProfileFormProps) {
  return <EmergencyProfileFields key={profileId} profileId={profileId} />;
}

function EmergencyProfileFields({ profileId }: EmergencyProfileFormProps) {
  const { activeProfile, availableProfiles, setActiveProfile } = useProfile();
  const targetProfile = availableProfiles.find((item) => item.id === profileId);
  const { data: profile, isLoading } = useEmergencyProfile(profileId);
  const updateMutation = useUpdateEmergencyProfile(profileId);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedProfile, setLoadedProfile] = useState<typeof profile>();

  // Hidrata o form quando chegam os dados
  if (loadedProfile !== profile) {
    setLoadedProfile(profile);
    setForm(profile ? {
      blood_type: profile.blood_type ?? '',
      weight_kg: profile.weight_kg ?? '',
      is_organ_donor: profile.is_organ_donor ?? false,
      continuous_medications: profile.continuous_medications ?? '',
      chronic_conditions_list: profile.chronic_conditions_list ?? '',
      surgical_history: profile.surgical_history ?? '',
      additional_notes: profile.additional_notes ?? '',
    } : EMPTY_FORM);
  }

  // Limpa o "salvo!" depois de 2s
  useEffect(() => {
    if (!savedAt) return;
    const t = window.setTimeout(() => setSavedAt(null), 2000);
    return () => window.clearTimeout(t);
  }, [savedAt]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const weight = form.weight_kg.trim();

    if (
      weight &&
      (!/^\d{1,3}([.,]\d{1,2})?$/.test(weight) ||
        Number(weight.replace(',', '.')) <= 0)
    ) {
      setError('Informe um peso válido, com até 3 dígitos e 2 casas decimais.');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        blood_type: form.blood_type || null,
        weight_kg: weight || null,
        is_organ_donor: form.is_organ_donor,
        continuous_medications: form.continuous_medications.trim() || null,
        chronic_conditions_list: form.chronic_conditions_list.trim() || null,
        surgical_history: form.surgical_history.trim() || null,
        additional_notes: form.additional_notes.trim() || null,
      });
      setSavedAt(Date.now());
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao salvar. Tente novamente.';
      setError(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
    );
  }

  return (
    <section className="emergency-form-panel rounded-xl">
      <div className="emergency-form-header border-b px-5 py-4">
        <h2 className="text-base font-semibold tracking-tight text-text-main">
          Perfil crítico
        </h2>
        <p className="mt-0.5 text-xs text-text-muted">
          Informações essenciais exibidas no QR Code de emergência.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="blood_type" className={labelClass}>
              Tipo sanguíneo
            </label>
            <select
              id="blood_type"
              value={form.blood_type}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  blood_type: e.target.value as BloodType | '',
                }))
              }
              className={inputClass}
            >
              <option value="">Não informado</option>
              {BLOOD_TYPES.map((bt) => (
                <option key={bt} value={bt}>
                  {bt === 'DESCONHECIDO' ? 'Desconhecido' : bt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="weight_kg" className={labelClass}>
              Peso (kg)
            </label>
            <input
              id="weight_kg"
              type="text"
              inputMode="decimal"
              value={form.weight_kg}
              onChange={(e) =>
                setForm((f) => ({ ...f, weight_kg: e.target.value }))
              }
              placeholder="Ex: 72.5"
              className={inputClass}
              maxLength={WEIGHT_MAX_LENGTH}
            />
          </div>

          <div>
            <label className={labelClass}>Doador de órgãos</label>
            <button
              type="button"
              onClick={() =>
                setForm((f) => ({ ...f, is_organ_donor: !f.is_organ_donor }))
              }
              aria-pressed={form.is_organ_donor}
              className={`
                flex h-12 w-full items-center justify-center gap-2 rounded-xl
                border text-sm font-semibold transition
                ${
                  form.is_organ_donor
                    ? 'border-[var(--color-vitaly-primary)] bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-dark)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]'
                }
              `}
            >
              {form.is_organ_donor ? (
                <>
                  <Check className="h-4 w-4" /> Sim
                </>
              ) : (
                'Não'
              )}
            </button>
          </div>
        </div>

        <section aria-label="Alergias do perfil">
          <h3 className={labelClass}>Alergias</h3>
          <p className="whitespace-pre-line break-words text-text-main">
            {profile ? profile.allergies_list || 'Nenhuma alergia registrada.' : 'Resumo indisponível.'}
          </p>
          {(activeProfile?.id === profileId || targetProfile) && (
            <Link to={ROUTE_PATHS.ALLERGIES} onClick={() => {
              if (targetProfile && activeProfile?.id !== profileId) setActiveProfile(targetProfile);
            }} className="inline-flex min-h-12 items-center font-semibold text-vitaly-primary underline">
              Ver alergias do perfil
            </Link>
          )}
        </section>

        <Field
          id="chronic_conditions_list"
          label="Condições crônicas"
          value={form.chronic_conditions_list}
          onChange={(v) =>
            setForm((f) => ({ ...f, chronic_conditions_list: v }))
          }
          placeholder="Ex: Hipertensão, diabetes tipo 2…"
          rows={2}
        />

        <Field
          id="continuous_medications"
          label="Medicamentos contínuos"
          value={form.continuous_medications}
          onChange={(v) =>
            setForm((f) => ({ ...f, continuous_medications: v }))
          }
          placeholder="Ex: Losartana 50mg, Metformina 500mg…"
          rows={2}
        />

        <Field
          id="surgical_history"
          label="Histórico cirúrgico"
          value={form.surgical_history}
          onChange={(v) => setForm((f) => ({ ...f, surgical_history: v }))}
          placeholder="Ex: Apendicectomia em 2015…"
          rows={2}
        />

        <Field
          id="additional_notes"
          label="Observações adicionais"
          value={form.additional_notes}
          onChange={(v) => setForm((f) => ({ ...f, additional_notes: v }))}
          placeholder="Qualquer info relevante para emergências…"
          rows={2}
        />

        {error && <div className={errorClass}>{error}</div>}

        <div className="flex items-center justify-end gap-3 pt-2">
          {savedAt && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" />
              Salvo!
            </span>
          )}
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="
              clinical-primary inline-flex items-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-5 py-2.5
              text-sm font-bold text-white transition
              hover:bg-[var(--color-vitaly-dark)]
              disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            <Save className="h-4 w-4" />
            {updateMutation.isPending ? 'Salvando…' : 'Salvar perfil'}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 2,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={PROFILE_TEXT_MAX_LENGTH}
        className={`
          clinical-field w-full rounded-xl border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-bg)] p-3 text-sm
          text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
          transition
          focus:border-transparent focus:outline-none focus:ring-2
          focus:ring-[var(--color-vitaly-primary)]
        `}
      />
    </div>
  );
}
