import logoVitaly from '@/assets/logo-vitaly.svg';

export function Footer() {
  return (
   <footer className="w-full bg-[#147d72]/100 backdrop-blur-md text-slate-300 border-t border-white/10 py-8 px-4 sm:px-8 relative z-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <img 
                src={logoVitaly} 
                alt="Vitaly Logo" 
                className="h-15 w-auto object-contain brightness-0 invert opacity-90" 
              />
              <span className="text-emerald-300/60">|</span>
              <span className="text-emerald-100/80 font-medium">
                Plataforma de Gestão de Saúde e Cuidado Clínico
              </span>
            </div>

            <div className="flex items-center gap-6 text-slate-300/80">
              <a href="#termos" className="hover:text-white transition">Termos de Uso</a>
              <a href="#privacidade" className="hover:text-white transition">Política de Privacidade</a>
              <a href="#suporte" className="hover:text-white transition">Suporte Técnico</a>
            </div>

            <div className="text-slate-400 text-center md:text-right">
              © {new Date().getFullYear()} Vitaly Health System. Todos os direitos reservados.
            </div>
          </div>
        </footer>
  );
}