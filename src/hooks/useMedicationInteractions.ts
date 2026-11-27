import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';

import { medicationService } from '@/services/medicationService';
import { useTreatments } from '@/hooks/useTreatments';
import { parsePrinciples, normalizePrinciple } from '@/utils/treatmentHelpers';
import type { MedicationInteraction } from '@/types';

export interface ResolvedInteraction {
  raw: MedicationInteraction;
  otherPrinciple: string;
  otherCommercialName: string | null;
  otherMedicationId: string;
}

export function useMedicationInteractionsWithProfile(
  principle: string | null | undefined,
  profileId: string | undefined,
  targetMedicationId?: string | null,
) {
  const principles = useMemo(() => parsePrinciples(principle), [principle]);
  const targetPrincipleNorm = useMemo(
    () => normalizePrinciple(principle),
    [principle],
  );

  const treatmentsQuery = useTreatments(profileId, { status: 'ATIVO' });
  const { data: treatments } = treatmentsQuery;

  // IDs de medicamentos ativos que NÃO são o target
  const otherActiveIds = useMemo(() => {
    if (!treatments) return new Set<string>();
    return new Set(
      treatments
        .map((t) => t.medication)
        .filter((id): id is string => !!id && id !== targetMedicationId),
    );
  }, [treatments, targetMedicationId]);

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

  // Inclui loading dos treatments (senão o fallback pisca antes)
  const isLoading =
    (!!principle && results.some((r) => r.isLoading)) ||
    (!!principle && treatmentsQuery.isLoading);

  // ── Relevantes (o outro lado está ATIVO no perfil) ──
  const interactions = useMemo<ResolvedInteraction[]>(() => {
    if (!targetPrincipleNorm) return [];

    const resolve = (
      inter: MedicationInteraction,
    ): ResolvedInteraction | null => {
      const aNorm = normalizePrinciple(inter.medication_a_principle);
      const bNorm = normalizePrinciple(inter.medication_b_principle);

      const aIsTarget = aNorm === targetPrincipleNorm;
      const bIsTarget = bNorm === targetPrincipleNorm;

      if (aIsTarget && bIsTarget) return null;
      if (!aIsTarget && !bIsTarget) return null;

      const isAB = aIsTarget;
      const otherId = isAB ? inter.medication_b : inter.medication_a;
      const otherPrinciple = isAB
        ? inter.medication_b_principle
        : inter.medication_a_principle;
      const otherName = isAB
        ? inter.medication_b_name
        : inter.medication_a_name;

      return {
        raw: inter,
        otherPrinciple,
        otherCommercialName: otherName ?? null,
        otherMedicationId: otherId,
      };
    };

    const seen = new Set<string>();
    const out: ResolvedInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data.results) {
        const resolved = resolve(inter);
        if (!resolved) continue;
        if (!otherActiveIds.has(resolved.otherMedicationId)) continue;

        const pairKey =
          inter.medication_a < inter.medication_b
            ? `${inter.medication_a}__${inter.medication_b}`
            : `${inter.medication_b}__${inter.medication_a}`;
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        out.push(resolved);
      }
    }

    const order = { GRAVE: 0, MODERADA: 1, LEVE: 2 } as const;
    out.sort((a, b) => order[a.raw.severity] - order[b.raw.severity]);
    return out;
  }, [results, otherActiveIds, targetPrincipleNorm]);

  // ── Todas (fallback quando o perfil não tem outros) ──
  const allInteractions = useMemo<ResolvedInteraction[]>(() => {
    if (!targetPrincipleNorm) return [];

    const resolve = (
      inter: MedicationInteraction,
    ): ResolvedInteraction | null => {
      // mesma função acima
      const aNorm = normalizePrinciple(inter.medication_a_principle);
      const bNorm = normalizePrinciple(inter.medication_b_principle);

      const aIsTarget = aNorm === targetPrincipleNorm;
      const bIsTarget = bNorm === targetPrincipleNorm;

      if (aIsTarget && bIsTarget) return null;
      if (!aIsTarget && !bIsTarget) return null;

      const isAB = aIsTarget;
      const otherId = isAB ? inter.medication_b : inter.medication_a;
      const otherPrinciple = isAB
        ? inter.medication_b_principle
        : inter.medication_a_principle;
      const otherName = isAB
        ? inter.medication_b_name
        : inter.medication_a_name;

      return {
        raw: inter,
        otherPrinciple,
        otherCommercialName: otherName ?? null,
        otherMedicationId: otherId,
      };
    };

    const seen = new Set<string>();
    const out: ResolvedInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data.results) {
        const resolved = resolve(inter);
        if (!resolved) continue;

        const pairKey =
          inter.medication_a < inter.medication_b
            ? `${inter.medication_a}__${inter.medication_b}`
            : `${inter.medication_b}__${inter.medication_a}`;
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        out.push(resolved);
      }
    }

    const order = { GRAVE: 0, MODERADA: 1, LEVE: 2 } as const;
    out.sort((a, b) => order[a.raw.severity] - order[b.raw.severity]);
    return out;
  }, [results, targetPrincipleNorm]);

  return { interactions, allInteractions, isLoading };
}