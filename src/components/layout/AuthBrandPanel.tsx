import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import logoVitaly from '@/assets/logo-vitaly.svg';
import { ROUTE_PATHS } from '@/routes/routePaths';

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
    <div className="flex flex-col justify-between space-y-10 pr-4">
      {/* Cabeçalho com logo original */}
      <div className="flex items-center gap-4">
        <Link
          to={ROUTE_PATHS.HOMEPAGE}
          className="inline-flex items-center rounded-xl transition hover:opacity-90"
        >
          <span className="app-logo-frame">
            <img src={logoVitaly} alt="Vitaly" className="app-logo-image" />
          </span>
        </Link>
        <span className="border-l border-slate-200 pl-4 text-xs font-semibold uppercase tracking-wider text-teal-700">
          Prontuário Pessoal
          <br />& Gestão de Saúde
        </span>
      </div>

      {/* Mensagem principal */}
      <div className="max-w-lg">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
          Plataforma de Saúde Digital
        </span>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 xl:text-4xl xl:leading-[1.2]">
          {title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {description}
        </p>

        {/* Lista de benefícios limpa */}
        <div className="mt-8 space-y-3">
          {benefits.map((item, idx) => (
            <div
              key={idx}
              className="
                flex items-start gap-3.5 rounded-2xl
                border border-slate-200/70 bg-white/80
                p-4 shadow-2xs backdrop-blur-xs transition
                hover:border-teal-200 hover:bg-white
              "
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                {item.icon}
              </span>
              <div className="min-w-0">
                <strong className="block text-sm font-semibold text-slate-900">
                  {item.title}
                </strong>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="flex items-center gap-4 text-xs text-slate-400">
        <span>Vitaly © {new Date().getFullYear()}</span>
        <span>•</span>
        <span>Ambiente seguro e criptografado</span>
      </footer>
    </div>
  );
}
