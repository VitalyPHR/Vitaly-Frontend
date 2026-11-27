import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import { useChangePassword } from '@/hooks/useChangePassword';
import { useAuth } from '@/hooks/useAuth';
import { authErrorMessage } from '@/features/auth/authError';

const MIN_LENGTH = 14;

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const mutation = useChangePassword();
  const { user, fetchProfile } = useAuth();
  const needsCurrentPassword = user?.has_usable_password !== false;

  const [currentPassword, setCurrentPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const reset = () => {
    setCurrentPassword('');
    setShowCurrent(false);
    setNewPassword('');
    setConfirmPassword('');
    setShowNew(false);
    setShowConfirm(false);
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    if (mutation.isPending) return;
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (mutation.isPending) return;
    setError(null);

    if (needsCurrentPassword && !currentPassword) {
      return setError('Informe sua senha atual.');
    }
    if (newPassword.length < MIN_LENGTH) {
      return setError(
        `A nova senha precisa ter pelo menos ${MIN_LENGTH} caracteres.`,
      );
    }
    if (newPassword !== confirmPassword) {
      return setError('As senhas não coincidem.');
    }

    try {
      await mutation.mutateAsync({
        old_password: needsCurrentPassword ? currentPassword : undefined,
        new_password1: newPassword,
        new_password2: confirmPassword,
      });
      void fetchProfile().catch(() => undefined);
      setSuccess(true);
      setTimeout(() => handleClose(), 1800);
    } catch (error) {
      setError(authErrorMessage(error, 'Não foi possível alterar a senha. Tente novamente.'));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Alterar senha"
      description={
        success
          ? 'Sua nova senha já está ativa.'
          : 'Escolha uma senha forte e diferente da anterior.'
      }
    >
      {success ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h3 className="text-base font-bold text-[var(--color-text-main)]">
            Senha alterada com sucesso
          </h3>
          <p className="text-sm text-[var(--color-text-muted)]">
            Use a nova senha quando precisar entrar novamente.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {needsCurrentPassword && (
            <PasswordField
              id="cp-current"
              label="Senha atual"
              value={currentPassword}
              onChange={setCurrentPassword}
              show={showCurrent}
              onToggle={() => setShowCurrent((visible) => !visible)}
              autoComplete="current-password"
            />
          )}
          <PasswordField
            id="cp-new"
            label="Nova senha"
            value={newPassword}
            onChange={setNewPassword}
            show={showNew}
            onToggle={() => setShowNew((v) => !v)}
            autoComplete="new-password"
            placeholder='Digite a nova senha'
          >
            <div className="mt-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-surface-bg)]">
                <div
                  className={`h-full transition-all duration-300 ${
                    newPassword.length >= MIN_LENGTH
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (newPassword.length / MIN_LENGTH) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                {newPassword.length < MIN_LENGTH
                  ? `${newPassword.length}/${MIN_LENGTH} caracteres`
                  : '✓ Tamanho mínimo atingido'}
              </p>
            </div>
          </PasswordField>

          <PasswordField
            id="cp-confirm"
            label="Confirme a nova senha"
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showConfirm}
            onToggle={() => setShowConfirm((v) => !v)}
            autoComplete="new-password"
            placeholder="Confirme nova senha"
          />

          {confirmPassword && confirmPassword !== newPassword && (
            <p className="text-xs text-[var(--color-sos)]">
              As senhas não coincidem.
            </p>
          )}

          {error && <div role="alert" className={errorClass}>{error}</div>}

          <div className={buttonRowClass}>
            <button
              type="button"
              onClick={handleClose}
              disabled={mutation.isPending}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={mutation.isPending}
              className={primaryButtonClass}
            >
              {mutation.isPending ? 'Alterando…' : 'Alterar senha'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  show,
  onToggle,
  autoComplete,
  children,
  placeholder
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  autoComplete?: string;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className={`${inputClass} pr-12`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--color-text-muted)] transition hover:text-[var(--color-text-main)]"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {children}
    </div>
  );
}
