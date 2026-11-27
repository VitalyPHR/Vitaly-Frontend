import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';

import { useProfile } from '@/hooks/useProfile';
import { useCreateTreatment } from '@/hooks/useTreatments';
import { ROUTE_PATHS } from '@/routes/routePaths';
import {
  MedicationPicker,
  type MedicationValue,
} from '@/components/treatments/MedicationPicker';
import { TimeListInput } from '@/components/treatments/TimeListInput';
import {
  inputClass,
  labelClass,
  errorClass,
} from '@/components/ui/formStyles';
import type { SchedulingMode } from '@/types';
import { SourceDocumentPicker } from '@/components/documents/SourceDocumentPicker';
import { useMedicationInteractionsWithProfile } from '@/hooks/useMedicationInteractions';
import { MedicationInteractionAlert } from '@/components/treatments/MedicationInteractionAlert';

type AdministrationRoute =
  | ''
  | 'oral'
  | 'sublingual'
  | 'intravenosa'
  | 'intramuscular'
  | 'subcutanea'
  | 'topica'
  | 'inalatoria'
  | 'nasal'
  | 'retal'
  | 'oftalmica'
  | 'outra';

const ROUTE_LABEL: Record<Exclude<AdministrationRoute, ''>, string> = {
  oral: 'Oral',
  sublingual: 'Sublingual',
  intravenosa: 'Intravenosa (IV)',
  intramuscular: 'Intramuscular (IM)',
  subcutanea: 'Subcutânea (SC)',
  topica: 'Tópica',
  inalatoria: 'Inalatória',
  nasal: 'Nasal',
  retal: 'Retal',
  oftalmica: 'Oftálmica',
  outra: 'Outra',
};

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lowerPrepositions = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && lowerPrepositions.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

function normalizeDateTime(localValue: string): string {
  if (!localValue) return '';
  return new Date(localValue).toISOString();
}

