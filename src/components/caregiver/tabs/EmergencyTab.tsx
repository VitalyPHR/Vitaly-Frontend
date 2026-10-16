import { EmergencyProfileForm } from '@/components/emergency/EmergencyProfileForm';
import { EmergencyContactsSection } from '@/components/emergency/EmergencyContactsSection';
import { EmergencyQrCard } from '@/components/emergency/EmergencyQrCard'

interface EmergencyTabProps {
  profileId: string;
}

export function EmergencyTab({ profileId }: EmergencyTabProps) {
  return (
    <div className="space-y-4">
      <EmergencyProfileForm profileId={profileId} />
      <EmergencyContactsSection profileId={profileId} />
      <EmergencyQrCard profileId={profileId} />
    </div>
  );
}