import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';

interface Medication {
  id: number;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
  isUrgent?: boolean;
}

const ADHESION_DATA = [
  { day: 'Seg', rate: 100 },
  { day: 'Ter', rate: 75 },
  { day: 'Qua', rate: 100 },
  { day: 'Qui', rate: 100 },
  { day: 'Sex', rate: 85 },
  { day: 'Sáb', rate: 100 },
  { day: 'Dom', rate: 100 },
];

export function VitalyDashboard() {
  const navigate = useNavigate();
  const [userName] = useState('Dra. Ana');
  const [patientName] = useState('Dona Maria Silva');

  // Estado dos Medicamentos
  const [medications, setMedications] = useState<Medication[]>([
    { id: 1, name: 'Dipirona', dosage: '500mg', time: '18:00', taken: false, isUrgent: true },
    { id: 2, name: 'Losartana', dosage: '50mg', time: '20:00', taken: false, isUrgent: false },
    { id: 3, name: 'Omeprazol', dosage: '20mg', time: '07:00 (Amanhã)', taken: false, isUrgent: false },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedTime, setNewMedTime] = useState('');

  // Calendário
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 1));

  const handleToggleTaken = (id: number) => {
    setMedications(prev => 
      prev.map(med => med.id === id ? { ...med, taken: !med.taken } : med)
    );
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName || !newMedTime) return;

    const newEntry: Medication = {
      id: Date.now(),
      name: newMedName,
      dosage: newMedDosage || '1 cpr',
      time: newMedTime,
      taken: false,
      isUrgent: false
    };

    setMedications([...medications, newEntry]);
    setNewMedName('');
    setNewMedDosage('');
    setNewMedTime('');
    setShowAddModal(false);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysCount = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysCount }, (_, i) => i + 1);
  };

  const hasUrgentAlert = medications.some(m => !m.taken && m.isUrgent);

  return (
    <div className="min-h-screen bg-[#f6f9f8] text-slate-900 font-sans antialiased flex flex-col justify-between">
      
      {/* CORPO PRINCIPAL DO DASHBOARD */}
      <main className="pb-16">
        
        {/* TOP HEADER COMPACTO - FULL WIDTH */}
        <header className="w-full bg-[#0e5951] text-white px-4 sm:px-8 py-2.5 shadow-xs flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <img 
                src={logoVitaly} 
                alt="Vitaly" 
                className="h-20 w-auto object-contain brightness-0 invert" 
              />
              <span className="hidden md:inline-block text-[11px] font-semibold text-emerald-100/70 border-l border-emerald-600/60 pl-2.5 uppercase tracking-wider">
                Painel Clínico
              </span>
            </div>

            {/* Seletor Rápido de Paciente no Header */}
            <div className="hidden sm:flex items-center gap-2 bg-emerald-900/40 border border-emerald-600/40 px-3 py-1 rounded-lg text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-100 font-medium">{patientName}</span>
            </div>
          </div>

          {/* Abas Estendidas de Navegação */}
          <nav className="hidden xl:flex items-center gap-6 text-xs font-medium">
            <a href="#dashboard" className="text-white font-bold border-b-2 border-emerald-300 pb-0.5">Dashboard</a>
            <a href="#prontuarios" className="text-emerald-100/80 hover:text-white transition">Prontuários</a>
            <a href="#ia-diagnostico" className="text-emerald-100/80 hover:text-white transition flex items-center gap-1">
              <span>IA Diagnóstico</span>
              <span className="text-[9px] bg-emerald-800 text-emerald-200 px-1.5 py-0.2 rounded font-bold border border-emerald-600">PRO</span>
            </a>
            <a href="#prescricoes" className="text-emerald-100/80 hover:text-white transition">Prescrições</a>
            <a href="#sinais-vitais" className="text-emerald-100/80 hover:text-white transition">Sinais Vitais</a>
            <a href="#timeline" className="text-emerald-100/80 hover:text-white transition">Linha do Tempo</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button 
              onClick={() => navigate(ROUTE_PATHS.EMERGENCY_SOS)}
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Icon name="heartPulse" />
              <span>SOS Emergência</span>
            </button>

            <button 
              onClick={() => navigate(ROUTE_PATHS.PROFILE)}
              className="w-8 h-8 rounded-lg bg-emerald-800 border border-emerald-600 text-white flex items-center justify-center font-bold text-xs hover:bg-emerald-700 transition cursor-pointer"
            >
              {userName.charAt(0)}
            </button>
          </div>
        </header>

        {/* CONTAINER PRINCIPAL EXPANDIDO PARA AS BORDAS */}
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
          
          {/* HERO HEADER: BOAS-VINDAS E SUBTÍTULO DO PACIENTE */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Bem-vinda de volta, <span className="text-[#147d72]">{userName}</span>
              </h1>
              <p className="text-sm text-slate-600 font-medium mt-0.5">
                Paciente sob cuidados: <strong className="text-slate-900 font-semibold">{patientName}</strong> • 78 anos • Prontuário nº #8492
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button 
                onClick={() => navigate(ROUTE_PATHS.DOCUMENT_UPLOAD)}
                className="bg-[#147d72] hover:bg-[#147d72] text-white px-4 py-2 rounded-lg font-semibold transition text-xs flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Icon name="laptopMedical" />
                Digitalizar Exame
              </button>
              <button 
                onClick={() => navigate(ROUTE_PATHS.TIMELINE)}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-lg font-semibold transition text-xs cursor-pointer"
              >
                Histórico Clínico
              </button>
            </div>
          </div>

          {/* HERO SECTION: GRÁFICO FULL-WIDTH + SINAIS VITAIS VERTICAIS */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* GRÁFICO EXPANSIVO OCUPANDO 9 COLUNAS */}
            <div className="lg:col-span-9 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-4 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-[#e5951] uppercase tracking-wider bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                    Adesão Contínua
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">Evolução do Tratamento Semanal</h2>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-2xl font-black text-[#0a5c53]">94%</span>
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase">Índice Semanal</span>
                  </div>
                  <div className="h-7 w-[1px] bg-slate-200" />
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-800">26/28</span>
                    <span className="block text-[10px] text-slate-500 font-semibold uppercase">Doses Cumpridas</span>
                  </div>
                </div>
              </div>

              {/* Recharts */}
              <div className="h-72 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ADHESION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorEmeraldExpanded" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0a5c53" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="#0a5c53" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} />
                    <YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#FFFFFF', 
                        borderRadius: '12px', 
                        border: '1px solid #cbd5e1', 
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        fontSize: '12px' 
                      }}
                      formatter={(value) => [`${value ?? 0}% De Doses Tomadas`, 'Adesão']}
                    />
                    <Area type="monotone" dataKey="rate" stroke="#0a5c53" strokeWidth={3} fillOpacity={1} fill="url(#colorEmeraldExpanded)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* SINAIS VITAIS VERTICAIS OCUPANDO 3 COLUNAS */}
            <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 flex items-center justify-between">
                <span>Sinais Vitais</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Ao Vivo</span>
              </h3>

              <div className="space-y-3 my-auto py-2">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block">Pressão Arterial</span>
                    <strong className="text-base font-extrabold text-slate-900">120/80 <span className="text-[10px] text-slate-500 font-normal">mmHg</span></strong>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">Normal</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block">Freq. Cardíaca</span>
                    <strong className="text-base font-extrabold text-slate-900">72 <span className="text-[10px] text-slate-500 font-normal">bpm</span></strong>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">Estável</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block">Glicemia Jejum</span>
                    <strong className="text-base font-extrabold text-slate-900">98 <span className="text-[10px] text-slate-500 font-normal">mg/dL</span></strong>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">Ok</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block">Saturação O₂</span>
                    <strong className="text-base font-extrabold text-slate-900">98%</strong>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">Ótimo</span>
                </div>
              </div>

              <button className="w-full py-1.5 text-center text-xs font-bold text-[#0a5c53] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 rounded-xl transition cursor-pointer">
                Registrar Nova Medição
              </button>
            </div>

          </section>

          {/* SEGUNDA SEÇÃO: AVISOS E MEDICAMENTOS + AGENDA */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* CARD DE MEDICAMENTOS & AVISOS (8 COLUNAS) */}
            <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center font-bold text-sm">
                      <Icon name="heartPulse" />
                    </div>
                    {hasUrgentAlert && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Próximas Doses & Alertas Medicamentosos</h3>
                    <p className="text-xs text-slate-500">Acompanhamento e confirmação em tempo real</p>
                  </div>
                </div>

                <button 
                  onClick={() => setShowAddModal(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-[#0a5c53] border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  + Adicionar Remédio
                </button>
              </div>

              <div className="space-y-2.5">
                {medications.map((med) => (
                  <div 
                    key={med.id} 
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                      med.taken 
                        ? 'bg-slate-50/80 border-slate-200 opacity-60' 
                        : med.isUrgent 
                        ? 'bg-red-50/30 border-red-200' 
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${med.taken ? 'bg-emerald-500' : med.isUrgent ? 'bg-red-500 animate-pulse' : 'bg-amber-400'}`} />
                      <div>
                        <strong className={`block text-xs font-bold ${med.taken ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                          {med.name} <span className="text-slate-500 font-normal">({med.dosage})</span>
                        </strong>
                        <span className="text-[11px] text-slate-500">Horário: {med.time}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleTaken(med.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        med.taken
                          ? 'bg-emerald-100 text-[#0a5c53] border border-emerald-200'
                          : 'bg-[#0a5c53] text-white hover:bg-[#074740] shadow-xs'
                      }`}
                    >
                      {med.taken ? '✓ Tomado' : 'Marcar Tomado'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* AGENDA DO PACIENTE (4 COLUNAS) */}
            <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-slate-900">Agenda de Consultas</h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                    className="p-1 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold"
                  >
                    &lt;
                  </button>
                  <span className="text-xs font-bold text-[#0a5c53] uppercase tracking-wider">
                    {currentDate.toLocaleString('pt-BR', { month: 'short', year: 'numeric' })}
                  </span>
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                    className="p-1 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold"
                  >
                    &gt;
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((dayName, idx) => (
                  <div key={idx} className="text-[10px] font-bold text-slate-400 pb-1">{dayName}</div>
                ))}

                {getDaysInMonth(currentDate).map((day) => {
                  const isSelected = day === 9;
                  const hasEvent = day === 12 || day === 18;

                  return (
                    <div 
                      key={day} 
                      className={`py-1.5 text-xs font-medium rounded-lg relative cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-[#0a5c53] text-white font-bold shadow-xs' 
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {day}
                      {hasEvent && !isSelected && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#147d72] rounded-full" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Próxima Consulta:</span>
                <span className="text-[11px] font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[#147d72]">
                  18 Nov • 09:00
                </span>
              </div>
            </div>

          </section>

          {/* MÓDULOS INFORMATIVOS INFERIORES */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            
            <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Icon name="laptopMedical" /> Diagnóstico e Insights da IA Vitaly
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Análise baseada nos exames recentes e sintomas relatados: O quadro de pressão arterial apresentou excelente estabilidade durante a última semana após o ajuste da medicação diurna.
              </p>
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/60 text-xs text-[#147d72] font-medium">
                <strong>Orientação do Sistema:</strong> Manter posologia atual e realizar retorno preventivo em 30 dias.
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Icon name="shieldHalved" /> Observações do Turno
              </h3>
              <textarea 
                placeholder="Registre alterações comportamentais, apetite ou queixas do paciente..."
                className="w-full h-20 p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#147d72] resize-none"
              />
              <div className="flex justify-end mt-2">
                <button className="bg-[#147d72] hover:bg-[#147d72] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer">
                  Salvar Anotação
                </button>
              </div>
            </div>

          </section>

        </div>
      </main>

      {/* FOOTER NO FIM DA PÁGINA */}
      <footer className="w-full bg-[#0e5951] text-slate-300 border-t border-emerald-900/60 py-8 px-4 sm:px-8">
        <div className="max-w-[16000  px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          
          <div className="flex items-center gap-3">
            <img 
              src={logoVitaly} 
              alt="Vitaly Logo" 
              className="h-20 w-auto object-contain brightness-0 invert opacity-90" 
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

      {/* MODAL DE ADIÇÃO DE REMÉDIOS */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md border border-slate-200"
            >
              <h3 className="text-base font-bold text-slate-900 mb-4">Cadastrar Novo Medicamento</h3>
              <form onSubmit={handleAddMedication} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Medicamento</label>
                  <input 
                    type="text" 
                    required
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="Ex: Paracetamol"
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-[#147d72]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Dosagem</label>
                    <input 
                      type="text" 
                      value={newMedDosage}
                      onChange={(e) => setNewMedDosage(e.target.value)}
                      placeholder="Ex: 750mg"
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-[#147d72]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Horário</label>
                    <input 
                      type="text" 
                      required
                      value={newMedTime}
                      onChange={(e) => setNewMedTime(e.target.value)}
                      placeholder="Ex: 14:00"
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-[#147d72]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-bold bg-[#147d72] text-white rounded-lg hover:bg-[#074740]"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}