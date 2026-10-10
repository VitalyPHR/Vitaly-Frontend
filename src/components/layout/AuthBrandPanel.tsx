import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

import logoVitaly from '@/assets/logo-vitaly.svg';

interface Benefit {
  icon: ReactNode;
  title: string;
  desc: string;
}

interface AuthBrandPanelProps {
  title: string;
  description: string;
  benefits: Benefit[];
}

export function AuthBrandPanel({
  title,
  description,
  benefits,
}: AuthBrandPanelProps) {
  return (
    <>
      <div className="flex items-center gap-5">
        <img
          src={logoVitaly}
          alt="Vitaly"
          className="h-35 w-auto brightness-0 invert object-contain drop-shadow-md"
        />
        <span className="text-sm opacity-80 border-l border-white/25 pl-5 py-1 leading-snug">
          Prontuário Pessoal
          <br />
          Digital
        </span>
      </div>

      <div className="max-w-md my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl lg:text-5xl font-bold leading-tight mb-4 drop-shadow-sm"
        >
          {title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-base opacity-90 max-w-md leading-relaxed mb-8"
        >
          {description}
        </motion.p>

        <div className="space-y-4">
          {benefits.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + idx * 0.1 }}
              className="
                flex gap-4 items-center bg-white/10 backdrop-blur-md
                p-3.5 rounded-2xl border border-white/15 shadow-lg
              "
            >
              <span className="min-w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-white">
                {item.icon}
              </span>
              <div>
                <strong className="block text-sm font-semibold">
                  {item.title}
                </strong>
                <p className="text-xs opacity-80">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <footer className="flex justify-between text-xs opacity-65 pt-4">
        <span>VITALY ©2026</span>
      </footer>
    </>
  );
}