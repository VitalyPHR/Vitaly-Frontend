import React, { useState } from 'react';
import { 
  BrainCircuit, 
  FileText, 
  Plus, 
  CheckCircle2, 
  X 
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import type { Medication, Appointment } from './types';

// Importação das imagens e logótipo a partir da pasta assets
import logoVitaly from '../../../assets/logo-vitaly.svg';
import iconHome from '../../../assets/botao-home.png';
import iconFamilia from '../../../assets/familia.png';
import iconRemedio from '../../../assets/remedio.png';
import iconAgenda from '../../../assets/agenda.png';

// Dados do Gráfico
const ADHESION_DATA = [
  { day: 'Seg', rate: 100 },
  { day: 'Ter', rate: 80 },
  { day: 'Qua', rate: 100 },
  { day: 'Qui', rate: 100 },
  { day: 'Sex', rate: 85 },
  { day: 'Sáb', rate: 100 },
  { day: 'Dom', rate: 100 },
];

const INITIAL_MEDICATIONS: Medication[] = [
  { id: '1', time: '08:00', patient: 'Maria das Dores (Mãe)', name: 'Metformina', dosage: '500 mg', status: 'confirmed' },
  { id: '2', time: '12:00', patient: 'João Carlos (Pai)', name: 'Omeprazol', dosage: '20mg', status: 'pending' },
  { id: '3', time: '18:00', patient: 'Maria das Dores (Mãe)', name: 'Vitamina D3', dosage: '1.000 UI', status: 'pending' },
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: '1', patient: 'João Carlos (Pai)', doctorSpecialty: 'Cardiologista — Dr. Roberto', day: 12, month: 'NOV', time: '14:30' },
  { id: '2', patient: 'Maria das Dores (Mãe)', doctorSpecialty: 'Geriatra — Dra. Elena', day: 18, month: 'NOV', time: '09:00' },
];

const CALENDAR_DAYS = [
  { day: 8, isCurrent: false, hasEvent: false },
  { day: 9, isCurrent: true, hasEvent: false },
  { day: 10, isCurrent: false, hasEvent: false },
  { day: 11, isCurrent: false, hasEvent: false },
  { day: 12, isCurrent: false, hasEvent: true },
  { day: 13, isCurrent: false, hasEvent: false },
  { day: 14, isCurrent: false, hasEvent: false },
  { day: 15, isCurrent: false, hasEvent: false },
  { day: 16, isCurrent: false, hasEvent: false },
  { day: 17, isCurrent: false, hasEvent: false },
  { day: 18, isCurrent: false, hasEvent: true },
  { day: 19, isCurrent: false, hasEvent: false },
  { day: 20, isCurrent: false, hasEvent: false },
  { day: 21, isCurrent: false, hasEvent: false },
];

