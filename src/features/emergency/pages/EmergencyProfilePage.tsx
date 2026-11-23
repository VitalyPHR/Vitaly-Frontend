import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';

import { useProfile } from '@/hooks/useProfile';
import { useEmergencyProfile } from '@/hooks/useEmergency';
import { Tabs, TabPanel, type TabItem } from '@/components/ui/Tabs';
import { EmergencyProfileForm } from '@/components/emergency/EmergencyProfileForm';
import { EmergencyContactsSection } from '@/components/emergency/EmergencyContactsSection';
import { EmergencyQrCard } from '@/components/emergency/EmergencyQrCard';
import { EmergencyPublicContent } from '@/components/emergency/EmergencyPublicContent';

type TabKey = 'edit' | 'preview';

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

export function EmergencyProfilePage() {
  const { activeProfile } = useProfile();
  const { data: emergency, isLoading } = useEmergencyProfile(activeProfile?.id);
  const [tab, setTab] = useState<TabKey>('edit');

  // ── Sem perfil selecionado ───────────────────────────
  if (!activeProfile) {
    return (
      <div className="clinical-panel flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-6 py-10 text-center">
        <h2 className="text-base font-semibold tracking-tight text-text-main">
          Selecione um perfil
        </h2>
        <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
          Escolha um perfil no topo da tela para editar o perfil de emergência.
        </p>
      </div>
    );
  }

  const tabs: TabItem<TabKey>[] = [
    { key: 'edit', label: 'Editar', icon: <Pencil className="h-4 w-4" /> },
    { key: 'preview', label: 'Prévia pública', icon: <Eye className="h-4 w-4" /> },
  ];

  const publicData = emergency
    ? {
        profile_name: emergency.profile_name,
        blood_type: emergency.blood_type,
        weight_kg: emergency.weight_kg,
        is_organ_donor: emergency.is_organ_donor,
        allergies_list: emergency.allergies_list,
        continuous_medications: emergency.continuous_medications,
        chronic_conditions_list: emergency.chronic_conditions_list,
        surgical_history: emergency.surgical_history,
        additional_notes: emergency.additional_notes,
        last_updated_at: emergency.last_updated_at,
        contacts: emergency.contacts,
      }
    : null;

  return (
    <div className="space-y-6 pb-6 text-text-main">
      {/* Header — mesmo padrão de DependentsPage / TreatmentsPage */}
      <header className="page-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Perfil crítico
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Mantenha as informações essenciais de{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile.full_name)}
            </strong>{' '}
            atualizadas para orientar socorristas em uma emergência.
          </p>
        </div>
      </header>

      {/* Nota explicativa */}
      <div
        className="emergency-guidance rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm"
        role="note"
      >
        <p>
          Informe apenas dados relevantes para atendimento imediato. O QR Code
          compartilha somente as informações deste perfil e os contatos de
          emergência cadastrados.
        </p>
      </div>

      {/* Abas */}
      <Tabs
        items={tabs}
        value={tab}
        onChange={setTab}
        ariaLabel="Seções do perfil de emergência"
      />

      <TabPanel tabKey="edit" activeKey={tab}>
        <div className="space-y-4">
          <EmergencyProfileForm profileId={activeProfile.id} />
          <EmergencyContactsSection profileId={activeProfile.id} />
          <EmergencyQrCard profileId={activeProfile.id} />
        </div>
      </TabPanel>

      <TabPanel tabKey="preview" activeKey={tab}>
        {isLoading ? (
          <div className="h-64 animate-pulse rounded-xl bg-surface-card" />
        ) : publicData ? (
          <>
            <div className="rounded-xl border border-border-subtle bg-surface-bg px-4 py-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              <strong className="font-semibold text-text-main">
                Esta é a visão que um socorrista verá
              </strong>{' '}
              ao escanear o QR Code. Apenas informações críticas — sem exames,
              receitas ou histórico completo.
            </div>
            <div className="mt-4">
              <EmergencyPublicContent
                data={publicData}
                publicToken={emergency!.public_token}
              />
            </div>
          </>
        ) : (
          <div className="clinical-panel flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-6 py-10 text-center">
            <h2 className="text-base font-semibold tracking-tight text-text-main">
              Sem dados preenchidos
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
              Preencha o perfil crítico na aba "Editar" para ver a prévia
              pública.
            </p>
            <button
              type="button"
              onClick={() => setTab('edit')}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-bg px-4 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light"
            >
              Ir para edição
            </button>
          </div>
        )}
      </TabPanel>
    </div>
  );
}