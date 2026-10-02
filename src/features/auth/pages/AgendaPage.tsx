import { useState } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  HeartPulse,
  Menu,
  Pill,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";

type Appointment = {
  id: number;
  time: string;
  endTime: string;
  patient: string;
  type: string;
  status: "Confirmada" | "Pendente";
};

const appointments: Appointment[] = [
  {
    id: 1,
    time: "08:30",
    endTime: "09:00",
    patient: "João da Silva",
    type: "Consulta médica",
    status: "Confirmada",
  },
  {
    id: 2,
    time: "10:00",
    endTime: "10:30",
    patient: "Maria Oliveira",
    type: "Retorno",
    status: "Confirmada",
  },
  {
    id: 3,
    time: "14:30",
    endTime: "15:00",
    patient: "Carlos Santos",
    type: "Avaliação",
    status: "Pendente",
  },
];

const weekDays = [
  {
    day: "Dom",
    date: "27",
  },
  {
    day: "Seg",
    date: "28",
  },
  {
    day: "Ter",
    date: "29",
  },
  {
    day: "Qua",
    date: "30",
  },
  {
    day: "Qui",
    date: "01",
  },
  {
    day: "Sex",
    date: "02",
    current: true,
  },
  {
    day: "Sáb",
    date: "03",
  },
];

const hours = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
];

