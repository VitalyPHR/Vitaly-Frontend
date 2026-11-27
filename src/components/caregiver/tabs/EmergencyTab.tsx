import { EmergencyProfileForm } from '@/components/emergency/EmergencyProfileForm';
import { EmergencyContactsSection } from '@/components/emergency/EmergencyContactsSection';
import { EmergencyQrCard } from '@/components/emergency/EmergencyQrCard';

interface EmergencyTabProps {
  profileId: string;
}

export function EmergencyTab({ profileId }: EmergencyTabProps) {
  return (
    <div className="emergency-layout">
      <div className="emergency-main">
        <EmergencyProfileForm profileId={profileId} />
      </div>
      <div className="emergency-aside">
        <EmergencyContactsSection profileId={profileId} />
        <EmergencyQrCard profileId={profileId} />
      </div>
    </div>
  );
}
