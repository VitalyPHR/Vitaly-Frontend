import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { vitalyIcons, type IconName } from '../config/icons';

interface IconProps {
  name: IconName;          // TypeScript avisa se digitar um ícone que não existe
  className?: string;      // Permite customizar com Tailwind CSS externo
  size?: 'xs' | 'sm' | 'lg' | '1x' | '2x' | '3x'; // Atalho opcional para tamanhos
}

export function Icon({ name, className = '', size }: IconProps) {
  // Busca a referência real do ícone baseada no nome amigável
  const iconData = vitalyIcons[name];

  return (
    <FontAwesomeIcon 
      icon={iconData} 
      className={className} 
      size={size}
    />
  );
}