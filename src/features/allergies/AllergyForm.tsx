import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '@/components/ui/formStyles';
import { allergyService, severityLabels, type Allergy, type AllergyInput, type Allergen, type Severity } from '@/services/allergyService';

interface Props {
  record?: Allergy;
  busy: boolean;
  onSave: (input: AllergyInput) => void;
  onCancel: () => void;
}

export function AllergyForm({ record, busy, onSave, onCancel }: Props) {
  const [text, setText] = useState(record?.allergen_name ?? '');
  const [selected, setSelected] = useState<Allergen | null>(
    record?.allergen && record.catalog_name && record.kind
      ? { id: record.allergen, name: record.catalog_name, kind: record.kind }
      : null);
  const [other, setOther] = useState(Boolean(record && !record.allergen));
  const [severity, setSeverity] = useState(record?.severity ?? '');
  const [notes, setNotes] = useState(record?.reaction_notes ?? '');
  const [query, setQuery] = useState(text.trim());
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [text]);
  const search = useQuery({
    queryKey: ['allergen-catalog', query],
    queryFn: ({ signal }) => allergyService.search(query, signal),
    enabled: !selected && query.length > 0,
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if ((!selected && (!other || !text.trim())) || busy) return;
    onSave({ allergen: selected?.id ?? null, allergen_name: text.trim() || selected?.name || '',
      severity: (severity || null) as Severity | null, reaction_notes: notes.trim() || null });
  };

  return (
    <form className="clinical-panel space-y-4 rounded-xl border border-border-subtle bg-surface-card p-5" onSubmit={submit}>
      <h2 className="text-lg font-semibold">{record ? 'Editar alergia' : 'Nova alergia'}</h2>
      <fieldset disabled={busy} className="space-y-4">
        {selected ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-vitaly-border p-3">
            <div><strong>{selected.name}</strong> · {selected.kind === 'CLASS' ? 'Classe' : 'Substância'}
              {text.trim() && text.trim() !== selected.name && <p className="text-sm text-text-muted">Seu relato: {text.trim()}</p>}
            </div>
            <button type="button" className="min-h-12 font-semibold text-vitaly-primary underline" onClick={() => { setSelected(null); setOther(false); }}>Alterar seleção</button>
          </div>
        ) : (
          <div>
            <label className={labelClass} htmlFor="allergen-name">Nome da alergia</label>
            <input autoFocus className={inputClass} id="allergen-name" autoComplete="off" maxLength={255}
              value={text} onChange={e => setText(e.target.value)} placeholder="Digite o nome para buscar" />
            <p className="mt-2 text-sm text-text-muted">Pesquise substâncias do catálogo. Se sua alergia for a uma classe ainda não disponível, registre em Outro; não será possível avaliar medicamentos automaticamente. Os avisos cobrem apenas princípios ativos identificados.</p>
            <div aria-live="polite" className="mt-2 text-sm text-text-muted">
              {!text.trim() ? 'Digite para buscar no catálogo.' :
                search.isError ? 'Busca indisponível. Você ainda pode usar Outro.' :
                  search.isFetching || text.trim() !== query ? 'Buscando…' : !search.data?.length ? 'Nenhuma opção encontrada.' : 'Selecione uma opção do catálogo.'}
            </div>
            {query.length > 0 && text.trim() === query && Boolean(search.data?.length) && (
              <ul aria-label="Sugestões do catálogo" className="mt-2 max-h-60 divide-y divide-border-subtle overflow-y-auto rounded-xl border border-border-subtle">
                {search.data!.map(item => <li key={item.id}><button type="button"
                  className="flex min-h-12 w-full items-center justify-between gap-2 px-3 text-left hover:bg-surface-bg"
                  onClick={() => { setSelected(item); setOther(false); }}>
                  <span>{item.name}</span><small className="text-text-muted">{item.kind === 'CLASS' ? 'Classe' : 'Substância'}</small>
                </button></li>)}
              </ul>
            )}
            <label className="mt-2 flex min-h-12 cursor-pointer items-center gap-2">
              <input type="checkbox" checked={other} onChange={e => setOther(e.target.checked)} />
              Outro — usar o nome digitado
            </label>
            {other && <p className="text-sm text-text-muted">O relato ficará neste perfil. Para consultar medicamentos, vincule uma opção do catálogo.</p>}
          </div>
        )}
        <div>
          <label className={labelClass} htmlFor="allergy-severity">Gravidade da reação (opcional)</label>
          <select className={inputClass} id="allergy-severity" value={severity} onChange={e => setSeverity(e.target.value)}>
            <option value="">Não informada</option>
            {Object.entries(severityLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="allergy-notes">Reação e observações (opcional)</label>
          <textarea className={inputClass + ' h-auto py-3'} rows={2} id="allergy-notes" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondaryButtonClass} disabled={busy} onClick={onCancel}>Cancelar</button>
        <button type="submit" className={primaryButtonClass} disabled={busy || (!selected && (!other || !text.trim()))}>{busy ? 'Salvando…' : 'Salvar alergia'}</button>
      </div>
    </form>
  );
}
