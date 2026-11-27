import { useDependent } from '@/hooks/useDependents';
import { useEmergencyProfile } from '@/hooks/useEmergency';
import { useVaccinations } from '@/hooks/useVaccinations';
import { useLabResults } from '@/hooks/useLabResults';
import { useTreatments } from '@/hooks/useTreatments';

/**
 * Reúne os dados essenciais para a "visão geral" de um dependente.
 * Cada bloco carrega independente — a tela pode renderizar por seção.
 */
export function useDependentOverview(profileId: string | undefined) {
  const dependent = useDependent(profileId);
  const emergency = useEmergencyProfile(profileId);

  const vaccinations = useVaccinations(profileId);
  const labResults = useLabResults(profileId, { latest: true });
  const treatments = useTreatments(profileId, { status: 'ATIVO' });

  return {
    dependent,
    emergency,
    vaccinations,
    labResults,
    treatments,
  };
}