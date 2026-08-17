import { faEye, faEyeSlash, faLaptopMedical, faStethoscope, faHeartPulse, faShieldHalved, faCheck} from '@fortawesome/free-solid-svg-icons';
import { faEnvelope } from '@fortawesome/free-regular-svg-icons';

export const vitalyIcons = {
    eye: faEye,
    eyeSlash: faEyeSlash,
    laptopMedical: faLaptopMedical,
    stethoscope: faStethoscope,
    heartPulse: faHeartPulse,
    shieldHalved: faShieldHalved,
    envelope: faEnvelope,
    check: faCheck
} as const;

export type IconName = keyof typeof vitalyIcons;