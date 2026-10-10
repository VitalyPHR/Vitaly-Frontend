import { faEye, faEyeSlash, faLaptopMedical, faStethoscope, faHeartPulse, faShieldHalved, faCheck, faArrowRight, faTriangleExclamation, faLock, faArrowLeft} from '@fortawesome/free-solid-svg-icons';
import { faEnvelope } from '@fortawesome/free-regular-svg-icons';
import { faGoogle } from "@fortawesome/free-brands-svg-icons"

export const vitalyIcons = {
    eye: faEye,
    eyeSlash: faEyeSlash,
    laptopMedical: faLaptopMedical,
    stethoscope: faStethoscope,
    heartPulse: faHeartPulse,
    shieldHalved: faShieldHalved,
    lock: faLock,
    envelope: faEnvelope,
    check: faCheck,
    arrowRight: faArrowRight,
    arrowLeft: faArrowLeft,
    google: faGoogle,
    exclamationTriangle: faTriangleExclamation,
} as const;

export type IconName = keyof typeof vitalyIcons;