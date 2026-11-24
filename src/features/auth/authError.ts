import { isAxiosError } from 'axios';

const messagesByCode: Record<string, string> = {
  social_configuration: 'O login com Google está indisponível. Entre com e-mail e senha ou tente mais tarde.',
  social_unavailable: 'Não foi possível conectar ao Google. Tente novamente em instantes.',
  social_token_invalid: 'O Google não confirmou sua sessão. Tente entrar novamente.',
};

function firstMessage(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = firstMessage(item);
      if (message) return message;
    }
  } else if (value && typeof value === 'object') {
    const fields = value as Record<string, unknown>;
    for (const [name, item] of Object.entries(fields)) {
      if (name !== 'code') {
        const message = firstMessage(item);
        if (message) return message;
      }
    }
  }
}

export function authErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback;
  if (!error.response) return 'Não foi possível conectar ao Vitaly. Verifique sua conexão e tente novamente.';

  const { status, data } = error.response;
  if (status === 429) return 'Muitas tentativas. Tente novamente em alguns minutos.';
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const payload = data as Record<string, unknown>;
    if (typeof payload.code === 'string' && Object.hasOwn(messagesByCode, payload.code)) {
      return messagesByCode[payload.code];
    }
    if (status < 500) return firstMessage(payload.detail) ?? firstMessage(payload.errors) ?? firstMessage(payload) ?? fallback;
  }
  if (status < 500 && Array.isArray(data)) return firstMessage(data) ?? fallback;
  return fallback;
}
