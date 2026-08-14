import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.png';

type ToastType = 'success' | 'error';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  useTheme();

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email) {
      setToast({ message: 'Por favor, informe seu e-mail.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    setIsLoading(true);

    try {
      // Simulação de requisição de envio de e-mail de recuperação
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setIsSubmitted(true);
      setToast({
        message: 'Instruções enviadas para o seu e-mail!',
        type: 'success',
      });
    } catch (error: any) {
      const message = error?.response?.data?.detail || 'Erro ao enviar e-mail de recuperação.';
      setToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface-bg text-text-main font-sans">
      {/* Banner Esquerdo (Desktop) */}
      <section className="hidden lg:flex flex-col justify-between p-12 bg-linear-to-br from-[#0e7168] to-[#1e9384] text-white relative overflow-hidden">
        <div className="absolute w-100 h-100 rounded-full bg-white/5 -top-40 -right-40" />
        <div className="absolute w-75 h-75 rounded-full bg-white/4 -bottom-40 -left-40" />

        <div className="relative z-10">
          <div className="flex items-center gap-5">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-28 w-auto brightness-0 invert object-contain" 
            />
            <span className="text-sm opacity-80 border-l border-white/25 pl-5 py-1 leading-snug">
              Prontuário Pessoal<br />Digital
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
            Recupere o acesso à sua conta.
          </h2>
          <p className="text-base opacity-90 max-w-md leading-relaxed">
            Não se preocupe! Mantenha suas informações e histórico de saúde seguros.
            Enviaremos um link direto para você cadastrar uma nova senha.
          </p>

          <div className="mt-10 space-y-5">
            {[
              { icon: '🔒', title: 'Segurança garantida', desc: 'Seus dados continuam protegidos e encriptados.' },
              { icon: '✉️', title: 'Link de verificação', desc: 'Receba as instruções rapidamente no seu e-mail.' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <span className="min-w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-bold">
                  {item.icon}
                </span>
                <div>
                  <strong className="block">{item.title}</strong>
                  <p className="text-sm opacity-70">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="relative z-10 flex justify-between text-xs opacity-65">
          <span>VITALY</span>
          <span>© 2026</span>
        </footer>
      </section>

      {/* Formulário Direito */}
      <section className="flex items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto min-h-screen lg:min-h-0 bg-surface-card">
        <div className="w-full max-w-md my-auto py-6">
          <div className="lg:hidden mb-6 flex items-center">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-20 w-auto object-contain" 
            />
          </div>

          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.LOGIN)}
            className="text-xs font-semibold text-text-muted hover:text-text-main flex items-center gap-1.5 mb-6 cursor-pointer transition"
          >
            ← Voltar para o login
          </button>

          {!isSubmitted ? (
            <div className="animate-fadeIn">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-text-main">Esqueceu sua senha?</h2>
                <p className="text-text-muted text-sm mt-1">
                  Digite o e-mail cadastrado na sua conta. Enviaremos um link de redefinição.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="recoveryEmail" className="block text-sm font-semibold mb-1.5">
                    E-mail cadastrado
                  </label>
                  <input
                    type="email"
                    id="recoveryEmail"
                    className="w-full h-12 px-4 rounded-xl border border-border-subtle bg-surface-bg text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition"
                    placeholder="seuemail@exemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-xl bg-vitaly-primary text-white font-bold hover:bg-vitaly-dark transition shadow-md hover:shadow-vitaly-primary/20 active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? 'Enviando...' : 'Enviar instruções'}
                </button>
              </form>
            </div>
          ) : (
            <div className="animate-fadeIn text-center py-4">
              <div className="w-16 h-16 bg-vitaly-light text-vitaly-primary rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                ✓
              </div>
              <h2 className="text-2xl font-bold text-text-main mb-2">Verifique seu e-mail</h2>
              <p className="text-text-muted text-sm leading-relaxed mb-6">
                Enviamos um link de recuperação para <strong className="text-text-main">{email}</strong>. Siga as instruções no e-mail para redefinir sua senha.
              </p>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="w-full h-12 rounded-xl border border-border-subtle bg-white hover:bg-surface-bg transition font-semibold text-text-main cursor-pointer text-sm"
                >
                  Tentar outro e-mail
                </button>
                
                <button
                  type="button"
                  onClick={() => navigate(ROUTE_PATHS.LOGIN)}
                  className="w-full h-12 rounded-xl bg-vitaly-primary text-white font-bold hover:bg-vitaly-dark transition shadow-md cursor-pointer text-sm"
                >
                  Ir para a página de Login
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md px-5 py-4 rounded-xl text-white shadow-2xl transition-all duration-300 z-50 ${
            toast.type === 'success' ? 'bg-success' : 'bg-sos'
          }`}
          role="alert"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </main>
  );
}