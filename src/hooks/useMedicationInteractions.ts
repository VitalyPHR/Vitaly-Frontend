import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';

import { medicationService } from '@/services/medicationService';
import { useTreatments } from '@/hooks/useTreatments';
import { parsePrinciples } from '@/utils/treatmentHelpers';
import type { MedicationInteraction } from '@/types';

/**
 * Interações relevantes para um perfil, dado o princípio ativo do
 * medicamento que está sendo avaliado.
 *
 * - Quebra o `active_principle` em princípios individuais (`;`, `+`, `,`)
 * - Consulta `/interactions/?principle=X` em paralelo (backend faz `icontains`)
 * - Filtra apenas as que envolvem outros medicamentos ativos do perfil
 * - Dedup por par + sort por severidade
 */
export function useMedicationInteractionsWithProfile(
  principle: string | null | undefined,
  profileId: string | undefined,
  excludeMedicationId?: string | null,
) {
  const principles = useMemo(() => parsePrinciples(principle), [principle]);

  const { data: treatments } = useTreatments(profileId, { status: 'ATIVO' });

  // IDs dos medicamentos ativos que o perfil JÁ tem (excluindo o que está em edição)
  const activeMedicationIds = useMemo(() => {
    if (!treatments) return [];
    return treatments
      .map((t) => t.medication)
      .filter((id): id is string => !!id && id !== excludeMedicationId);
  }, [treatments, excludeMedicationId]);

  const activeSet = useMemo(
    () => new Set(activeMedicationIds),
    [activeMedicationIds],
  );

  // 1 query por princípio (paginada, mas pegamos só a 1ª página grande)
  const results = useQueries({
    queries: principles.map((p) => ({
      queryKey: ['medication-interactions', 'principle', p] as const,
      queryFn: () =>
        medicationService.interactionsPaginated({
          principle: p,
          page_size: 100,
        }),
      enabled: !!p,
      staleTime: 1000 * 60 * 30,
    })),
  });

  const isLoading = results.some((r) => r.isLoading);

  const interactions = useMemo<MedicationInteraction[]>(() => {
    const seen = new Set<string>();
    const out: MedicationInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data.results) {
        const aActive = activeSet.has(inter.medication_a);
        const bActive = activeSet.has(inter.medication_b);

        // Só interessa quando AMBOS os lados estão ativos no perfil
        if (!aActive || !bActive) continue;

        const pairKey =
          inter.medication_a < inter.medication_b
            ? `${inter.medication_a}__${inter.medication_b}`
            : `${inter.medication_b}__${inter.medication_a}`;
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        out.push(inter);
      }
    }

    const order = { GRAVE: 0, MODERADA: 1, LEVE: 2 } as const;
    out.sort((a, b) => order[a.severity] - order[b.severity]);

    return out;
  }, [results, activeSet]);

  // Contagem bruta (inclui interações com medicamentos que o perfil não tem)
  const rawCount = results.reduce(
    (acc, r) => acc + (r.data?.count ?? 0),
    0,
  );

  return { interactions, isLoading, rawCount };
}