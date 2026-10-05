import { useNavigate } from "react-router-dom";
import { Icon } from "./Icons";
import { ROUTE_PATHS } from "@/routes/routePaths";
import logoVitaly from "@/assets/logo-vitaly.svg";

interface HeaderProps {
  userName?: string;
  onToggleMobileSidebar?: () => void;
}

export default function Header({ userName = "Ana", onToggleMobileSidebar }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3 flex items-center justify-between fixed top-0 left-0 z-40 shadow-xs">
      {/* Esquerda: Logo e Botão de Menu para Dispositivos Móveis */}
      <div className="flex items-center gap-3">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition"
            aria-label="Abrir menu de navegação"
          >
            <Icon name="eye" />
          </button>
        )}

        <div className="flex items-center gap-3">
          <img 
            src={logoVitaly} 
            alt="Vitaly" 
            className="h-14 w-auto object-contain" 
          />
          <span className="hidden md:inline-block text-xs font-semibold text-slate-400 border-l border-slate-200 pl-3">
            Prontuário Digital
          </span>
        </div>
      </div>

      {/* Centro: Barra de Pesquisa Rápida */}
      <div className="hidden md:flex items-center relative w-72 lg:w-96">
        <span className="absolute left-3 text-slate-400">
          <Icon name="eye" />
        </span>
        <input
          type="text"
          placeholder="Buscar paciente, remédio ou exame..."
          className="w-full bg-slate-100 border-none rounded-xl py-2 pl-9 pr-4 text-xs font-medium text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-600 focus:bg-white transition outline-none"
        />
      </div>

      {/* Direita: Ações Críticas e Perfil */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate(ROUTE_PATHS.EMERGENCY_SOS)}
          className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95"
        >
          <Icon name="heartPulse" />
          <span className="hidden sm:inline">SOS Emergência</span>
        </button>

        <button 
          onClick={() => navigate(ROUTE_PATHS.PROFILE)}
          className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center font-bold text-sm hover:bg-teal-100 hover:scale-105 transition cursor-pointer shadow-xs"
          title={`Perfil de ${userName}`}
        >
          {userName.charAt(0)}
        </button>
      </div>
    </header>
  );
}