export function TreatmentNewPage() {
  const navigate = useNavigate();
  const { activeProfile } = useProfile();
  const createMutation = useCreateTreatment(activeProfile?.id ?? '');

  const [formError, setFormError] = useState<string | null>(null);

  // ── Estado do form ────────────────────────────────────────
  const [sourceDocument, setSourceDocument] = useState<string | null>(null);
  const [medication, setMedication] = useState<MedicationValue>({
    medication_id: null,
    custom_name: null,
    active_principle: null,
  });
  const {
    interactions: newMedicationInteractions,
    allInteractions,
    isLoading: checkingInteractions,
  } = useMedicationInteractionsWithProfile(
    medication.active_principle,
    activeProfile?.id,
    medication.medication_id,
  );
  const [dosageInstruction, setDosageInstruction] = useState('');
  const [prescribingDoctor, setPrescribingDoctor] = useState('');
  const [administrationRoute, setAdministrationRoute] =
    useState<AdministrationRoute>('');
  const [isPrn, setIsPrn] = useState(false);
  const [schedulingMode, setSchedulingMode] =
    useState<SchedulingMode>('HORARIO_FIXO');
  const [specificTimes, setSpecificTimes] = useState<string[]>(['08:00']);
  const [intervalMinutes, setIntervalMinutes] = useState('');
  const [toleranceWindow, setToleranceWindow] = useState('');
  const [startDatetime, setStartDatetime] = useState('');
  const [endDatetime, setEndDatetime] = useState('');

  // Estoque (opcional)
  const [showInventory, setShowInventory] = useState(false);
  const [inventoryTotal, setInventoryTotal] = useState('');
  const [unitsPerDose, setUnitsPerDose] = useState('1');
  const [inventoryAlert, setInventoryAlert] = useState('');

  if (!activeProfile) {
    return (
      <div className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-10 text-center">
        <p className="text-base font-semibold tracking-tight text-text-main">
          Selecione um perfil
        </p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-text-muted">
          Escolha um perfil no topo da tela antes de cadastrar um tratamento.
        </p>
      </div>
    );
  }

  // ── Validação + submit ────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!medication.medication_id && !medication.custom_name?.trim()) {
      return setFormError('Escolha um medicamento do catálogo ou digite um nome.');
    }
    if (!dosageInstruction.trim()) {
      return setFormError('Informe a posologia (ex: “1 comprimido ao dia”).');
    }
    if (!startDatetime) {
      return setFormError('Informe a data e hora de início.');
    }

    if (!isPrn) {
      if (schedulingMode === 'HORARIO_FIXO') {
        const cleaned = specificTimes.map((t) => t.trim()).filter(Boolean);
        if (cleaned.length === 0) {
          return setFormError('Adicione pelo menos um horário.');
        }
      } else if (schedulingMode === 'A_PARTIR_ULTIMA_DOSE') {
        const interval = Number(intervalMinutes);
        if (!interval || interval <= 0) {
          return setFormError('Informe o intervalo em minutos.');
        }
      }
    }

    const payload = {
      profile: activeProfile.id,
      medication: medication.medication_id,
      custom_medication_name: medication.medication_id
        ? null
        : medication.custom_name?.trim() || null,
      dosage_instruction: dosageInstruction.trim(),
      source_document: sourceDocument,
      prescribing_doctor_name: prescribingDoctor.trim() || null,
      administration_route: administrationRoute || null,
      is_prn: isPrn,
      scheduling_mode: schedulingMode,
      specific_times:
        !isPrn && schedulingMode === 'HORARIO_FIXO'
          ? specificTimes.filter(Boolean)
          : null,
      interval_minutes:
        !isPrn && schedulingMode === 'A_PARTIR_ULTIMA_DOSE'
          ? Number(intervalMinutes)
          : null,
      tolerance_window_minutes: toleranceWindow
        ? Number(toleranceWindow)
        : undefined,
      start_datetime: normalizeDateTime(startDatetime),
      end_datetime: endDatetime ? normalizeDateTime(endDatetime) : null,
      inventory_total_units:
        showInventory && inventoryTotal ? Number(inventoryTotal) : null,
      inventory_remaining_units:
        showInventory && inventoryTotal ? Number(inventoryTotal) : null,
      units_per_dose: showInventory && unitsPerDose ? unitsPerDose : '1',
      inventory_alert_threshold:
        showInventory && inventoryAlert ? Number(inventoryAlert) : null,
      status: 'ATIVO' as const,
    };

    try {
      await createMutation.mutateAsync(payload);
      navigate(ROUTE_PATHS.TREATMENTS);
    } catch (err: unknown) {
      const data = (err as { response?: { data?: Record<string, unknown> } })
        ?.response?.data;

      if (data && typeof data === 'object') {
        const firstKey = Object.keys(data)[0];
        const firstValue = data[firstKey];
        const msg = Array.isArray(firstValue)
          ? String(firstValue[0])
          : String(firstValue);
        setFormError(msg || 'Erro ao salvar. Tente novamente.');
      } else {
        setFormError('Erro ao salvar. Tente novamente.');
      }
    }
  };

  const isSaving = createMutation.isPending;
  const displayName = formatDisplayName(activeProfile.full_name);

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-6 text-text-main">
      {/* CABEÇALHO EM LARGURA TOTAL COM AÇÕES NO TOPO */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar para tratamentos
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Novo tratamento
          </h1>
          <p className="mt-0.5 text-xs text-text-muted sm:text-sm">
            Para{' '}
            <strong className="font-semibold capitalize text-text-main">
              {displayName}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-xs font-semibold text-text-main transition hover:bg-vitaly-light/40 sm:text-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-vitaly-dark disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSaving ? 'Salvando…' : 'Cadastrar tratamento'}
          </button>
        </div>
      </header>

      {formError && <div className={errorClass}>{formError}</div>}

      {/* GRID DE 2 COLUNAS NO DESKTOP PARA ELIMINAR ROLAGEM EXCESSIVA */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* COLUNA ESQUERDA (6 COLUNAS): MEDICAMENTO + PRESCRIÇÃO */}
        <div className="space-y-5 lg:col-span-6">
          <Section title="Medicamento" subtitle="Do catálogo ANVISA ou livre">
            <MedicationPicker value={medication} onChange={setMedication} />

            {medication.active_principle && (
              <MedicationInteractionAlert
                interactions={newMedicationInteractions}
                fallbackInteractions={allInteractions}
                targetPrinciple={medication.active_principle}
                medicationName={medication.custom_name ?? undefined}
                isLoading={checkingInteractions}
                showEmpty
                variant="banner"
              />
            )}

            {medication.custom_name && !medication.medication_id && (
              <p className="text-xs text-text-muted">
                Medicamentos digitados manualmente não passam pela verificação
                automática de interação.
              </p>
            )}
          </Section>

          <Section
            title="Prescrição"
            subtitle="Instruções de uso, médico responsável e receita"
          >
            <div>
              <label htmlFor="dosage_instruction" className={labelClass}>
                Posologia *
              </label>
              <input
                id="dosage_instruction"
                type="text"
                value={dosageInstruction}
                onChange={(e) => setDosageInstruction(e.target.value)}
                placeholder="Ex: 1 comprimido ao dia em jejum"
                className={inputClass}
                required
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="prescribing_doctor" className={labelClass}>
                  Médico prescritor
                </label>
                <input
                  id="prescribing_doctor"
                  type="text"
                  value={prescribingDoctor}
                  onChange={(e) => setPrescribingDoctor(e.target.value)}
                  placeholder="Dr(a). Nome · CRM"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="administration_route" className={labelClass}>
                  Via de administração
                </label>
                <select
                  id="administration_route"
                  value={administrationRoute}
                  onChange={(e) =>
                    setAdministrationRoute(
                      e.target.value as AdministrationRoute
                    )
                  }
                  className={inputClass}
                >
                  <option value="">Não informada</option>
                  {(
                    Object.keys(ROUTE_LABEL) as Array<keyof typeof ROUTE_LABEL>
                  ).map((key) => (
                    <option key={key} value={key}>
                      {ROUTE_LABEL[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <SourceDocumentPicker
              profileId={activeProfile.id}
              value={sourceDocument}
              onChange={setSourceDocument}
              defaultDocumentType="RECEITA_MEDICA"
              label="Receita que originou este tratamento"
            />
          </Section>
        </div>

        {/* COLUNA DIREITA (6 COLUNAS): AGENDAMENTO + PERÍODO + ESTOQUE */}
        <div className="space-y-5 lg:col-span-6">
          <Section
            title="Agendamento e período"
            subtitle="Frequência de administração e datas de vigência"
          >
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle bg-surface-bg/60 p-3">
              <input
                type="checkbox"
                checked={isPrn}
                onChange={(e) => setIsPrn(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-vitaly-primary"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-main">
                  Se necessário (PRN)
                </p>
                <p className="text-xs text-text-muted">
                  Sem horários fixos. Toma quando precisar (ex: analgésico).
                </p>
              </div>
            </label>

            {!isPrn && (
              <>
                <div className="flex gap-1.5 rounded-xl border border-border-subtle bg-surface-bg p-1">
                  <button
                    type="button"
                    onClick={() => setSchedulingMode('HORARIO_FIXO')}
                    className={`
                      flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition
                      ${
                        schedulingMode === 'HORARIO_FIXO'
                          ? 'bg-surface-card text-vitaly-dark shadow-2xs'
                          : 'text-text-muted'
                      }
                    `}
                  >
                    Horários fixos
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchedulingMode('A_PARTIR_ULTIMA_DOSE')}
                    className={`
                      flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition
                      ${
                        schedulingMode === 'A_PARTIR_ULTIMA_DOSE'
                          ? 'bg-surface-card text-vitaly-dark shadow-2xs'
                          : 'text-text-muted'
                      }
                    `}
                  >
                    A cada X horas
                  </button>
                </div>

                {schedulingMode === 'HORARIO_FIXO' && (
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                    <div>
                      <label className={labelClass}>Horários das doses *</label>
                      <TimeListInput
                        value={specificTimes}
                        onChange={setSpecificTimes}
                      />
                    </div>
                    <div>
                      <label htmlFor="tolerance_window" className={labelClass}>
                        Tolerância (min)
                      </label>
                      <input
                        id="tolerance_window"
                        type="number"
                        min={0}
                        value={toleranceWindow}
                        onChange={(e) => setToleranceWindow(e.target.value)}
                        placeholder="Padrão: 120"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {schedulingMode === 'A_PARTIR_ULTIMA_DOSE' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="interval_minutes" className={labelClass}>
                        Intervalo (minutos) *
                      </label>
                      <input
                        id="interval_minutes"
                        type="number"
                        min={1}
                        value={intervalMinutes}
                        onChange={(e) => setIntervalMinutes(e.target.value)}
                        placeholder="Ex: 480 (para 8h)"
                        className={inputClass}
                      />
                      {intervalMinutes && (
                        <p className="mt-1 text-xs text-text-muted tabular-nums">
                          ≈ {(Number(intervalMinutes) / 60).toFixed(1)} horas
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="tolerance_window" className={labelClass}>
                        Tolerância (min)
                      </label>
                      <input
                        id="tolerance_window"
                        type="number"
                        min={0}
                        value={toleranceWindow}
                        onChange={(e) => setToleranceWindow(e.target.value)}
                        placeholder="Padrão: 120"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="grid gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="start_datetime" className={labelClass}>
                  Início do tratamento *
                </label>
                <input
                  id="start_datetime"
                  type="datetime-local"
                  value={startDatetime}
                  onChange={(e) => setStartDatetime(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="end_datetime" className={labelClass}>
                  Término (opcional)
                </label>
                <input
                  id="end_datetime"
                  type="datetime-local"
                  value={endDatetime}
                  onChange={(e) => setEndDatetime(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </Section>

          <Section
            title="Controle de estoque"
            subtitle="Opcional — para alertas de reposição"
          >
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={showInventory}
                onChange={(e) => setShowInventory(e.target.checked)}
                className="h-4 w-4 rounded accent-vitaly-primary"
              />
              <span className="text-sm font-medium text-text-main">
                Controlar estoque deste medicamento
              </span>
            </label>

            {showInventory && (
              <div className="grid gap-3 pt-1 sm:grid-cols-3">
                <div>
                  <label htmlFor="inventory_total" className={labelClass}>
                    Total na caixa
                  </label>
                  <input
                    id="inventory_total"
                    type="number"
                    min={0}
                    value={inventoryTotal}
                    onChange={(e) => setInventoryTotal(e.target.value)}
                    placeholder="Ex: 30"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="units_per_dose" className={labelClass}>
                    Unidades / dose
                  </label>
                  <input
                    id="units_per_dose"
                    type="text"
                    inputMode="decimal"
                    value={unitsPerDose}
                    onChange={(e) => setUnitsPerDose(e.target.value)}
                    placeholder="1"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="inventory_alert" className={labelClass}>
                    Alerta restando
                  </label>
                  <input
                    id="inventory_alert"
                    type="number"
                    min={0}
                    value={inventoryAlert}
                    onChange={(e) => setInventoryAlert(e.target.value)}
                    placeholder="Ex: 5"
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </Section>

          {/* Barra de ações integrada ao final da coluna direita */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-semibold text-text-main transition hover:bg-vitaly-light/40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-vitaly-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isSaving ? 'Salvando…' : 'Cadastrar tratamento'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-5">
      <header className="mb-4 border-b border-border-subtle pb-3">
        <h2 className="text-base font-semibold tracking-tight text-text-main">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
        )}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
