import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

import { InteractiveBackground3D } from '@/components/InteractiveBackground3D';

interface AuthPageShellProps {
  /** Painel esquerdo exibido apenas em telas grandes (≥ lg) */
  brandPanel: ReactNode;
  /** Conteúdo do card à direita */
  children: ReactNode;
}

/**
 * Layout base para todas as páginas de autenticação
 * (Login, ForgotPassword, ResetPassword…).
 *
 * Mantém consistência visual: mesmo gradiente, mesmo fundo 3D,
 * mesma estrutura de grid responsivo.
 */
export function AuthPageShell({ brandPanel, children }: AuthPageShellProps) {
  return (
    <main
      className="
        min-h-screen relative
        bg-gradient-to-br from-[#0a4b45] via-[#0e7168] to-[#1e9384]
        text-white font-sans overflow-hidden
        flex flex-col justify-between
      "
    >
      <InteractiveBackground3D />

      {/* Overlay de desfoque/escurecimento */}
      <div
        className="
          absolute inset-0 z-[1] pointer-events-none
          bg-black/15 backdrop-blur-[1px]
        "
      />

      <div
        className="
          relative z-20 grid grid-cols-1 lg:grid-cols-2
          gap-8 min-h-screen p-6 lg:p-20 items-center
        "
      >
        {/* Painel esquerdo (brand/benefícios) — desktop only */}
        <section className="hidden lg:flex flex-col justify-between h-full py-4">
          {brandPanel}
        </section>

        {/* Painel direito (formulário) */}
        <section className="flex justify-center items-center h-full py-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="
              w-full max-w-md p-8 rounded-3xl
              bg-slate-950/35 backdrop-blur-xl
              border border-white/20 shadow-2xl text-white
            "
          >
            {children}
          </motion.div>
        </section>
      </div>
    </main>
  );
}