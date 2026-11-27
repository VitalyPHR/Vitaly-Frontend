import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { allergyService, type Allergy } from '@/services/allergyService';
import { secondaryButtonClass } from '@/components/ui/formStyles';

export function RelatedMedications({ allergy }: { allergy: Allergy }) {
  const [page, setPage] = useState(1);
  const matches = useQuery({
    queryKey: ['allergy-medications', allergy.profile, allergy.id, allergy.allergen, page],
    queryFn: () => allergyService.medications(allergy.id, page),
    enabled: allergy.allergen !== null,
  });
  if (!allergy.allergen) return <p>Vincule este relato a uma opção do catálogo para consultar os medicamentos relacionados.</p>;
  if (matches.isError) return <div role="alert">Não foi possível consultar os medicamentos. <button className="min-h-12 underline" type="button" onClick={() => void matches.refetch()}>Tentar novamente</button></div>;
  if (!matches.data) return <p role="status">Consultando medicamentos…</p>;
  const { count, next, previous, results, coverage } = matches.data;
  return (
    <section aria-label="Medicamentos relacionados" className="space-y-3">
      <h3 className="font-semibold">Medicamentos relacionados ({count})</h3>
      <p className="text-sm text-text-muted">{coverage === 'unidentified' ? allergy.kind === 'CLASS'
        ? 'Não há vínculo clínico verificado entre esta classe e os medicamentos do catálogo. Não é possível avaliá-los por este relato.'
        : 'Dados insuficientes para avaliar este relato.' :
        'A consulta cobre os princípios ativos identificados no catálogo. A ausência de um medicamento nesta lista não garante que ele seja seguro.'}</p>
      {results.length === 0 && coverage !== 'unidentified' && <p>Nenhuma correspondência identificada no catálogo.</p>}
      <ul className="divide-y divide-border-subtle">
        {results.map(item => <li className="py-3 break-words" key={item.id}>
          <strong>{item.commercial_name}</strong>
          <p className="text-sm">{item.reason || (allergy.kind === 'CLASS'
            ? `Princípio ativo identificado: ${item.matched_substance}.`
            : `Contém ${item.matched_substance}, substância informada neste relato.`)}</p>
          <p className="text-sm text-text-muted">Fonte: {item.source}</p>
        </li>)}
      </ul>
      {(next || previous) && <nav aria-label="Páginas de medicamentos" className="flex items-center gap-2">
        <button className={secondaryButtonClass} disabled={!previous} onClick={() => setPage(page - 1)}>Anterior</button>
        <span>Página {page}</span>
        <button className={secondaryButtonClass} disabled={!next} onClick={() => setPage(page + 1)}>Próxima</button>
      </nav>}
    </section>
  );
}
