import { useState, type ComponentProps } from 'react';
import { Input } from './Input';
import { Icon } from '@/components/Icons';

export function PasswordInput({ label = 'Senha', ...props }: ComponentProps<typeof Input>) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Input {...props} label={label} type={show ? 'text' : 'password'} className="pr-12" />
      <button
        type="button"
        aria-label="Mostrar ou ocultar senha"
        className="absolute right-3 top-[38px] -translate-y-1/2 text-text-muted hover:text-text-main p-2 cursor-pointer"
        onClick={() => setShow((prev) => !prev)}
      >
        {show ? <Icon name="eye" /> : <Icon name="eyeSlash" />}
      </button>
    </div>
  );
}