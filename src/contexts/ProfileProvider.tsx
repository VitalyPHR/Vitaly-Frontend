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
  const { user, isLoading, sessionUnavailable } = useAuth();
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

    const titular = (user as unknown as {
      profile?: ProfileSummary | null;
    }).profile;

    if (titular) profiles.push(titular);

    const dependents = (user as unknown as {
      dependents_summary?: ProfileSummary[];
    }).dependents_summary;

    if (Array.isArray(dependents)) profiles.push(...dependents);

    return profiles;
  }, [user]);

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
  const currentProfileId = activeProfile?.id ?? null;
  if (!isLoading && !sessionUnavailable && currentProfileId !== activeProfileId) {
    setActiveProfileId(currentProfileId);
  }
  useEffect(() => {
    if (isLoading || sessionUnavailable) return;
    if (currentProfileId) localStorage.setItem(STORAGE_KEY, currentProfileId);
    else localStorage.removeItem(STORAGE_KEY);
  }, [currentProfileId, isLoading, sessionUnavailable]);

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