export function AgendaPage() {
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showObservationModal, setShowObservationModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [observation, setObservation] = useState("");

  return (
    <div className="min-h-screen bg-[#f4f8f7] text-[#334155]">

      {/* =========================================================
          HEADER
      ========================================================= */}

      <header className="h-[60px] bg-[#087f73] text-white flex items-center justify-between px-5 lg:px-7 shadow-sm">

        {/* Logo */}
        <div className="flex items-center gap-3">

          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-2">

            {/* Substitua pelo arquivo real da logo se possuir */}
            <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
              <HeartPulse
                size={22}
                className="text-[#087f73]"
              />
            </div>

            <div className="leading-tight">
              <h1 className="font-bold text-[19px] tracking-tight">
                VITALY
              </h1>

              <span className="text-[9px] text-teal-100">
                Saúde inteligente
              </span>
            </div>

          </div>
        </div>

        {/* Navegação */}
        <nav className="hidden lg:flex items-center h-full gap-1">

          <NavItem
            label="Agenda"
            active
          />

          <NavItem label="Prontuários" />

          <NavItem label="Medicamentos" />

          <NavItem label="Sinais Vitais" />

          <NavItem label="Relatórios" />

        </nav>

        {/* Perfil */}
        <div className="flex items-center gap-4">

          <button className="relative hover:bg-white/10 p-2 rounded-lg">
            <Bell size={19} />

            <span className="absolute top-1 right-1 w-2 h-2 bg-[#f59e0b] rounded-full" />
          </button>

          <div className="h-7 w-px bg-white/20 hidden sm:block" />

          <button className="flex items-center gap-2 hover:bg-white/10 rounded-lg px-2 py-1">

            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <User size={17} />
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-medium">
                Usuário
              </p>

              <p className="text-[10px] text-teal-100">
                Minha conta
              </p>
            </div>

          </button>

        </div>

      </header>

      {/* =========================================================
          MOBILE MENU
      ========================================================= */}

      {showMobileMenu && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-4">

          <div className="flex flex-col gap-1">

            <MobileNavItem label="Agenda" active />
            <MobileNavItem label="Prontuários" />
            <MobileNavItem label="Medicamentos" />
            <MobileNavItem label="Sinais Vitais" />
            <MobileNavItem label="Relatórios" />

          </div>

        </div>
      )}

      {/* =========================================================
          CONTEÚDO
      ========================================================= */}

      <main className="p-4 lg:p-6">

        <div className="max-w-[1600px] mx-auto">

          {/* =====================================================
              CABEÇALHO DA PÁGINA
          ===================================================== */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">

            <div>

              <div className="flex items-center gap-2">

                <CalendarDays
                  size={23}
                  className="text-[#087f73]"
                />

                <h2 className="text-2xl font-semibold text-[#263b3a]">
                  Agenda
                </h2>

              </div>

              <p className="text-sm text-slate-500 mt-1">
                Organize consultas e acompanhe os atendimentos do dia.
              </p>

            </div>

            <button
              onClick={() => setShowAppointmentModal(true)}
              className="bg-[#087f73] hover:bg-[#066d63] text-white rounded-lg px-5 py-2.5 flex items-center justify-center gap-2 text-sm font-medium transition"
            >
              <Plus size={17} />
              Marcar consulta
            </button>

          </div>

          {/* =====================================================
              CARDS RESUMO
          ===================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

            <SummaryCard
              icon={<CalendarDays size={20} />}
              title="Consultas agendadas"
              value="3"
              description="Para hoje"
            />

            <SummaryCard
              icon={<Clock3 size={20} />}
              title="Próxima consulta"
              value="10:00"
              description="Maria Oliveira"
            />

            <SummaryCard
              icon={<HeartPulse size={20} />}
              title="Sinais vitais"
              value="5"
              description="Registros hoje"
            />

            <SummaryCard
              icon={<Pill size={20} />}
              title="Medicamentos"
              value="4"
              description="Tomados hoje"
            />

          </div>

          {/* =====================================================
              ALERTA
          ===================================================== */}

          <div className="bg-[#e5f5f2] border border-[#c9e8e3] rounded-lg px-5 py-3 mb-5 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-8 h-8 rounded-full bg-[#087f73]/10 flex items-center justify-center">
                <Activity
                  size={17}
                  className="text-[#087f73]"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#087f73]">
                  Acompanhamento de saúde
                </p>

                <p className="text-xs text-slate-500">
                  Não existem alterações importantes registradas hoje.
                </p>
              </div>

            </div>

            <button className="text-slate-400 hover:text-slate-600">
              <X size={17} />
            </button>

          </div>

          {/* =====================================================
              ÁREA PRINCIPAL
          ===================================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">

            {/* ===================================================
                CALENDÁRIO
            =================================================== */}

            <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

              {/* Barra do calendário */}

              <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                <div className="flex items-center gap-2">

                  <button className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50">
                    <ChevronLeft size={17} />
                  </button>

                  <button className="h-9 px-4 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50">
                    Hoje
                  </button>

                  <button className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50">
                    <ChevronRight size={17} />
                  </button>

                  <span className="ml-2 text-sm font-semibold text-slate-700">
                    27 de Setembro – 03 de Outubro
                  </span>

                </div>

                <div className="flex items-center gap-2">

                  <div className="relative">

                    <Search
                      size={16}
                      className="absolute left-3 top-2.5 text-slate-400"
                    />

                    <input
                      placeholder="Buscar paciente"
                      className="w-full sm:w-[220px] h-9 rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#087f73] focus:ring-1 focus:ring-[#087f73]/20"
                    />

                  </div>

                  <button className="h-9 px-3 rounded-lg bg-[#087f73] text-white text-xs font-medium">
                    Semana
                  </button>

                  <button className="h-9 px-3 rounded-lg border border-slate-200 text-xs">
                    Dia
                  </button>

                </div>

              </div>

              {/* Dias */}

              <div className="grid grid-cols-7 border-b border-slate-200">

                {weekDays.map((day) => (

                  <div
                    key={`${day.day}-${day.date}`}
                    className={`
                      p-3 text-center
                      border-r border-slate-200
                      last:border-r-0
                      ${
                        day.current
                          ? "bg-[#eff9f7]"
                          : ""
                      }
                    `}
                  >

                    <p
                      className={`
                        text-[11px]
                        ${
                          day.current
                            ? "text-[#087f73] font-semibold"
                            : "text-slate-400"
                        }
                      `}
                    >
                      {day.day}
                    </p>

                    <p
                      className={`
                        text-sm font-semibold mt-1
                        ${
                          day.current
                            ? "text-[#087f73]"
                            : "text-slate-700"
                        }
                      `}
                    >
                      {day.date}
                    </p>

                  </div>

                ))}

              </div>

              {/* Grade */}

              <div className="overflow-x-auto">

                <div className="min-w-[900px] grid grid-cols-[60px_repeat(7,1fr)]">

                  {/* Horários */}

                  <div>

                    {hours.map((hour) => (

                      <div
                        key={hour}
                        className="h-14 border-b border-slate-100 flex items-start justify-end pr-2 pt-1"
                      >
                        <span className="text-[10px] text-slate-400">
                          {hour}
                        </span>
                      </div>

                    ))}

                  </div>

                  {/* Colunas */}

                  {weekDays.map((day, dayIndex) => (

                    <div
                      key={`${day.day}-${day.date}-column`}
                      className={`
                        relative border-r border-slate-200
                        ${
                          day.current
                            ? "bg-[#fbfefd]"
                            : ""
                        }
                      `}
                    >

                      {hours.map((hour) => (

                        <div
                          key={hour}
                          className="h-14 border-b border-dashed border-slate-100"
                        />

                      ))}

                      {/* Consulta João */}

                      {dayIndex === 5 && (

                        <AppointmentBlock
                          top="28px"
                          time="08:30 – 09:00"
                          patient="João da Silva"
                          type="Consulta médica"
                          color="green"
                        />

                      )}

                      {/* Consulta Maria */}

                      {dayIndex === 6 && (

                        <AppointmentBlock
                          top="168px"
                          time="10:00 – 10:30"
                          patient="Maria Oliveira"
                          type="Retorno"
                          color="yellow"
                        />

                      )}

                      {/* Consulta Carlos */}

                      {dayIndex === 4 && (

                        <AppointmentBlock
                          top="448px"
                          time="14:30 – 15:00"
                          patient="Carlos Santos"
                          type="Avaliação"
                          color="blue"
                        />

                      )}

                    </div>

                  ))}

                </div>

              </div>

            </section>

            {/* ===================================================
                PAINEL LATERAL
            =================================================== */}

            <aside className="space-y-4">

              {/* Próxima consulta */}

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

                <div className="flex items-center justify-between">

                  <h3 className="font-semibold text-slate-800">
                    Próxima consulta
                  </h3>

                  <Clock3
                    size={18}
                    className="text-[#087f73]"
                  />

                </div>

                <div className="mt-5">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-[#e5f5f2] flex items-center justify-center text-[#087f73]">
                      <User size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        Maria Oliveira
                      </p>

                      <p className="text-xs text-slate-400">
                        Retorno
                      </p>
                    </div>

                  </div>

                  <div className="mt-4 bg-[#f4f8f7] rounded-lg p-3">

                    <p className="text-xs text-slate-400">
                      Horário
                    </p>

                    <p className="text-sm font-semibold text-[#087f73] mt-1">
                      Hoje, 10:00
                    </p>

                  </div>

                </div>

              </div>

              {/* =================================================
                  SINAIS VITAIS
              ================================================= */}

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <div className="w-8 h-8 rounded-lg bg-[#e5f5f2] flex items-center justify-center">
                      <HeartPulse
                        size={17}
                        className="text-[#087f73]"
                      />
                    </div>

                    <h3 className="font-semibold text-sm">
                      Sinais vitais
                    </h3>

                  </div>

                  <button className="text-xs text-[#087f73] font-medium">
                    Ver todos
                  </button>

                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">

                  <Vital
                    label="Pressão"
                    value="120/80"
                    unit="mmHg"
                  />

                  <Vital
                    label="Temperatura"
                    value="36,5"
                    unit="°C"
                  />

                  <Vital
                    label="Frequência"
                    value="72"
                    unit="bpm"
                  />

                  <Vital
                    label="Saturação"
                    value="98"
                    unit="%"
                  />

                </div>

              </div>

              {/* =================================================
                  MEDICAMENTOS
              ================================================= */}

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <div className="w-8 h-8 rounded-lg bg-[#e5f5f2] flex items-center justify-center">
                      <Pill
                        size={17}
                        className="text-[#087f73]"
                      />
                    </div>

                    <h3 className="font-semibold text-sm">
                      Medicamentos
                    </h3>

                  </div>

                  <span className="text-xs text-slate-400">
                    Hoje
                  </span>

                </div>

                <div className="mt-4 space-y-3">

                  <Medicine
                    name="Losartana"
                    time="08:00"
                    taken
                  />

                  <Medicine
                    name="Metformina"
                    time="12:00"
                    taken
                  />

                  <Medicine
                    name="Omeprazol"
                    time="18:00"
                    taken={false}
                  />

                </div>

              </div>

              {/* =================================================
                  OBSERVAÇÕES
              ================================================= */}

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 rounded-lg bg-[#e5f5f2] flex items-center justify-center">
                    <FileText
                      size={17}
                      className="text-[#087f73]"
                    />
                  </div>

                  <h3 className="font-semibold text-sm">
                    Observações do turno
                  </h3>

                </div>

                <p className="text-xs text-slate-400 mt-3 leading-5">
                  Registre sintomas ou acontecimentos importantes,
                  como febre, dor de cabeça ou mal-estar.
                </p>

                <button
                  onClick={() => setShowObservationModal(true)}
                  className="w-full mt-4 border border-[#087f73] text-[#087f73] hover:bg-[#e5f5f2] rounded-lg h-9 text-xs font-medium transition"
                >
                  + Adicionar observação
                </button>

              </div>

            </aside>

          </div>

        </div>

      </main>

      {/* =========================================================
          MODAL - NOVA CONSULTA
      ========================================================= */}

      {showAppointmentModal && (

        <Modal
          title="Marcar consulta"
          onClose={() => setShowAppointmentModal(false)}
        >

          <div className="space-y-4">

            <Input
              label="Paciente"
              placeholder="Digite o nome do paciente"
            />

            <div className="grid grid-cols-2 gap-3">

              <Input
                label="Data"
                type="date"
              />

              <Input
                label="Horário"
                type="time"
              />

            </div>

            <Input
              label="Tipo de consulta"
              placeholder="Ex.: Consulta médica"
            />

            <div className="flex justify-end gap-2 pt-3">

              <button
                onClick={() => setShowAppointmentModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
              >
                Cancelar
              </button>

              <button className="px-4 py-2 rounded-lg bg-[#087f73] text-white text-sm">
                Confirmar consulta
              </button>

            </div>

          </div>

        </Modal>

      )}

      {/* =========================================================
          MODAL - OBSERVAÇÃO
      ========================================================= */}

      {showObservationModal && (

        <Modal
          title="Observação do turno"
          onClose={() => setShowObservationModal(false)}
        >

          <div>

            <label className="text-xs font-medium text-slate-600">
              Descrição
            </label>

            <textarea
              value={observation}
              onChange={(event) =>
                setObservation(event.target.value)
              }
              placeholder="Ex.: Paciente apresentou febre de 38,5°C e relatou dor de cabeça..."
              rows={6}
              className="w-full mt-2 rounded-lg border border-slate-200 p-3 text-sm resize-none outline-none focus:border-[#087f73] focus:ring-1 focus:ring-[#087f73]/20"
            />

            <div className="flex justify-end gap-2 mt-4">

              <button
                onClick={() => setShowObservationModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
              >
                Cancelar
              </button>

              <button
                onClick={() => {
                  setObservation("");
                  setShowObservationModal(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#087f73] text-white text-sm"
              >
                Salvar observação
              </button>

            </div>

          </div>

        </Modal>

      )}

    </div>
  );
}

/* =============================================================
   COMPONENTES
============================================================= */

function NavItem({
  label,
  active = false,
}: {
  label: string;
  active?: boolean;
}) {
  return (
    <button
      className={`
        h-full px-4 text-sm transition
        ${
          active
            ? "bg-white/10 text-white font-semibold border-b-2 border-white"
            : "text-teal-100 hover:text-white hover:bg-white/5"
        }
      `}
    >
      {label}
    </button>
  );
}

function MobileNavItem({
  label,
  active = false,
}: {
  label: string;
  active?: boolean;
}) {
  return (
    <button
      className={`
        text-left px-3 py-2.5 rounded-lg text-sm
        ${
          active
            ? "bg-[#e5f5f2] text-[#087f73] font-semibold"
            : "text-slate-600 hover:bg-slate-50"
        }
      `}
    >
      {label}
    </button>
  );
}

function SummaryCard({
  icon,
  title,
  value,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">

      <div className="flex items-start justify-between">

        <div className="w-9 h-9 rounded-lg bg-[#e5f5f2] flex items-center justify-center text-[#087f73]">
          {icon}
        </div>

        <span className="text-[10px] text-slate-400">
          {description}
        </span>

      </div>

      <div className="mt-3">

        <p className="text-2xl font-semibold text-slate-800">
          {value}
        </p>

        <p className="text-xs text-slate-500 mt-1">
          {title}
        </p>

      </div>

    </div>
  );
}

function AppointmentBlock({
  top,
  time,
  patient,
  type,
  color,
}: {
  top: string;
  time: string;
  patient: string;
  type: string;
  color: "green" | "yellow" | "blue";
}) {
  const styles = {
    green: {
      background: "bg-[#e2f4f0]",
      border: "border-[#087f73]",
      text: "text-[#087f73]",
    },

    yellow: {
      background: "bg-[#fff5df]",
      border: "border-[#e6a23c]",
      text: "text-[#a56a0c]",
    },

    blue: {
      background: "bg-[#eaf2fb]",
      border: "border-[#4b82b8]",
      text: "text-[#35658f]",
    },
  };

  const currentStyle = styles[color];

  return (
    <div
      className={`
        absolute
        left-1.5
        right-1.5
        rounded-lg
        border-l-4
        ${currentStyle.background}
        ${currentStyle.border}
        p-2.5
        shadow-sm
        cursor-pointer
        hover:shadow-md
        transition
      `}
      style={{ top }}
    >

      <p
        className={`text-[10px] font-semibold ${currentStyle.text}`}
      >
        {time}
      </p>

      <p className="text-xs font-semibold text-slate-700 mt-1">
        {patient}
      </p>

      <p className="text-[10px] text-slate-400 mt-0.5">
        {type}
      </p>

    </div>
  );
}

function Vital({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="bg-[#f7faf9] rounded-lg p-2.5">

      <p className="text-[10px] text-slate-400">
        {label}
      </p>

      <div className="flex items-baseline gap-1 mt-1">

        <span className="text-sm font-semibold text-slate-700">
          {value}
        </span>

        <span className="text-[9px] text-slate-400">
          {unit}
        </span>

      </div>

    </div>
  );
}

function Medicine({
  name,
  time,
  taken,
}: {
  name: string;
  time: string;
  taken: boolean;
}) {
  return (
    <div className="flex items-center justify-between">

      <div className="flex items-center gap-2">

        <div
          className={`
            w-7 h-7 rounded-full
            flex items-center justify-center
            ${
              taken
                ? "bg-[#e5f5f2] text-[#087f73]"
                : "bg-slate-100 text-slate-400"
            }
          `}
        >
          <Pill size={13} />
        </div>

        <div>

          <p className="text-xs font-medium text-slate-700">
            {name}
          </p>

          <p className="text-[10px] text-slate-400">
            {time}
          </p>

        </div>

      </div>

      <span
        className={`
          text-[9px] font-medium
          ${
            taken
              ? "text-[#087f73]"
              : "text-slate-400"
          }
        `}
      >
        {taken ? "Tomado" : "Pendente"}
      </span>

    </div>
  );
}

function Input({
  label,
  placeholder,
  type = "text",
}: {
  label: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>

      <label className="text-xs font-medium text-slate-600">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        className="w-full mt-1.5 h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#087f73] focus:ring-1 focus:ring-[#087f73]/20"
      />

    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">

          <h2 className="font-semibold text-slate-800">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={19} />
          </button>

        </div>

        <div className="p-5">
          {children}
        </div>

      </div>

    </div>
  );
}