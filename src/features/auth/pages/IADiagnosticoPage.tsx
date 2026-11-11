import { useProfile } from '@/hooks/useProfile';
import { grantAiConsent, sendAiMessage } from '@/services/aiServices';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  Send,
  Pill,
  ShieldAlert,
  ArrowLeftRight,
  Bot,
  User,
  RotateCcw,
} from 'lucide-react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const suggestions = [
  {
    icon: Pill,
    title: 'Sobre medicamentos',
    description: 'Para que serve este remédio?',
    question: 'Como posso saber para que serve um medicamento?',
  },
  {
    icon: ShieldAlert,
    title: 'Efeitos colaterais',
    description: 'Quais são os possíveis riscos?',
    question: 'Como identificar efeitos colaterais de um medicamento?',
  },
  {
    icon: ArrowLeftRight,
    title: 'Interações medicamentosas',
    description: 'Posso combinar medicamentos?',
    question: 'Como verificar interações entre medicamentos?',
  },
];

const welcomeMessage: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Olá! Sou o assistente virtual do VITALY. Posso ajudar com informações sobre medicamentos, efeitos colaterais, cuidados e possíveis interações. Qual é sua dúvida?',
};

export function IADiagnosticoPage() {
  const { activeProfile } = useProfile();
  if (!activeProfile)
    return (
      <p
        role="status"
        className="clinical-panel rounded-2xl border border-border-subtle bg-surface-card p-8 text-sm text-text-muted"
      >
        Selecione um perfil para usar o assistente.
      </p>
    );
  return (
    <AiChat
      key={activeProfile.id}
      profileId={activeProfile.id}
      profileName={activeProfile.full_name}
    />
  );
}

