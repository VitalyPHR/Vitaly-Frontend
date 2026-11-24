import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  ProfileContext,
  STORAGE_KEY,
  type ProfileSummary,
} from './ProfileContext';

interface ProfileProviderProps {
  children: ReactNode;
}

export function ProfileProvider({ children }: ProfileProviderProps) {
  const { user } = useAuth();
  const [activeProfileId, setActiveProfileId] = useState<string | null>(
    () => localStorage.getItem(STORAGE_KEY)
  );

  /**
   * Monta a lista de perfis disponíveis a partir do user logado.
   * O serializer do backend (`UserDetailSerializer`) retorna:
   *  - `profile`: perfil TITULAR
   *  - `dependents_summary`: lista de dependentes
   */
  const availableProfiles: ProfileSummary[] = useMemo(() => {
  if (!user) return [];

  const profiles: ProfileSummary[] = [];
  const seen = new Set<string>();

  const push = (p?: ProfileSummary | null) => {
    if (!p || seen.has(p.id)) return;
    seen.add(p.id);
    profiles.push(p);
  };

  // Titular
  push((user as unknown as { profile?: ProfileSummary | null }).profile);

  // Dependentes que EU POSSUO
  const owned = (user as unknown as { dependents_summary?: ProfileSummary[] })
    .dependents_summary;
  if (Array.isArray(owned)) owned.forEach(push);

  // Dependentes que EU ACOMPANHO como CUIDADOR
  const caregiving = (
    user as unknown as { caregiver_dependents_summary?: ProfileSummary[] }
  ).caregiver_dependents_summary;
  if (Array.isArray(caregiving)) caregiving.forEach(push);

  return profiles;
}, [user]);

  /**
   * Sempre que a lista mudar (ex: login, logout, refresh),
   * garante que o perfil ativo continue válido.
   */
  useEffect(() => {
    if (availableProfiles.length === 0) {
      setActiveProfileId(null);
      return;
    }

    const stillExists = availableProfiles.some(
      (p) => p.id === activeProfileId
    );

    if (!stillExists) {
      setActiveProfileId(availableProfiles[0].id);
    }
  }, [availableProfiles, activeProfileId]);

  // Persiste a escolha
  useEffect(() => {
    if (activeProfileId) {
      localStorage.setItem(STORAGE_KEY, activeProfileId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [activeProfileId]);

  const setActiveProfile = useCallback((profile: ProfileSummary) => {
    setActiveProfileId(profile.id);
  }, []);

  const activeProfile = useMemo(
    () =>
      availableProfiles.find((p) => p.id === activeProfileId) ??
      availableProfiles[0] ??
      null,
    [availableProfiles, activeProfileId]
  );

  const value = {
    activeProfile,
    availableProfiles,
    setActiveProfile,
    hasMultipleProfiles: availableProfiles.length > 1,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}