export const VitalyDashboard: React.FC = () => {
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDICATIONS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [patient, setPatient] = useState<Appointment['patient']>('Maria das Dores (Mãe)');
  const [doctor, setDoctor] = useState<string>('');
  const [day, setDay] = useState<number | ''>('');
  const [time, setTime] = useState<string>('');

  const handleConfirmMedication = (id: string): void => {
    setMedications(prev =>
      prev.map(med => med.id === id ? { ...med, status: 'confirmed' } : med)
    );
  };

  const handleAddAppointment = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!doctor || !day || !time) return;

    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      patient,
      doctorSpecialty: doctor,
      day: Number(day),
      month: 'NOV',
      time,
    };

    setAppointments(prev => [...prev, newAppointment]);
    setIsModalOpen(false);
    
    setDoctor('');
    setDay('');
    setTime('');
  };

  return (
    <div className="flex min-h-screen bg-[#F6F8FA] text-[#091E42] font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-[#064E3B] text-white p-6 flex flex-col justify-between fixed h-full z-10">
        <div>
          <div className="flex items-center gap-2 mb-8">
            <img src={logoVitaly} alt="Vitaly Logo" className="h-35 w-auto" />
          </div>

          <nav className="space-y-8">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-[#6EE7B7] uppercase px-3 mb-3">Gestão do Cuidado</p>
              <ul className="space-y-1">
                <li>
                  <a href="#" className="flex items-center gap-3 px-3 py-2 bg-white/10 text-white rounded-lg font-medium text-sm">
                    <img src={iconHome} alt="Painel Geral" className="w-4 h-4 brightness-0 invert" />
                    Painel Geral
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#A7F3D0] hover:bg-white/5 hover:text-white rounded-lg text-sm transition">
                    <img src={iconFamilia} alt="Dependentes" className="w-4 h-4 brightness-0 invert opacity-80" />
                    Dependentes
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#A7F3D0] hover:bg-white/5 hover:text-white rounded-lg text-sm transition">
                    <img src={iconRemedio} alt="Rotina de Remédios" className="w-4 h-4 brightness-0 invert opacity-80" />
                    Rotina de Remédios
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#A7F3D0] hover:bg-white/5 hover:text-white rounded-lg text-sm transition">
                    <img src={iconAgenda} alt="Agenda Médica" className="w-4 h-4 brightness-0 invert opacity-80" />
                    Agenda Médica
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-widest text-[#6EE7B7] uppercase px-3 mb-3">Inteligência Vitaly</p>
              <ul className="space-y-1">
                <li><a href="#" className="flex items-center gap-3 px-3 py-2 text-[#A7F3D0] hover:bg-white/5 hover:text-white rounded-lg text-sm transition"><BrainCircuit className="w-4 h-4"/> IA Triagem</a></li>
                <li><a href="#" className="flex items-center gap-3 px-3 py-2 text-[#A7F3D0] hover:bg-white/5 hover:text-white rounded-lg text-sm transition"><FileText className="w-4 h-4"/> Ficha SOS</a></li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="border-t border-white/10 pt-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#047857] flex items-center justify-center font-semibold text-sm text-white">
            MS
          </div>
          <div>
            <h5 className="text-xs font-semibold text-white">Mariana Santos</h5>
            <p className="text-[11px] text-[#6EE7B7]">Cuidadora Principal</p>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="ml-64 flex-1 p-10 max-w-[1360px]">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Rotina de Cuidado Familiar</h1>
          <p className="text-xs text-[#626D7A] mt-1">Acompanhamento diário em tempo real</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
          
          {/* Coluna da Esquerda (Gráfico + Remédios) */}
          <div className="space-y-6">
            
            {/* Gráfico de Adesão */}
            <div className="bg-white border border-[#E6E8EC] rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-[#091E42]">Adesão Semanal</h3>
                <span className="text-xs font-semibold text-[#059669] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                  92% concluído
                </span>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ADHESION_DATA} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8C9BAB' }} />
                    <YAxis domain={[50, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8C9BAB' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E6E8EC', fontSize: '12px' }}
                      formatter={(value) => [`${value ?? 0}%`, 'Adesão']}
                    />
                    <Area type="monotone" dataKey="rate" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRate)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Lista de Remédios */}
            <div className="bg-white border border-[#E6E8EC] rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-[#091E42] mb-5">Medicamentos de Hoje</h3>

              <div className="space-y-3">
                {medications.map((med) => (
                  <div key={med.id} className="flex items-center justify-between p-3.5 bg-[#F6F8FA] rounded-xl hover:bg-white hover:border-[#E6E8EC] border border-transparent transition-all">
                    <div className="flex items-center gap-4">
                      <span className="bg-white border border-[#E6E8EC] px-2.5 py-1 rounded-md text-xs font-bold">{med.time}</span>
                      <div>
                        <h5 className="text-xs font-semibold">{med.patient}</h5>
                        <p className="text-[11px] text-[#626D7A]">{med.name} {med.dosage}</p>
                      </div>
                    </div>

                    {med.status === 'confirmed' ? (
                      <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#064E3B] px-3 py-1 rounded-full text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" /> Confirmado
                      </span>
                    ) : (
                      <button 
                        onClick={() => handleConfirmMedication(med.id)}
                        className="bg-[#ECFDF5] hover:bg-[#059669] hover:text-white text-[#064E3B] border border-[#059669]/20 px-3 py-1 rounded-md text-xs font-semibold transition"
                      >
                        Confirmar Dose
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Coluna da Direita (Calendário + Agenda) */}
          <div className="space-y-6">
            <div className="bg-white border border-[#E6E8EC] rounded-2xl p-6 shadow-sm">
              
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-[#091E42]">Calendário</h3>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="bg-[#064E3B] hover:bg-[#047857] text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Agendar
                </button>
              </div>

              {/* Grid do Calendário */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs mb-6">
                {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].map(dayName => (
                  <div key={dayName} className="text-[10px] font-bold text-[#8C9BAB] pb-2">{dayName}</div>
                ))}

                {CALENDAR_DAYS.map((item, index) => (
                  <div 
                    key={index} 
                    className={`py-2 text-xs font-medium rounded-lg relative cursor-pointer transition-all ${
                      item.isCurrent 
                        ? 'bg-[#064E3B] text-white font-semibold' 
                        : 'text-[#626D7A] hover:bg-[#F6F8FA]'
                    }`}
                  >
                    {item.day}
                    {item.hasEvent && !item.isCurrent && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#10B981] rounded-full"></span>
                    )}
                  </div>
                ))}
              </div>

              {/* Lista de Próximos Agendamentos */}
              <div className="space-y-3 pt-4 border-t border-[#E6E8EC]">
                <p className="text-[10px] font-bold text-[#8C9BAB] uppercase tracking-wider mb-2">Próximos Compromissos</p>
                {appointments.map((app) => (
                  <div key={app.id} className="flex gap-3.5 p-3.5 bg-[#F6F8FA] rounded-xl items-center">
                    <div className="bg-white border border-[#E6E8EC] rounded-lg p-2 text-center min-w-[44px]">
                      <div className="text-sm font-bold text-[#064E3B]">{app.day}</div>
                      <div className="text-[9px] font-bold text-[#8C9BAB]">{app.month}</div>
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold">{app.doctorSpecialty}</h5>
                      <p className="text-[11px] text-[#626D7A] mt-0.5">{app.patient} • {app.time}</p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#091E42]/30 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold mb-5">Nova Consulta</h3>

            <form onSubmit={handleAddAppointment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#626D7A] mb-1.5">Paciente</label>
                <select 
                  value={patient} 
                  onChange={(e) => setPatient(e.target.value as Appointment['patient'])}
                  className="w-full p-2.5 border border-[#E6E8EC] rounded-lg text-xs outline-none focus:border-[#059669]"
                >
                  <option value="Maria das Dores (Mãe)">Maria das Dores (Mãe)</option>
                  <option value="João Carlos (Pai)">João Carlos (Pai)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#626D7A] mb-1.5">Especialidade / Médico</label>
                <input 
                  type="text" 
                  value={doctor} 
                  onChange={(e) => setDoctor(e.target.value)} 
                  placeholder="Ex: Ortopedista — Dr. Silva" 
                  className="w-full p-2.5 border border-[#E6E8EC] rounded-lg text-xs outline-none focus:border-[#059669]" 
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#626D7A] mb-1.5">Dia (Novembro)</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={31} 
                    value={day} 
                    onChange={(e) => setDay(Number(e.target.value))} 
                    placeholder="Ex: 24" 
                    className="w-full p-2.5 border border-[#E6E8EC] rounded-lg text-xs outline-none focus:border-[#059669]" 
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#626D7A] mb-1.5">Horário</label>
                  <input 
                    type="text" 
                    value={time} 
                    onChange={(e) => setTime(e.target.value)} 
                    placeholder="Ex: 14:00" 
                    className="w-full p-2.5 border border-[#E6E8EC] rounded-lg text-xs outline-none focus:border-[#059669]" 
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E6E8EC] rounded-lg text-xs font-semibold hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#064E3B] hover:bg-[#047857] text-white rounded-lg text-xs font-semibold"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};