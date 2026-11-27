import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';

import { medicationService } from '@/services/medicationService';
import { useTreatments } from '@/hooks/useTreatments';
import type { MedicationInteraction } from '@/types';

/**
 * Retorna as interações medicamentosas relevantes para um perfil:
 * apenas pares onde AMBOS os medicamentos estão em tratamentos ATIVOS.
 *
 * Estratégia:
 *  1. Pega tratamentos ATIVO do perfil
 *  2. Coleta UUIDs únicos de `medication`
 *  3. Consulta /interactions/?medication_id=X em paralelo
 *  4. Filtra as que têm os dois lados no conjunto ativo
 *  5. Deduplica (A↔B = B↔A)
 *  6. Ordena por severidade (GRAVE > MODERADA > LEVE)
 */
export function useProfileInteractions(profileId: string | undefined) {
  const { data: treatments } = useTreatments(profileId, { status: 'ATIVO' });

  // IDs únicos dos medicamentos ativos
  const activeMedicationIds = useMemo(() => {
    if (!treatments) return [];
    const ids = treatments
      .map((t) => t.medication)
      .filter((id): id is string => !!id);
    return Array.from(new Set(ids));
  }, [treatments]);

  // 1 query por medicamento (useQueries aceita array variável — é um único hook)
  const results = useQueries({
    queries: activeMedicationIds.map((id) => ({
      queryKey: ['medication-interactions', id] as const,
      queryFn: () => medicationService.interactionsByMedication(id),
      enabled: !!id,
      staleTime: 1000 * 60 * 30, // 30 min — base de interações muda pouco
    })),
  });

  const isLoading = results.some((r) => r.isLoading);
  const isError = results.some((r) => r.isError);

  // Cruza e deduplica
  const interactions = useMemo<MedicationInteraction[]>(() => {
    const activeSet = new Set(activeMedicationIds);
    const seen = new Set<string>();
    const out: MedicationInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data) {
        const aActive = activeSet.has(inter.medication_a);
        const bActive = activeSet.has(inter.medication_b);

        // Só interessa quando AMBOS estão ativos
        if (!aActive || !bActive) continue;

        // Dedup: normaliza o par (menor UUID primeiro)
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
  }, [results, activeMedicationIds]);

  const criticalInteractions = useMemo(
    () =>
      interactions.filter(
        (i) => i.severity === 'GRAVE' || i.severity === 'MODERADA',
      ),
    [interactions],
  );

  return {
    interactions,
    criticalInteractions,
    isLoading,
    isError,
    hasInteractions: interactions.length > 0,
    hasCritical: criticalInteractions.length > 0,
  };
}