function AiChat({
  profileId,
  profileName,
}: {
  profileId: string;
  profileName: string;
}) {
  const [chatId, setChatId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [messages]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [input]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || sending || needsConsent) return;
    setSending(true);
    setError(null);
    try {
      const response = await sendAiMessage(profileId, text, chatId ?? undefined);
      setChatId(response.chat_id);
      setMessages((current) => [
        ...current,
        { id: `${response.request_id}-user`, role: 'user', content: text },
        {
          id: `${response.request_id}-assistant`,
          role: 'assistant',
          content: response.answer,
        },
      ]);
      setInput('');
    } catch (cause) {
      if (
        isAxiosError(cause) &&
        cause.response?.status === 403 &&
        String(cause.response.data?.detail ?? '').includes('consentimento')
      ) {
        setNeedsConsent(true);
      } else if (isAxiosError(cause) && cause.response?.status === 429) {
        setError(
          'Limite de solicitações atingido. Aguarde um minuto e tente novamente.'
        );
      } else if (isAxiosError(cause) && cause.response?.status === 503) {
        setError(
          'O assistente está temporariamente indisponível. Tente novamente em instantes.'
        );
      } else if (isAxiosError(cause) && cause.response?.status === 400) {
        const detail =
          cause.response.data?.message ?? cause.response.data?.detail;
        setError(
          Array.isArray(detail)
            ? String(detail[0])
            : typeof detail === 'string'
              ? detail
              : 'Confira a pergunta e tente novamente.'
        );
      } else {
        setError(
          'Não foi possível enviar a mensagem. Confira sua conexão e tente novamente.'
        );
      }
    } finally {
      setSending(false);
    }
  }

  async function acceptConsent() {
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      await grantAiConsent(profileId);
      setNeedsConsent(false);
    } catch {
      setError('Não foi possível registrar o consentimento. Tente novamente.');
    } finally {
      setSending(false);
    }
  }

  function clearConversation() {
    setError(null);
    setMessages([welcomeMessage]);
    setInput('');
    setChatId(null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <div className="clinical-panel flex h-[calc(100dvh-11rem)] min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-card text-text-main lg:h-[calc(100dvh-8rem)]">
      {/* CABEÇALHO DO CONTEÚDO */}
      <div className="border-b border-border-subtle bg-surface-card px-5 py-4 md:px-7">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
              <BrainCircuit className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-text-main sm:text-xl">
                Assistente Vitaly
              </h1>
              <p className="text-xs text-text-muted">
                Contexto ativo: <strong className="font-semibold text-text-main">{profileName}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearConversation}
            disabled={sending}
            aria-label="Nova conversa"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-text-main transition hover:bg-vitaly-light disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 text-vitaly-primary" aria-hidden="true" />
            <span className="hidden sm:inline">Nova conversa</span>
          </button>
        </div>
      </div>

      {/* ÁREA DAS MENSAGENS */}
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface-bg/50 px-4 py-6 md:px-7">
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
          {messages.length === 1 && (
            <div className="mb-2 pt-2 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-vitaly-light text-vitaly-primary">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>

              <h2 className="text-xl font-bold text-text-main">
                Como posso orientar seu cuidado hoje?
              </h2>

              <p className="mx-auto mt-1.5 max-w-xl text-sm text-text-muted">
                Tire dúvidas sobre posologia, efeitos colaterais, interações e
                orientações gerais dos seus medicamentos.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  message.role === 'assistant'
                    ? 'bg-vitaly-primary text-white'
                    : 'bg-surface-elevated text-text-main'
                }`}
              >
                {message.role === 'assistant' ? (
                  <Bot className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <User className="h-4 w-4" aria-hidden="true" />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed md:max-w-[75%] ${
                  message.role === 'user'
                    ? 'rounded-tr-sm bg-vitaly-primary text-white'
                    : 'rounded-tl-sm border border-border-subtle bg-surface-card text-text-main'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
            </div>
          ))}

          {messages.length === 1 && (
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {suggestions.map((item) => {
                const SuggestionIcon = item.icon;

                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      setInput(item.question);
                      setError(null);
                      textareaRef.current?.focus();
                    }}
                    className="flex flex-col items-start rounded-2xl border border-border-subtle bg-surface-card p-4 text-left transition hover:border-vitaly-border hover:bg-vitaly-light/30"
                  >
                    <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
                      <SuggestionIcon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <h3 className="text-sm font-semibold text-text-main">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-text-muted">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          <div ref={messagesEndRef} />
          {sending && (
            <p role="status" className="text-center text-sm text-text-muted">
              Aguardando resposta…
            </p>
          )}
        </div>
      </div>

      {/* CAMPO DE DIGITAÇÃO FIXO NO RODAPÉ DA ÁREA */}
      <div className="shrink-0 border-t border-border-subtle bg-surface-card px-4 py-4 md:px-7">
        <div className="mx-auto max-w-4xl">
          {needsConsent && (
            <div className="badge-warning mb-3 rounded-xl border border-[var(--color-attention)]/30 p-4 text-sm">
              <p>
                Para usar o assistente com este perfil, autorize o envio da sua
                pergunta e das informações de alergias e medicamentos a um
                provedor externo de IA. A conversa será salva no Vitaly.
              </p>
              <button
                type="button"
                onClick={() => void acceptConsent()}
                disabled={sending}
                className="mt-3 min-h-11 rounded-xl bg-vitaly-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-vitaly-dark disabled:opacity-50"
              >
                Autorizo o uso da IA
              </button>
            </div>
          )}
          {error && (
            <p
              id="chat-error"
              role="alert"
              className="clinical-error mb-3 rounded-xl border p-3 text-sm"
            >
              {error}
            </p>
          )}

          <div className="rounded-2xl border border-border-subtle bg-surface-bg p-3 transition focus-within:border-vitaly-primary">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={4000}
              placeholder="Pergunte sobre um medicamento, dosagem ou interação…"
              aria-label="Pergunta sobre medicamentos"
              aria-describedby={
                error ? 'chat-error chat-disclaimer' : 'chat-disclaimer'
              }
              rows={1}
              className="w-full resize-none bg-transparent px-2 py-1.5 text-sm text-text-main outline-none placeholder:text-text-muted disabled:opacity-60"
            />

            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="px-2 text-xs text-text-muted">
                Enter para enviar · Shift+Enter para nova linha
              </span>

              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!input.trim() || sending || needsConsent}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-vitaly-primary text-white transition hover:bg-vitaly-dark disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Enviar mensagem"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p
            id="chat-disclaimer"
            className="mt-2.5 text-center text-xs text-text-muted"
          >
            Assistente informativo: não substitui profissionais de saúde. Não
            altere doses ou tratamentos sem orientação médica.
          </p>
        </div>
      </div>
    </div>
  );
}
