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
  Trash2,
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
  if (!activeProfile) return <p role="status">Selecione um perfil para usar o assistente.</p>;
  return <AiChat key={activeProfile.id} profileId={activeProfile.id} />;
}

function AiChat({ profileId }: { profileId: string }) {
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
      setMessages((current) => [...current,
        { id: `${response.request_id}-user`, role: 'user', content: text },
        { id: `${response.request_id}-assistant`, role: 'assistant', content: response.answer },
      ]);
      setInput('');
    } catch (cause) {
      if (isAxiosError(cause) && cause.response?.status === 403 &&
          String(cause.response.data?.detail ?? '').includes('consentimento')) {
        setNeedsConsent(true);
      } else if (isAxiosError(cause) && cause.response?.status === 429) {
        setError('Limite de solicitações atingido. Aguarde um minuto e tente novamente.');
      } else if (isAxiosError(cause) && cause.response?.status === 503) {
        setError('O assistente está temporariamente indisponível. Tente novamente em instantes.');
      } else if (isAxiosError(cause) && cause.response?.status === 400) {
        const detail = cause.response.data?.message ?? cause.response.data?.detail;
        setError(Array.isArray(detail) ? String(detail[0]) : typeof detail === 'string' ? detail :
          'Confira a pergunta e tente novamente.');
      } else {
        setError('Não foi possível enviar a mensagem. Confira sua conexão e tente novamente.');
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
    <div className="flex h-[calc(100dvh-11rem)] min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f7f9fb] text-slate-900 shadow-sm lg:h-[calc(100dvh-8rem)]">
      {/* CABEÇALHO DO CONTEÚDO */}
      <div className="border-b border-slate-200 bg-white px-5 py-5 md:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#e5f3f0] p-3 text-[#0e7168]">
              <BrainCircuit size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
                Assistente Vitaly
              </h1>
              <p className="text-sm text-slate-500">
                Seu assistente inteligente de medicamentos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearConversation}
            disabled={sending}
            aria-label="Nova conversa"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Nova conversa</span>
          </button>
        </div>
      </div>

      {/* ÁREA DAS MENSAGENS */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
          {messages.length === 1 && (
            <div className="mb-4 pt-4 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e5f3f0] text-[#0e7168]">
                <Sparkles size={30} />
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                Olá! Como posso ajudar você hoje?
              </h2>

              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
                Tire dúvidas sobre medicamentos, efeitos colaterais, interações
                e cuidados com sua saúde.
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
                    ? 'bg-[#0e7168] text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {message.role === 'assistant' ? (
                  <Bot size={19} />
                ) : (
                  <User size={19} />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm md:max-w-[75%] ${
                  message.role === 'user'
                    ? 'rounded-tr-sm bg-[#0e7168] text-white'
                    : 'rounded-tl-sm border border-slate-200 bg-white text-slate-700'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
            </div>
          ))}

          {messages.length === 1 && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#0e7168] hover:shadow-md"
                  >
                    <SuggestionIcon size={22} className="mb-3 text-[#0e7168]" />

                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          <div ref={messagesEndRef} />
          {sending && <p role="status" className="text-center text-sm text-slate-600">Aguardando resposta...</p>}
        </div>
      </div>

      {/* CAMPO DE DIGITAÇÃO FIXO NO RODAPÉ DA ÁREA */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-4 md:px-8">
        <div className="mx-auto max-w-4xl">
          {needsConsent && (
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p>Para usar o assistente com este perfil, autorize o envio da sua pergunta e das informações de alergias e medicamentos a um provedor externo de IA. A conversa será salva no Vitaly.</p>
              <button type="button" onClick={() => void acceptConsent()} disabled={sending} className="mt-3 rounded-lg bg-[#0e7168] px-4 py-2 font-semibold text-white disabled:opacity-50">
                Autorizo o uso da IA
              </button>
            </div>
          )}
          {error && (
            <p
              id="chat-error"
              role="alert"
              className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-[#0e7168]">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={4000}
              placeholder="Pergunte qualquer coisa sobre medicamentos..."
              aria-label="Pergunta sobre medicamentos"
              aria-describedby={
                error ? 'chat-error chat-disclaimer' : 'chat-disclaimer'
              }
              rows={1}
              className="w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Somente texto por enquanto</span>

              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!input.trim() || sending || needsConsent}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0e7168] text-white transition hover:bg-[#095a52] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Enviar mensagem"
              >
                <Send size={19} />
              </button>
            </div>
          </div>

          <p
            id="chat-disclaimer"
            className="mt-3 text-center text-xs text-slate-500"
          >
            Assistente informativo: não substitui profissionais de saúde. A IA
            pode cometer erros. Não altere doses ou tratamentos sem orientação
            profissional.
          </p>
        </div>
      </div>
    </div>
  );
}
