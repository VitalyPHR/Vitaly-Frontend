import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';

import { medicationService } from '@/services/medicationService';
import { useTreatments } from '@/hooks/useTreatments';
import { parsePrinciples, normalizePrinciple } from '@/utils/treatmentHelpers';
import type { MedicationInteraction } from '@/types';

export interface ResolvedInteraction {
  /** O registro cru, como veio da API */
  raw: MedicationInteraction;
  /** Nome do princípio do "outro lado" (ex: "ACIDO ACETILSALICILICO") */
  otherPrinciple: string;
  /** Nome comercial do "outro lado" (ex: "TYLENOL") */
  otherCommercialName: string | null;
  /** UUID do "outro lado" */
  otherMedicationId: string;
}

/**
 * Interações entre um medicamento-alvo e os medicamentos ativos do perfil,
 * comparando SEMPRE por princípio ativo normalizado (não por UUID).
 *
 * Motivo: o backend grava interações por FK de medicamentos, mas o usuário
 * pode ter cadastrado uma marca diferente do mesmo princípio. Comparar por
 * princípio garante match correto independente da marca escolhida.
 *
 * @param principle           - active_principle do medicamento-alvo
 * @param profileId           - perfil
 * @param targetMedicationId  - UUID do medicamento em análise (opcional; só
 *                              pra desambiguar quando houver 2 lados do
 *                              mesmo princípio — raro mas possível)
 */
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

  const { data: treatments } = useTreatments(profileId, { status: 'ATIVO' });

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

  const isLoading = results.some((r) => r.isLoading);

  // ── Resolve cada interação: qual é o "outro lado" e é real? ──
  const resolveInteraction = (
    inter: MedicationInteraction,
  ): ResolvedInteraction | null => {
    const aPrincipleNorm = normalizePrinciple(inter.medication_a_principle);
    const bPrincipleNorm = normalizePrinciple(inter.medication_b_principle);

    const aIsTarget = aPrincipleNorm === targetPrincipleNorm;
    const bIsTarget = bPrincipleNorm === targetPrincipleNorm;

    // Mesmo medicamento dos dois lados → não é interação real
    if (aIsTarget && bIsTarget) return null;

    // Nenhum lado é o target → não é sobre esse medicamento
    if (!aIsTarget && !bIsTarget) return null;

    // Escolhe o "outro lado" (aquele que NÃO é o target)
    const isAB = aIsTarget; // se A é target, o outro é B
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

  // ── Relevantes (o outro lado está ATIVO no perfil) ──
  const interactions = useMemo<ResolvedInteraction[]>(() => {
    const seen = new Set<string>();
    const out: ResolvedInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data.results) {
        const resolved = resolveInteraction(inter);
        if (!resolved) continue;

        // O outro lado precisa estar entre os medicamentos ativos do perfil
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

  // ── Todas (para fallback quando o perfil não tem outros) ──
  const allInteractions = useMemo<ResolvedInteraction[]>(() => {
    const seen = new Set<string>();
    const out: ResolvedInteraction[] = [];

    for (const r of results) {
      if (!r.data) continue;
      for (const inter of r.data.results) {
        const resolved = resolveInteraction(inter);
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