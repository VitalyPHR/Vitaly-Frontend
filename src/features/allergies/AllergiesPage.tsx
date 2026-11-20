import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Plus } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { allergyService, severityLabels, type Allergy, type AllergyInput } from '@/services/allergyService';
import { primaryButtonClass, errorClass } from '@/components/ui/formStyles';
import { qk } from '@/lib/queryKeys';
import { AllergyForm } from './AllergyForm';
import { RelatedMedications } from './RelatedMedications';

const actionClass = 'min-h-12 px-2 font-semibold text-vitaly-primary underline';
function writeError(error: unknown) {
  if (isAxiosError(error)) {
    if (error.response?.status === 403) return 'Você não tem permissão para alterar as alergias deste perfil.';
    if (error.response?.status === 400 && error.response.data && typeof error.response.data === 'object') {
      const detail = Object.values(error.response.data).flat().filter(v => typeof v === 'string');
      if (detail.length) return detail.join(' ');
    }
  }
  return 'Não foi possível salvar a alteração. Tente novamente.';
}

export function AllergiesPage() {
  const { activeProfile } = useProfile();
  if (!activeProfile) return <p role="status">Selecione um perfil para consultar as alergias.</p>;
  return <ProfileAllergies key={activeProfile.id} profileId={activeProfile.id} name={activeProfile.full_name} />;
}

function ProfileAllergies({ profileId, name }: { profileId: string; name: string }) {
  const qc = useQueryClient();
  const [editor, setEditor] = useState<Allergy | 'new' | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const key = ['allergies', profileId];
  const records = useQuery({ queryKey: key, queryFn: () => allergyService.list(profileId) });
  const refresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: key }),
      qc.invalidateQueries({ queryKey: ['allergy-medications', profileId] }),
      qc.invalidateQueries({ queryKey: qk.emergencyProfile(profileId) }),
    ]);
  };
  const save = useMutation({
    mutationFn: (input: AllergyInput) => allergyService.save(profileId, input, editor && editor !== 'new' ? editor.id : undefined),
    onSuccess: async (record) => {
      await refresh();
      setEditor(null); setExpanded(record.id); setNotice('Alergia salva.');
    },
  });
  const remove = useMutation({
    mutationFn: allergyService.remove,
    onSuccess: async () => {
      await refresh(); setExpanded(null); setEditor(null); setNotice('Alergia excluída.');
    },
  });
  const open = (target: Allergy | 'new' | null) => {
    save.reset(); remove.reset(); setNotice(''); setEditor(target);
  };
  const busy = save.isPending || remove.isPending;
  return (
    <div className="space-y-5 pb-6 text-text-main">
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Alergias</h1>
          <p className="mt-1 text-sm text-text-muted">Relatos de <strong>{name}</strong></p></div>
        {!editor && <button className={primaryButtonClass + ' flex-none inline-flex items-center gap-2'} disabled={busy} onClick={() => open('new')}>
          <Plus size={18} aria-hidden="true" /> Registrar alergia
        </button>}
      </header>
      {editor && <AllergyForm key={editor === 'new' ? 'new' : editor.id} record={editor === 'new' ? undefined : editor}
        busy={busy} onCancel={() => open(null)} onSave={input => save.mutate(input)} />}
      {(save.isError || remove.isError) && <p role="alert" className={errorClass}>{writeError(save.error ?? remove.error)}</p>}
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {records.isPending && <p role="status">Carregando alergias…</p>}
      {records.isError && <p role="alert" className={errorClass}>Não foi possível carregar as alergias. <button onClick={() => void records.refetch()} className={actionClass}>Tentar novamente</button></p>}
      {records.data && <section aria-label="Alergias registradas" className="clinical-panel divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-card">
        {records.data.length === 0 && <p className="p-5 text-text-muted">Nenhuma alergia registrada neste perfil.</p>}
        {records.data.map(item => <article key={item.id} className="space-y-2 p-5 break-words">
          <div className="flex flex-wrap items-start justify-between gap-x-3">
            <div className="min-w-0"><h2 className="text-lg font-semibold">{item.catalog_name || item.allergen_name}</h2>
              {item.catalog_name && item.allergen_name.trim() !== item.catalog_name &&
                <p className="text-sm text-text-muted">Relato original: {item.allergen_name}</p>}
              <p className="text-sm text-text-muted">{item.kind === 'CLASS' ? 'Classe' : item.kind === 'SUBSTANCE' ? 'Substância' : 'Relato sem vínculo com o catálogo'}
                {item.severity && ` · Reação ${severityLabels[item.severity].toLowerCase()}`}</p></div>
            <div className="flex flex-wrap gap-1">
              <button className={actionClass} disabled={busy || !!editor} onClick={() => open(item)}>Editar</button>
              <button className={actionClass + ' text-critical'} disabled={busy || !!editor} onClick={() => {
                if (window.confirm(`Excluir o relato de ${item.catalog_name || item.allergen_name} deste perfil?`)) { open(null); remove.mutate(item.id); }
              }}>Excluir</button>
            </div>
          </div>
          {item.reaction_notes && <p className="whitespace-pre-line">{item.reaction_notes}</p>}
          <button className={actionClass} aria-expanded={expanded === item.id}
            onClick={() => setExpanded(expanded === item.id ? null : item.id)}>{expanded === item.id ? 'Ocultar medicamentos' : 'Ver medicamentos relacionados'}</button>
          {expanded === item.id && <div className="border-t border-border-subtle pt-4"><RelatedMedications allergy={item} /></div>}
        </article>)}
      </section>}
    </div>
  );
}
