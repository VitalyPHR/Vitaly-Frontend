import { useProfile } from '@/hooks/useProfile';
import { grantAiConsent, sendAiMessage } from '@/services/aiServices';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './IADiagnosticoPage.css';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const suggestions = [
  {
    title: 'Sobre medicamentos',
    description: 'Para que serve este remédio?',
    question: 'Como posso saber para que serve um medicamento?',
  },
  {
    title: 'Efeitos colaterais',
    description: 'Quais são os possíveis riscos?',
    question: 'Como identificar efeitos colaterais de um medicamento?',
  },
  {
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

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lowerPrepositions = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && lowerPrepositions.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

export function IADiagnosticoPage() {
  const { activeProfile } = useProfile();
  if (!activeProfile)
    return (
      <p
        role="status"
        className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-8 text-sm text-text-muted"
      >
        Selecione um perfil para usar o assistente.
      </p>
    );
  return (
    <AiChat
      key={activeProfile.id}
      profileId={activeProfile.id}
      profileName={formatDisplayName(activeProfile.full_name)}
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

  const messagesViewportRef = useRef<HTMLDivElement>(null);
  const latestMessageRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const viewport = messagesViewportRef.current;
    const latest = latestMessageRef.current;
    if (!viewport || !latest) return;

    const top =
      messages.length === 1
        ? 0
        : viewport.scrollTop +
          latest.getBoundingClientRect().top -
          viewport.getBoundingClientRect().top;
    viewport.scrollTo({ top });
  }, [messages.length]);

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
    <div className="clinical-panel flex h-[calc(100dvh-11rem)] min-h-[32rem] flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface-card text-text-main lg:h-[calc(100dvh-8rem)]">
      {/* CABEÇALHO DO CONTEÚDO */}
      <div className="border-b border-border-subtle bg-surface-card px-5 py-4 md:px-7">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-text-main sm:text-xl">
              Assistente Vitaly
            </h1>
            <p className="mt-0.5 text-xs text-text-muted">
              Contexto ativo:{' '}
              <strong className="font-semibold capitalize text-text-main">
                {profileName}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={clearConversation}
            disabled={sending}
            aria-label="Nova conversa"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-text-main transition hover:bg-vitaly-light disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-vitaly-primary" aria-hidden="true" />
            <span className="hidden sm:inline">Nova conversa</span>
          </button>
        </div>
      </div>

      {/* ÁREA DAS MENSAGENS */}
      <div
        ref={messagesViewportRef}
        className="min-h-0 flex-1 overflow-y-auto bg-surface-bg/50 px-4 py-6 md:px-7"
      >
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
          {messages.length === 1 && (
            <div className="mb-1 pt-2">
              <h2 className="text-xl font-bold tracking-tight text-text-main">
                Como posso orientar seu cuidado hoje?
              </h2>
              <p className="mt-1 max-w-xl text-sm text-text-muted">
                Tire dúvidas sobre posologia, efeitos colaterais, interações e
                orientações gerais dos seus medicamentos.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={message.id}
              ref={index === messages.length - 1 ? latestMessageRef : undefined}
              className={`flex flex-col ${
                message.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <span className="mb-1 px-1 text-xs font-medium text-text-muted">
                {message.role === 'assistant' ? 'Assistente Vitaly' : 'Você'}
              </span>

              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed md:max-w-[75%] ${
                  message.role === 'user'
                    ? 'bg-vitaly-primary text-white'
                    : 'border border-border-subtle bg-surface-card text-text-main'
                }`}
              >
                {message.role === 'assistant' ? (
                  <div className="ai-message-markdown">
                    <Markdown
                      remarkPlugins={[remarkGfm]}
                      skipHtml
                      urlTransform={(url) =>
                        /^(https?:\/\/|#)/i.test(url) ? url : undefined
                      }
                      components={{
                        img: ({ alt }) => alt,
                        table: ({ children }) => (
                          <div className="overflow-x-auto">
                            <table>{children}</table>
                          </div>
                        ),
                      }}
                    >
                      {message.content}
                    </Markdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                )}
              </div>
            </div>
          ))}

          {messages.length === 1 && (
            <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {suggestions.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    setInput(item.question);
                    setError(null);
                    textareaRef.current?.focus();
                  }}
                  className="flex flex-col items-start rounded-xl border border-border-subtle bg-surface-card p-4 text-left transition hover:border-vitaly-border hover:bg-vitaly-light/30"
                >
                  <h3 className="text-sm font-semibold text-text-main">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>
          )}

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
            <div className="badge-warning mb-3 rounded-xl border border-attention/30 p-4 text-sm">
              <p>
                Para usar o assistente com este perfil, autorize o envio da sua
                pergunta e das informações de alergias e medicamentos a um
                provedor externo de IA. A conversa será salva no Vitaly.
              </p>
              <button
                type="button"
                onClick={() => void acceptConsent()}
                disabled={sending}
                className="mt-3 min-h-10 rounded-xl bg-vitaly-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-vitaly-dark disabled:opacity-50"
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

          <div className="rounded-xl border border-border-subtle bg-surface-bg p-3 transition focus-within:border-vitaly-primary">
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
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vitaly-primary text-white transition hover:bg-vitaly-dark disabled:cursor-not-allowed disabled:opacity-40"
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
