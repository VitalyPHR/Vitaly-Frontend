import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';

// Importação do vídeo local
import videoMedication from '@/assets/idosa.mp4';

export function HomePage() {
  const navigate = useNavigate();
  const [userName] = useState('Dra. Ana');

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f7f5] to-[#e6f4f1] text-emerald-950 font-sans overflow-x-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-10">
        
        {/* HEADER TEMA CLARO */}
        <header className="flex items-center justify-between p-4 px-6 rounded-full bg-white/80 backdrop-blur-md border border-emerald-900/10 shadow-sm">
          <div className="flex items-center gap-3">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-25 w-auto object-contain" 
            />
            <span className="hidden md:inline-block text-xs font-medium text-emerald-800/60 border-l border-emerald-900/10 pl-3">
              Prontuário Digital
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
            <a href="#dashboard" className="text-[#0e7168] font-bold border-b-2 border-[#0e7168] pb-0.5">Dashboard</a>
            <a href="#prontuarios" className="text-emerald-800/80 hover:text-[#0e7168] transition">Prontuários</a>
            <a href="#ia-assist" className="text-emerald-800/80 hover:text-[#0e7168] transition flex items-center gap-1.5">
              <span>IA Diagnóstico</span>
              <span className="text-[10px] bg-emerald-100 text-[#0e7168] px-2 py-0.5 rounded-full border border-emerald-200 font-semibold">PRO</span>
            </a>
            <a href="#timeline" className="text-emerald-800/80 hover:text-[#0e7168] transition">Linha do Tempo</a>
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

        {/* HERO SECTION - TEMA CLARO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2 pb-4">
          
          {/* Coluna Esquerda: Texto */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200/60 text-xs font-semibold text-[#0e7168] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#0e7168]" />
              Inteligência Artificial aplicada à saúde
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-emerald-950 leading-[1.15]">
              Gestão Médica Inteligente & <span className="text-[#0e7168]">Prontuário Unificado.</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-800/80 max-w-xl font-normal leading-relaxed">
              Monitore tratamentos, acompanhe a rotina de medicamentos e centralize o histórico clínico com total clareza e segurança.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button 
                onClick={() => navigate(ROUTE_PATHS.DOCUMENT_UPLOAD)}
                className="bg-[#0e7168] text-white hover:bg-[#0a5851] px-7 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-emerald-900/10 flex items-center gap-2.5 text-sm cursor-pointer"
              >
                <Icon name="laptopMedical" />
                Digitalizar Exame
              </button>

              <button 
                onClick={() => navigate(ROUTE_PATHS.TIMELINE)}
                className="bg-white hover:bg-emerald-50 text-[#0e7168] border border-emerald-200 px-6 py-3.5 rounded-2xl font-semibold transition shadow-xs text-sm cursor-pointer"
              >
                Linha do Tempo
              </button>
            </div>
          </motion.div>

          {/* Coluna Direita: Card Flutuante com Vídeo */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative p-2.5 rounded-3xl bg-white/90 border border-emerald-900/10 shadow-xl overflow-hidden">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-emerald-50">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                >
                  <source src={videoMedication} type="video/mp4" />
                  Seu navegador não suporta vídeos.
                </video>

                {/* Overlay e Notificação Interna */}
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-transparent to-transparent pointer-events-none" />
                
                <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-white/90 backdrop-blur-md border border-white/40 shadow-md flex items-center justify-between text-xs text-emerald-950">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#0e7168] flex items-center justify-center font-bold">
                      <Icon name="stethoscope" />
                    </div>
                    <div>
                      <strong className="block font-bold text-emerald-950">Próxima Dose</strong>
                      <span className="text-emerald-800/80 text-[11px]">Dipirona 500mg — 18:00</span>
                    </div>
                  </div>
                  <span className="bg-emerald-100 text-[#0e7168] border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                    Agendado
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

        </section>

        {/* SEÇÃO DE MÓDULOS RÁPIDOS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          
          {/* Card 1 */}
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
            className="p-6 rounded-3xl bg-white/80 hover:bg-white border border-emerald-900/10 shadow-md hover:shadow-lg cursor-pointer transition flex flex-col justify-between h-44"
          >
            <div className="flex justify-between items-start">
              <span className="p-3 rounded-2xl bg-emerald-50 text-[#0e7168] border border-emerald-100">
                <Icon name="stethoscope" />
              </span>
              <span className="text-xs text-emerald-800/50 font-medium">03 Ativos</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-emerald-950">Tratamentos</h3>
              <p className="text-xs text-emerald-800/70 mt-1">Gerencie posologias e receitas médicas continuadas.</p>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => navigate(ROUTE_PATHS.DOCUMENTS)}
            className="p-6 rounded-3xl bg-white/80 hover:bg-white border border-emerald-900/10 shadow-md hover:shadow-lg cursor-pointer transition flex flex-col justify-between h-44"
          >
            <div className="flex justify-between items-start">
              <span className="p-3 rounded-2xl bg-emerald-50 text-[#0e7168] border border-emerald-100">
                <Icon name="laptopMedical" />
              </span>
              <span className="text-xs text-[#0e7168] font-bold bg-emerald-100/60 px-2 py-0.5 rounded-full">OCR IA</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-emerald-950">Exames e Documentos</h3>
              <p className="text-xs text-emerald-800/70 mt-1">Leitura automática de laudos e histórico clínico.</p>
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => navigate(ROUTE_PATHS.EMERGENCY_PROFILE)}
            className="p-6 rounded-3xl bg-white/80 hover:bg-white border border-emerald-900/10 shadow-md hover:shadow-lg cursor-pointer transition flex flex-col justify-between h-44"
          >
            <div className="flex justify-between items-start">
              <span className="p-3 rounded-2xl bg-red-50 text-red-600 border border-red-100">
                <Icon name="shieldHalved" />
              </span>
              <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">Ficha SOS</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-emerald-950">Perfil de Emergência</h3>
              <p className="text-xs text-emerald-800/70 mt-1">Dados de tipo sanguíneo, alergias e contatos via QR Code.</p>
            </div>
          </motion.div>

        </section>

      </div>
    </main>
  );
}