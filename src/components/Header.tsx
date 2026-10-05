import { Link, useNavigate } from "react-router-dom";
import { Icon } from "./Icons";
import { ROUTE_PATHS } from "@/routes/routePaths";
import logoVitaly from "@/assets/logo-vitaly.svg";

interface HeaderProps {
  userName?: string;
}

export default function Header({ userName = "Ana" }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="w-full bg-[#147d72]/100 backdrop-blur-md text-slate-300 border-t border-white/10 d text-white px-4 sm:px-8 py-2.5 shadow-xs flex items-center justify-between fixed top-0 left-0 z-40 border-b">
      <div className="flex items-center gap-3">
        <img 
          src={logoVitaly} 
          alt="Vitaly" 
          className="h-15 w-auto object-contain brightness-0 invert" 
        />
        <span className="hidden md:inline-block text-xs font-medium text-emerald-100/70 border-l border-emerald-600/60 pl-3">
          Prontuário Digital
        </span>
      </div>

      <nav className="hidden xl:flex items-center gap-6 text-xs font-medium">
        <Link to={ROUTE_PATHS.DASHBOARD} className="text-white font-bold border-b-2 border-emerald-300 pb-0.5">Homepage</Link>
        <Link to={ROUTE_PATHS.PRONTUARIOS} className="text-emerald-100/80 hover:text-white transition">Prontuários</Link>
        <Link to={ROUTE_PATHS.AI_DIAGNOSIS} className="text-emerald-100/80 hover:text-white transition flex items-center gap-1">
          <span>IA Diagnóstico</span>
          <span className="text-[9px] bg-emerald-800 text-emerald-200 px-1.5 py-0.2 rounded font-bold border border-emerald-600">PRO</span>
        </Link>
        <Link to={ROUTE_PATHS.TREATMENTS} className="text-emerald-100/80 hover:text-white transition">Prescrições</Link>
        <Link to={ROUTE_PATHS.VITAL_SIGNS} className="text-emerald-100/80 hover:text-white transition">Sinais Vitais</Link>
        <Link to={ROUTE_PATHS.TIMELINE} className="text-emerald-100/80 hover:text-white transition">Linha do Tempo</Link>
        <Link to={ROUTE_PATHS.AGENDAR_CONSULTA} className="text-emerald-100/80 hover:text-white transition">Consulta</Link>
      </nav>

      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate(ROUTE_PATHS.EMERGENCY_SOS)}
          className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-sm"
        >
          <Icon name="heartPulse" />
          <span>SOS Emergência</span>
        </button>

        <button 
          onClick={() => navigate(ROUTE_PATHS.PROFILE)}
          className="w-9 h-9 rounded-full bg-emerald-100 border border-emerald-200 text-[#0e7168] flex items-center justify-center font-bold text-sm hover:scale-105 transition cursor-pointer shadow-sm"
        >
          {userName.charAt(0)}
        </button>
      </div>
    </header>
  );
}