import React from 'react';
import Sidebar  from '@/components/Sidebar';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';

export const VitalyDashboard: React.FC = () => {
  const medications = [
    {
      time: '18:00',
      name: 'Dipirona',
      dosage: '500 mg',
    },
    {
      time: '20:00',
      name: 'Losartana',
      dosage: '50 mg',
    },
    {
      time: '07:00',
      name: 'Omeprazol',
      dosage: '20 mg',
    },
  ];

  const vitalSigns = [
    {
      name: 'Pressão arterial',
      value: '120/80',
      unit: 'mmHg',
      reference: 'Sistólica 90–129 mmHg',
    },
    {
      name: 'Frequência cardíaca',
      value: '72',
      unit: 'bpm',
      reference: '60–100 bpm',
    },
    {
      name: 'Glicemia em jejum',
      value: '98',
      unit: 'mg/dL',
      reference: '70–99 mg/dL',
    },
  ];

  const weekData = [
    { day: 'Seg', value: 88 },
    { day: 'Ter', value: 75 },
    { day: 'Qua', value: 100 },
    { day: 'Qui', value: 100 },
    { day: 'Sex', value: 85 },
    { day: 'Sáb', value: 100 },
    { day: 'Dom', value: 100 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* =========================================================
          HEADER
      ========================================================= */}
     <Header />

      {/* =========================================================
          SIDEBAR
      ========================================================= */}
      <aside className="fixed left-0 top-[72px] z-40 h-[calc(100vh-72px)] w-[240px] border-r border-slate-200 bg-white">
        <Sidebar />
      </aside>

      {/* =========================================================
          CONTEÚDO PRINCIPAL
      ========================================================= */}
      <main className="ml-[240px] pt-[72px]">
        <div className="min-h-[calc(100vh-72px)] px-6 py-6">
          <div className="mx-auto w-full max-w-[1500px]">

            {/* =====================================================
                CABEÇALHO DO DASHBOARD
            ===================================================== */}
            <section className="mb-5 flex min-h-[76px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Boa tarde, Dr. Otávio!
                </h1>

                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <span>Segunda-Feira, 5 de Outubro de 2026</span>

                  <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-500">
                    Demonstração
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-500">
                  PACIENTE:
                </label>

                <select
                  defaultValue="Dona Maria Silva"
                  className="h-10 min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500"
                >
                  <option>Dona Maria Silva</option>
                  <option>João Oliveira</option>
                  <option>Ana Costa</option>
                </select>
              </div>
            </section>

            {/* =====================================================
                PRÓXIMA DOSE
            ===================================================== */}
            <section className="mb-5 overflow-hidden rounded-2xl bg-teal-800 shadow-sm">
              <div className="flex min-h-[126px] items-center justify-between px-6 py-5">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                      💊 PRÓXIMA DOSE
                    </span>

                    <span className="text-xs font-semibold text-teal-100">
                      Horário: 18:00
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <h2 className="text-2xl font-bold text-white">
                      Dipirona
                    </h2>

                    <span className="text-lg text-white">
                      (500 mg)
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-teal-100">
                    Falta aproximadamente 1 h 31 min
                  </p>
                </div>

                <button
                  type="button"
                  className="flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-teal-800 shadow-sm transition hover:bg-teal-50"
                >
                  <span className="text-lg">✓</span>
                  Confirmar Dose Tomada
                </button>
              </div>
            </section>

            {/* =====================================================
                RESUMO DAS DOSES
            ===================================================== */}
            <section className="mb-5 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard
                icon="▣"
                value="3"
                label="Doses agendadas"
              />

              <SummaryCard
                icon="◷"
                value="3"
                label="Doses pendentes"
              />

              <SummaryCard
                icon="✓"
                value="0"
                label="Doses tomadas"
                highlight
              />

              <SummaryCard
                icon="⊘"
                value="0"
                label="Doses atrasadas"
              />
            </section>

            {/* =====================================================
                GRÁFICOS PRINCIPAIS
            ===================================================== */}
            <section className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">

              {/* Progresso diário */}
              <div className="min-h-[250px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Progresso Diário
                </h3>

                <div className="mt-5 flex items-end justify-between">
                  <span className="text-3xl font-bold text-slate-900">
                    0%
                  </span>

                  <span className="text-xs text-slate-500">
                    0 de 3 doses
                  </span>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: '0%' }}
                  />
                </div>

                <p className="mt-5 text-xs leading-5 text-slate-500">
                  A taxa de adesão ideal é superior a 80% para
                  garantir a eficácia do tratamento.
                </p>
              </div>

              {/* Distribuição por período */}
              <div className="min-h-[250px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Distribuição por Período
                </h3>

                <div className="mt-5 flex justify-center">
                  <div
                    className="relative flex h-32 w-32 items-center justify-center rounded-full"
                    style={{
                      background:
                        'conic-gradient(#f59e0b 0deg 90deg, #10b981 90deg 360deg)',
                    }}
                  >
                    <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-2xl font-bold text-slate-700">
                        3
                      </span>

                      <span className="text-[10px] text-slate-400">
                        Doses
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex justify-center gap-5 text-xs text-slate-500">
                  <LegendItem
                    color="bg-orange-400"
                    label="Manhã"
                  />

                  <LegendItem
                    color="bg-blue-500"
                    label="Tarde"
                  />

                  <LegendItem
                    color="bg-emerald-500"
                    label="Noite"
                  />
                </div>
              </div>

              {/* Adesão semanal */}
              <div className="min-h-[250px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">
                  Adesão Semanal
                </h3>

                <div className="mt-7 flex h-[150px] items-end justify-between gap-2">
                  {weekData.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div className="flex h-full w-full items-end justify-center">
                        <div
                          className={`w-full max-w-[28px] rounded-t-md ${
                            item.day === 'Ter'
                              ? 'bg-orange-400'
                              : 'bg-emerald-500'
                          }`}
                          style={{
                            height: `${item.value}%`,
                          }}
                        />
                      </div>

                      <span className="text-[10px] text-slate-500">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* =====================================================
                PARTE INFERIOR
            ===================================================== */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">

              {/* Sinais vitais */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Sinais Vitais Recentes
                  </h3>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                    Todos na faixa
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                        <th className="pb-3 font-semibold">
                          Sinal vital
                        </th>

                        <th className="pb-3 font-semibold">
                          Última leitura
                        </th>

                        <th className="pb-3 font-semibold">
                          Referência
                        </th>

                        <th className="pb-3 text-right font-semibold">
                          Estado
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {vitalSigns.map((vital) => (
                        <tr
                          key={vital.name}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-teal-600">
                                ♡
                              </span>

                              <span className="text-sm font-semibold text-slate-700">
                                {vital.name}
                              </span>
                            </div>
                          </td>

                          <td className="py-4">
                            <span className="text-sm font-bold text-slate-800">
                              {vital.value}
                            </span>

                            <span className="ml-1 text-xs text-slate-400">
                              {vital.unit}
                            </span>
                          </td>

                          <td className="py-4 text-xs text-slate-500">
                            {vital.reference}
                          </td>

                          <td className="py-4 text-right">
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                              Normal
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Próximas consultas */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Próximas Consultas
                  </h3>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    2 agendadas
                  </span>
                </div>

                <div className="space-y-4">
                  <Appointment
                    day="18"
                    month="OUT"
                    title="Cardiologista"
                    time="09:00"
                  />

                  <Appointment
                    day="25"
                    month="OUT"
                    title="Exame de rotina"
                    time="14:30"
                  />
                </div>

                <button
                  type="button"
                  className="mt-5 w-full rounded-xl border border-teal-200 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
                >
                  Ver todas as consultas
                </button>
              </div>
            </section>

            {/* =====================================================
                MEDICAMENTOS
            ===================================================== */}
            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Medicamentos de hoje
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Acompanhe os medicamentos programados para hoje.
                  </p>
                </div>

                <button
                  type="button"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
                >
                  + Adicionar medicamento
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {medications.map((medication) => (
                  <div
                    key={`${medication.time}-${medication.name}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <span className="text-xs font-semibold text-teal-700">
                        {medication.time}
                      </span>

                      <h4 className="mt-1 text-sm font-bold text-slate-800">
                        {medication.name}
                      </h4>

                      <span className="text-xs text-slate-500">
                        {medication.dosage}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-teal-300 hover:text-teal-600"
                    >
                      ✓
                    </button>
                  </div>
                  
                ))}
              </div>
            </section>
            

          </div>
        </div>
      </main>
      
    </div>
    
  );
};

/* ===============================================================
   COMPONENTES AUXILIARES
================================================================ */

interface SummaryCardProps {
  icon: string;
  value: string;
  label: string;
  highlight?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  icon,
  value,
  label,
  highlight = false,
}) => {
  return (
    <div className="flex min-h-[105px] items-center justify-center gap-4 border-b border-slate-100 px-5 py-4 sm:border-r last:border-r-0 lg:border-b-0">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-lg text-slate-500">
        {icon}
      </div>

      <div>
        <div
          className={`text-2xl font-bold ${
            highlight ? 'text-emerald-600' : 'text-slate-800'
          }`}
        >
          {value}
        </div>

        <div
          className={`text-xs ${
            highlight ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

interface LegendItemProps {
  color: string;
  label: string;
}

const LegendItem: React.FC<LegendItemProps> = ({
  color,
  label,
}) => {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span>{label}</span>
    </div>
  );
};

interface AppointmentProps {
  day: string;
  month: string;
  title: string;
  time: string;
}

const Appointment: React.FC<AppointmentProps> = ({
  day,
  month,
  title,
  time,
}) => {
  return (
    <div className="flex items-center gap-4 border-b border-slate-100 pb-4 last:border-0">
      <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
        <span className="text-sm font-bold text-slate-800">
          {day}
        </span>

        <span className="text-[9px] font-semibold text-slate-400">
          {month}
        </span>
      </div>

      <div>
        <h4 className="text-sm font-bold text-slate-800">
          {title}
        </h4>

        <p className="mt-1 text-xs text-slate-500">
          Horário: {time}
        </p>
      </div>
    </div>
    
  );
  
};