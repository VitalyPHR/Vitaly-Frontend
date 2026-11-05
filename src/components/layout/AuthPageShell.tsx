import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AuthPageShellProps {
  /** Painel esquerdo exibido apenas em telas grandes (≥ lg) */
  brandPanel: ReactNode;
  /** Conteúdo do card à direita */
  children: ReactNode;
}

/**
 * Layout base leve e clínico para as páginas de autenticação
 * (Login, Registro, ForgotPassword, ResetPassword).
 *
 * Adota fundo off-white suave (#F8FAFC) com luzes ambientes discretas,
 * sem peso de renderização 3D WebGL, priorizando legibilidade e fluidez.
 */
export function AuthPageShell({ brandPanel, children }: AuthPageShellProps) {
  return (
    <main
      className="
        relative flex min-h-screen flex-col justify-center overflow-hidden
        bg-[#f8fafc] font-sans text-slate-900
      "
    >
      {/* Luzes ambientes suaves (CSS puro, zero custo de GPU) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-teal-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-[480px] w-[480px] rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div
        className="
          relative z-10 mx-auto grid min-h-screen w-full max-w-6xl
          grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8
        "
      >
        {/* Painel esquerdo (brand/benefícios) — desktop only */}
        <section className="hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
          {brandPanel}
        </section>

        {/* Painel direito (card do formulário claro e limpo) */}
        <section className="flex items-center justify-center lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="
              w-full max-w-[440px] rounded-3xl
              border border-slate-200/80 bg-white
              p-6 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.08)]
              sm:p-8
            "
          >
            {children}
          </motion.div>
        </section>
      </div>
    </main>
  );
}
