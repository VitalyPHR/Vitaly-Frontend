import { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  Send,
  Paperclip,
  ImagePlus,
  X,
  Pill,
  ShieldAlert,
  ArrowLeftRight,
  Camera,
  Bot,
  User,
  Trash2,
} from 'lucide-react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
};

const integrationNotice =
  'O assistente de IA está temporariamente indisponível. Suas perguntas e imagens permanecem apenas nesta tela e não serão enviadas.';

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
  {
    icon: Camera,
    title: 'Analisar embalagem',
    description: 'Envie a foto de um remédio',
    question: '',
  },
];

const welcomeMessage: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Olá! Sou o assistente virtual do VITALY. Posso ajudar com informações sobre medicamentos, efeitos colaterais, cuidados e possíveis interações. Qual é sua dúvida?',
};

export function IADiagnosticoPage() {
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);

  const [input, setInput] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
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

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function handleImageSelect(event: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError('Selecione uma imagem JPG, PNG ou WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5 MB.');
      event.target.value = '';
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    event.target.value = '';
  }

  function removeImage() {
    setImage(null);
    setImagePreview(null);
  }

  function sendMessage() {
    if (!input.trim() && !image) return;
    // Backend contract unavailable: do not send health data to an assumed endpoint.
    // Keep the draft and attachment until the integration can be confirmed.
    setError(integrationNotice);
  }

  function clearConversation() {
    setError(null);
    setMessages([welcomeMessage]);
    setInput('');
    removeImage();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      sendMessage();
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
                IA Diagnóstico
              </h1>
              <p className="text-sm text-slate-500">
                Seu assistente inteligente de medicamentos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearConversation}
            aria-label="Nova conversa"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Nova conversa</span>
          </button>
        </div>
      </div>

      <p
        role="status"
        className="shrink-0 border-b border-amber-200 bg-amber-50 px-5 py-3 text-xs text-amber-900"
      >
        {integrationNotice}
      </p>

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
                {message.image && (
                  <img
                    src={message.image}
                    alt="Imagem enviada pelo usuário"
                    className="mb-3 max-h-64 max-w-full rounded-lg object-contain"
                  />
                )}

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
                      if (!item.question) {
                        fileInputRef.current?.click();
                      } else {
                        setInput(item.question);
                        setError(null);
                        textareaRef.current?.focus();
                      }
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
        </div>
      </div>

      {/* CAMPO DE DIGITAÇÃO FIXO NO RODAPÉ DA ÁREA */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-4 md:px-8">
        <div className="mx-auto max-w-4xl">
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
            {imagePreview && (
              <div className="relative mb-3 inline-block">
                <img
                  src={imagePreview}
                  alt="Pré-visualização do anexo"
                  className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                />

                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white"
                  aria-label="Remover imagem"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pergunte qualquer coisa sobre medicamentos..."
              aria-label="Pergunta sobre medicamentos"
              aria-describedby={
                error ? 'chat-error chat-disclaimer' : 'chat-disclaimer'
              }
              rows={1}
              className="w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Anexar imagem"
                  aria-label="Anexar imagem"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#0e7168]"
                >
                  <Paperclip size={20} />
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Enviar foto"
                  aria-label="Enviar foto"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#0e7168]"
                >
                  <ImagePlus size={20} />
                </button>

                <span className="hidden text-xs text-slate-400 sm:inline">
                  PNG, JPG ou WEBP • Até 5 MB
                </span>
              </div>

              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!input.trim() && !image}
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
