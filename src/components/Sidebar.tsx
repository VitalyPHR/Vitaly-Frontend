import { Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Pill,
  Settings,
  Sparkles,
} from "lucide-react";
import { ROUTE_PATHS } from "@/routes/routePaths";

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { label: "Dashboard", path: ROUTE_PATHS.DASHBOARD, icon: LayoutDashboard },
    { label: "Prontuários", path: ROUTE_PATHS.PRONTUARIOS, icon: FileText },
    { label: "IA Diagnóstico", path: ROUTE_PATHS.AI_DIAGNOSIS, icon: Sparkles, isPro: true },
    { label: "Prescrições", path: ROUTE_PATHS.TREATMENTS, icon: Pill },
    { label: "Sinais Vitais", path: ROUTE_PATHS.VITAL_SIGNS, icon: HeartPulse },
    { label: "Linha do Tempo", path: ROUTE_PATHS.TIMELINE, icon: Clock3 },
    { label: "Consultas", path: ROUTE_PATHS.AGENDAR_CONSULTA, icon: CalendarDays },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 fixed left-0 top-16 h-[calc(100vh-4rem)] flex flex-col justify-between p-4 z-30 hidden lg:flex">
      <nav className="space-y-1">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Navegação Principal
        </p>

        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const NavIcon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                isActive
                  ? "bg-teal-50 text-teal-800 font-bold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <NavIcon size={16} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
              </div>
              {item.isPro && (
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold border border-emerald-300">
                  PRO
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 pt-3">
        <Link
          to={ROUTE_PATHS.SETTINGS}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
        >
          <Settings size={16} strokeWidth={2} aria-hidden="true" />
          <span>Configurações</span>
        </Link>
      </div>
    </aside>
  );
}