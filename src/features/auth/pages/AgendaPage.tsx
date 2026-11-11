import { useMemo, useState } from "react";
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
  Check,
  Trash2,
  Pencil,
} from "lucide-react";
import Header from "@/components/Header";

type Appointment = {
  id: number;
  date: string;
  time: string;
  patient: string;
  type: string;
  status: "Confirmada" | "Pendente";
};

type Medicine = {
  id: number;
  date: string;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
};

type Vital = {
  pressure: string;
  temperature: string;
  heartRate: string;
  oxygen: string;
};

type Observation = {
  id: number;
  date: string;
  text: string;
};

const initialAppointments: Appointment[] = [
  {
    id: 1,
    date: "2026-10-02",
    time: "08:30",
    patient: "João da Silva",
    type: "Consulta médica",
    status: "Confirmada",
  },
  {
    id: 2,
    date: "2026-10-02",
    time: "10:00",
    patient: "Maria Oliveira",
    type: "Retorno",
    status: "Confirmada",
  },
  {
    id: 3,
    date: "2026-10-03",
    time: "14:30",
    patient: "Carlos Santos",
    type: "Avaliação",
    status: "Pendente",
  },
];

const initialMedicines: Medicine[] = [
  {
    id: 1,
    date: "2026-10-02",
    name: "Losartana",
    dosage: "50 mg",
    time: "08:00",
    taken: true,
  },
  {
    id: 2,
    date: "2026-10-02",
    name: "Metformina",
    dosage: "850 mg",
    time: "12:00",
    taken: true,
  },
  {
    id: 3,
    date: "2026-10-02",
    name: "Omeprazol",
    dosage: "20 mg",
    time: "18:00",
    taken: false,
  },
];

const initialObservations: Observation[] = [
  {
    id: 1,
    date: "2026-10-02",
    text: "Paciente apresentou leve dor de cabeça durante a manhã.",
  },
];

const vitals: Vital = {
  pressure: "120/80",
  temperature: "36,5",
  heartRate: "72",
  oxygen: "98",
};

const weekDays = [
  "Dom",
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
  "Sáb",
];

const monthNames = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function AgendaPage() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);

  const [medicines, setMedicines] =
    useState<Medicine[]>(initialMedicines);

  const [observations, setObservations] =
    useState<Observation[]>(initialObservations);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Controla separadamente o card de informações do dia.
  // selectedDate guarda a data selecionada, mas não deve abrir o card automaticamente.
  const [showDayModal, setShowDayModal] = useState(false);

  const [showAppointmentModal, setShowAppointmentModal] =
    useState(false);

  const [showMedicineModal, setShowMedicineModal] =
    useState(false);

  const [showObservationModal, setShowObservationModal] =
    useState(false);

  const [showVitalsModal, setShowVitalsModal] =
    useState(false);

  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);

  const [editingMedicine, setEditingMedicine] =
    useState<Medicine | null>(null);

  const [observation, setObservation] = useState("");

  /*
   * ============================================================
   * CALENDÁRIO
   * ============================================================
   */

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      currentYear,
      currentMonth,
      1
    ).getDay();

    const totalDays = new Date(
      currentYear,
      currentMonth + 1,
      0
    ).getDate();

    const previousMonthDays = new Date(
      currentYear,
      currentMonth,
      0
    ).getDate();

    const days: {
      date: number;
      month: number;
      year: number;
      currentMonth: boolean;
      iso: string;
    }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const date = previousMonthDays - i;

      const d = new Date(
        currentYear,
        currentMonth - 1,
        date
      );

      days.push({
        date,
        month: d.getMonth(),
        year: d.getFullYear(),
        currentMonth: false,
        iso: formatDate(d),
      });
    }

    for (let date = 1; date <= totalDays; date++) {
      const d = new Date(
        currentYear,
        currentMonth,
        date
      );

      days.push({
        date,
        month: currentMonth,
        year: currentYear,
        currentMonth: true,
        iso: formatDate(d),
      });
    }

    while (days.length < 42) {
      const nextDate = days.length - (firstDay + totalDays) + 1;

      const d = new Date(
        currentYear,
        currentMonth + 1,
        nextDate
      );

      days.push({
        date: d.getDate(),
        month: d.getMonth(),
        year: d.getFullYear(),
        currentMonth: false,
        iso: formatDate(d),
      });
    }

    return days;
  }, [currentMonth, currentYear]);

  function goPreviousMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((year) => year - 1);
    } else {
      setCurrentMonth((month) => month - 1);
    }
  }

  function goNextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((year) => year + 1);
    } else {
      setCurrentMonth((month) => month + 1);
    }
  }

  function goToday() {
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
  }

  /*
   * ============================================================
   * INFORMAÇÕES DO DIA
   * ============================================================
   */

  const selectedAppointments = appointments.filter(
    (appointment) => appointment.date === selectedDate
  );

  const selectedMedicines = medicines.filter(
    (medicine) => medicine.date === selectedDate
  );

  const selectedObservations = observations.filter(
    (item) => item.date === selectedDate
  );

  /*
   * ============================================================
   * NOVA CONSULTA
   * ============================================================
   */

  function saveAppointment(data: {
    date: string;
    patient: string;
    time: string;
    type: string;
    status: "Confirmada" | "Pendente";
  }) {
    if (!data.date) return;

    if (editingAppointment) {
      setAppointments((items) =>
        items.map((item) =>
          item.id === editingAppointment.id
            ? {
                ...item,
                date: data.date,
                patient: data.patient,
                time: data.time,
                type: data.type,
                status: data.status,
              }
            : item
        )
      );

      setEditingAppointment(null);
    } else {
      setAppointments((items) => [
        ...items,
        {
          id: Date.now(),
          date: data.date,
          patient: data.patient,
          time: data.time,
          type: data.type,
          status: data.status,
        },
      ]);
    }

    const [year, month] = data.date.split("-").map(Number);
    setCurrentYear(year);
    setCurrentMonth(month - 1);
    setSelectedDate(data.date);
    setShowAppointmentModal(false);
    setShowDayModal(false);
  }

  function deleteAppointment(id: number) {
    setAppointments((items) =>
      items.filter((item) => item.id !== id)
    );
  }

  /*
   * ============================================================
   * MEDICAMENTOS
   * ============================================================
   */

  function saveMedicine(data: {
    date: string;
    name: string;
    dosage: string;
    time: string;
  }) {
    if (!data.date) return;

    if (editingMedicine) {
      setMedicines((items) =>
        items.map((item) =>
          item.id === editingMedicine.id
            ? {
                ...item,
                date: data.date,
                name: data.name,
                dosage: data.dosage,
                time: data.time,
              }
            : item
        )
      );

      setEditingMedicine(null);
    } else {
      setMedicines((items) => [
        ...items,
        {
          id: Date.now(),
          date: data.date,
          name: data.name,
          dosage: data.dosage,
          time: data.time,
          taken: false,
        },
      ]);
    }

    const [year, month] = data.date.split("-").map(Number);
    setCurrentYear(year);
    setCurrentMonth(month - 1);
    setSelectedDate(data.date);
    setShowMedicineModal(false);
    setShowDayModal(false);
  }

  function toggleMedicine(id: number) {
    setMedicines((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, taken: !item.taken }
          : item
      )
    );
  }

  function deleteMedicine(id: number) {
    setMedicines((items) =>
      items.filter((item) => item.id !== id)
    );
  }

  /*
   * ============================================================
   * OBSERVAÇÕES
   * ============================================================
   */

  function saveObservation() {
    if (!selectedDate || !observation.trim()) return;

    setObservations((items) => [
      ...items,
      {
        id: Date.now(),
        date: selectedDate,
        text: observation,
      },
    ]);

    setObservation("");
    setShowObservationModal(false);
    setShowDayModal(false);
  }

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="min-h-screen bg-[#f4f8f7] text-[#334155]">

      {/* HEADER */}
        <Header/>
      {/* HEADER */}



      

      <main className="p-4 lg:p-6">

        <div className="max-w-[1500px] mx-auto">

          {/* TÍTULO */}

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
                Organize consultas, medicamentos e cuidados.
              </p>

            </div>

            <div className="flex gap-2">

              <button
                onClick={() => {
                  const date = selectedDate ?? formatDate(today);
                  setSelectedDate(date);
                  setShowDayModal(false);
                  setEditingAppointment(null);
                  setShowAppointmentModal(true);
                }}
                className="bg-[#087f73] hover:bg-[#066d63] text-white rounded-lg px-5 py-2.5 flex items-center gap-2 text-sm font-medium"
              >
                <Plus size={17} />
                Marcar consulta
              </button>

            </div>

          </div>

          {/* RESUMO */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

            <SummaryCard
              icon={<CalendarDays size={20} />}
              title="Consultas agendadas"
              value={String(appointments.length)}
              description="No período"
            />

            <SummaryCard
              icon={<Pill size={20} />}
              title="Medicamentos"
              value={String(medicines.length)}
              description="Cadastrados"
            />

            <SummaryCard
              icon={<HeartPulse size={20} />}
              title="Sinais vitais"
              value="4"
              description="Últimos registros"
            />

            <SummaryCard
              icon={<FileText size={20} />}
              title="Observações"
              value={String(observations.length)}
              description="Registradas"
            />

          </div>

          {/* CONTEÚDO */}

          <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">

            {/* CALENDÁRIO */}

            <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

              {/* CONTROLES */}

              <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                <div className="flex items-center gap-2">

                  <button
                    onClick={goPreviousMonth}
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    onClick={goToday}
                    className="h-9 px-4 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50"
                  >
                    Hoje
                  </button>

                  <button
                    onClick={goNextMonth}
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                  >
                    <ChevronRight size={17} />
                  </button>

                  <span className="ml-2 text-base font-semibold text-slate-700">
                    {monthNames[currentMonth]}{" "}
                    {currentYear}
                  </span>

                </div>

                <div className="relative">

                  <Search
                    size={16}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />

                  <input
                    placeholder="Buscar paciente"
                    className="w-full sm:w-[220px] h-9 rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#087f73]"
                  />

                </div>

              </div>

              {/* DIAS DA SEMANA */}

              <div className="grid grid-cols-7 border-b border-slate-200">

                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="p-3 text-center border-r border-slate-200 last:border-r-0"
                  >
                    <p className="text-[11px] text-slate-400 font-medium">
                      {day}
                    </p>
                  </div>
                ))}

              </div>

              {/* CALENDÁRIO */}

              <div className="grid grid-cols-7">

                {calendarDays.map((day) => {

                  const dayAppointments =
                    appointments.filter(
                      (item) =>
                        item.date === day.iso
                    );

                  const dayMedicines =
                    medicines.filter(
                      (item) =>
                        item.date === day.iso
                    );

                  const hasAppointment =
                    dayAppointments.length > 0;

                  const hasMedicine =
                    dayMedicines.length > 0;

                  const isToday =
                    day.iso === formatDate(today);

                  const isSelected =
                    selectedDate === day.iso;

                  return (
                    <button
                      key={day.iso}
                      onClick={() => {
                        setSelectedDate(day.iso);
                        setShowDayModal(true);
                      }}
                      className={`
                        relative min-h-[125px]
                        text-left p-2
                        border-r border-b border-slate-200
                        transition
                        hover:bg-[#f4f8f7]
                        ${
                          !day.currentMonth
                            ? "bg-slate-50/60"
                            : "bg-white"
                        }
                        ${
                          isSelected
                            ? "ring-2 ring-inset ring-[#087f73]"
                            : ""
                        }
                      `}
                    >

                      {/* NÚMERO */}

                      <div className="flex justify-between">

                        <span
                          className={`
                            w-7 h-7 rounded-full
                            flex items-center justify-center
                            text-xs font-semibold
                            ${
                              isToday
                                ? "bg-[#087f73] text-white"
                                : day.currentMonth
                                ? "text-slate-700"
                                : "text-slate-300"
                            }
                          `}
                        >
                          {day.date}
                        </span>

                        {(hasAppointment ||
                          hasMedicine) && (
                          <span className="text-[9px] text-[#087f73] font-medium">
                            {dayAppointments.length +
                              dayMedicines.length}{" "}
                            item(s)
                          </span>
                        )}

                      </div>

                      {/* CONSULTAS */}

                      <div className="mt-2 space-y-1">

                        {dayAppointments
                          .slice(0, 2)
                          .map((appointment) => (
                            <div
                              key={appointment.id}
                              className="rounded-md border border-[#087f73]/25 bg-[#e5f5f2] px-2 py-1"
                            >
                              <div className="flex items-center gap-1">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-[#087f73]"
                                />
                                <p className="text-[9px] font-semibold text-[#087f73]">
                                  {appointment.time}
                                </p>
                              </div>

                              <p className="text-[10px] font-medium text-slate-700 truncate">
                                {appointment.patient}
                              </p>
                            </div>
                          ))}

                        {/* MEDICAMENTOS */}

                        {dayMedicines
                          .slice(0, 2)
                          .map((medicine) => (
                            <div
                              key={medicine.id}
                              className="rounded-md border border-[#e6a23c]/35 bg-[#fff5df] px-2 py-1"
                            >
                              <div className="flex items-center gap-1">

                                <Pill
                                  size={10}
                                  className="text-[#a56a0c]"
                                />

                                <p className="text-[9px] font-medium text-[#a56a0c]">
                                  {medicine.time}
                                </p>

                              </div>

                              <p className="text-[10px] text-slate-700 truncate">
                                {medicine.name}
                              </p>

                            </div>
                          ))}

                      </div>

                    </button>
                  );
                })}

              </div>

              {/* LEGENDA */}

              <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap gap-5">

                <Legend
                  color="bg-[#087f73]"
                  label="Consulta"
                />

                <Legend
                  color="bg-[#e6a23c]"
                  label="Medicamento"
                />

                <Legend
                  color="bg-slate-300"
                  label="Dia sem registro"
                />

              </div>

            </section>

            {/* PAINEL LATERAL */}

            <aside className="space-y-4">

              {/* PRÓXIMA CONSULTA */}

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

                {appointments.length > 0 ? (

                  <div className="mt-5">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 rounded-full bg-[#e5f5f2] flex items-center justify-center text-[#087f73]">
                        <User size={18} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {appointments[0].patient}
                        </p>

                        <p className="text-xs text-slate-400">
                          {appointments[0].type}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 bg-[#f4f8f7] rounded-lg p-3">

                      <p className="text-xs text-slate-400">
                        Data e horário
                      </p>

                      <p className="text-sm font-semibold text-[#087f73] mt-1">
                        {formatDisplayDate(
                          appointments[0].date
                        )}{" "}
                        às {appointments[0].time}
                      </p>

                    </div>

                  </div>

                ) : (

                  <p className="text-sm text-slate-400 mt-4">
                    Nenhuma consulta agendada.
                  </p>

                )}

              </div>

              {/* SINAIS VITAIS */}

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

                  <button
                    onClick={() =>
                      setShowVitalsModal(true)
                    }
                    className="text-xs text-[#087f73] font-medium hover:underline"
                  >
                    Ver todos
                  </button>

                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">

                  <Vital
                    label="Pressão"
                    value={vitals.pressure}
                    unit="mmHg"
                  />

                  <Vital
                    label="Temperatura"
                    value={vitals.temperature}
                    unit="°C"
                  />

                  <Vital
                    label="Frequência"
                    value={vitals.heartRate}
                    unit="bpm"
                  />

                  <Vital
                    label="Saturação"
                    value={vitals.oxygen}
                    unit="%"
                  />

                </div>

              </div>

              {/* MEDICAMENTOS */}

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

                  <button
                    onClick={() => {
                      if (!selectedDate) {
                        setSelectedDate(
                          formatDate(today)
                        );
                      }

                      setShowDayModal(false);
                      setEditingMedicine(null);
                      setShowMedicineModal(true);
                    }}
                    className="text-[#087f73] text-xs font-medium"
                  >
                    + Adicionar
                  </button>

                </div>

                <div className="mt-4 space-y-3">

                  {medicines
                    .filter(
                      (medicine) =>
                        medicine.date ===
                        (selectedDate ??
                          formatDate(today))
                    )
                    .slice(0, 4)
                    .map((medicine) => (

                      <div
                        key={medicine.id}
                        className="flex items-center justify-between"
                      >

                        <div className="flex items-center gap-2">

                          <div
                            className={`
                              w-7 h-7 rounded-full
                              flex items-center justify-center
                              ${
                                medicine.taken
                                  ? "bg-[#e5f5f2] text-[#087f73]"
                                  : "bg-slate-100 text-slate-400"
                              }
                            `}
                          >
                            <Pill size={13} />
                          </div>

                          <div>

                            <p className="text-xs font-medium text-slate-700">
                              {medicine.name}
                            </p>

                            <p className="text-[10px] text-slate-400">
                              {medicine.time} •{" "}
                              {medicine.dosage}
                            </p>

                          </div>

                        </div>

                        <button
                          onClick={() =>
                            toggleMedicine(
                              medicine.id
                            )
                          }
                          className={`text-[9px] font-medium ${
                            medicine.taken
                              ? "text-[#087f73]"
                              : "text-slate-400"
                          }`}
                        >
                          {medicine.taken
                            ? "Tomado"
                            : "Pendente"}
                        </button>

                      </div>

                    ))}

                </div>

              </div>

              {/* OBSERVAÇÕES */}

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 rounded-lg bg-[#e5f5f2] flex items-center justify-center">
                    <FileText
                      size={17}
                      className="text-[#087f73]"
                    />
                  </div>

                  <h3 className="font-semibold text-sm">
                    Observações
                  </h3>

                </div>

                <p className="text-xs text-slate-400 mt-3 leading-5">
                  Registre sintomas ou acontecimentos
                  importantes do dia.
                </p>

                <button
                  onClick={() => {
                    if (!selectedDate) {
                      setSelectedDate(
                        formatDate(today)
                      );
                    }

                    setShowDayModal(false);
                    setShowObservationModal(true);
                  }}
                  className="w-full mt-4 border border-[#087f73] text-[#087f73] hover:bg-[#e5f5f2] rounded-lg h-9 text-xs font-medium"
                >
                  + Adicionar observação
                </button>

              </div>

            </aside>

          </div>

        </div>

      </main>

      {/* =========================================================
          CARD CENTRAL DO DIA
      ========================================================= */}

      {showDayModal && selectedDate && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">

              <div>

                <p className="text-xs text-[#087f73] font-semibold uppercase">
                  Informações do dia
                </p>

                <h2 className="text-xl font-semibold text-slate-800">
                  {formatDisplayDate(selectedDate)}
                </h2>

              </div>

              <button
                onClick={() => setShowDayModal(false)}
                className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center"
              >
                <X size={19} />
              </button>

            </div>

            <div className="p-6 space-y-6">

              {/* CONSULTAS */}

              <section>

                <div className="flex items-center justify-between mb-3">

                  <div className="flex items-center gap-2">

                    <CalendarDays
                      size={18}
                      className="text-[#087f73]"
                    />

                    <h3 className="font-semibold">
                      Consultas
                    </h3>

                  </div>

                  <button
                    onClick={() => {
                      setShowDayModal(false);
                      setEditingAppointment(null);
                      setShowAppointmentModal(true);
                    }}
                    className="text-xs text-[#087f73] font-medium"
                  >
                    + Adicionar
                  </button>

                </div>

                {selectedAppointments.length === 0 ? (

                  <EmptyState text="Nenhuma consulta neste dia." />

                ) : (

                  <div className="space-y-2">

                    {selectedAppointments.map(
                      (appointment) => (

                        <div
                          key={appointment.id}
                          className="border border-slate-200 rounded-xl p-4 flex items-center justify-between"
                        >

                          <div>

                            <p className="text-sm font-semibold">
                              {appointment.patient}
                            </p>

                            <p className="text-xs text-slate-400 mt-1">
                              {appointment.time} •{" "}
                              {appointment.type}
                            </p>

                            <span className="inline-block mt-2 text-[10px] bg-[#e5f5f2] text-[#087f73] px-2 py-1 rounded-full">
                              {appointment.status}
                            </span>

                          </div>

                          <div className="flex gap-1">

                            <button
                              onClick={() => {
                                setShowDayModal(false);
                                setEditingAppointment(
                                  appointment
                                );
                                setShowAppointmentModal(
                                  true
                                );
                              }}
                              className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              onClick={() =>
                                deleteAppointment(
                                  appointment.id
                                )
                              }
                              className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-red-400"
                            >
                              <Trash2 size={15} />
                            </button>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </section>

              {/* MEDICAMENTOS */}

              <section>

                <div className="flex items-center justify-between mb-3">

                  <div className="flex items-center gap-2">

                    <Pill
                      size={18}
                      className="text-[#e6a23c]"
                    />

                    <h3 className="font-semibold">
                      Medicamentos
                    </h3>

                  </div>

                  <button
                    onClick={() => {
                      setShowDayModal(false);
                      setEditingMedicine(null);
                      setShowMedicineModal(true);
                    }}
                    className="text-xs text-[#087f73] font-medium"
                  >
                    + Adicionar
                  </button>

                </div>

                {selectedMedicines.length === 0 ? (

                  <EmptyState text="Nenhum medicamento neste dia." />

                ) : (

                  <div className="space-y-2">

                    {selectedMedicines.map(
                      (medicine) => (

                        <div
                          key={medicine.id}
                          className="border border-slate-200 rounded-xl p-4 flex items-center justify-between"
                        >

                          <div className="flex items-center gap-3">

                            <div className="w-9 h-9 rounded-full bg-[#fff5df] flex items-center justify-center">
                              <Pill
                                size={16}
                                className="text-[#a56a0c]"
                              />
                            </div>

                            <div>

                              <p className="text-sm font-semibold">
                                {medicine.name}
                              </p>

                              <p className="text-xs text-slate-400">
                                {medicine.dosage} •{" "}
                                {medicine.time}
                              </p>

                            </div>

                          </div>

                          <div className="flex items-center gap-2">

                            <button
                              onClick={() =>
                                toggleMedicine(
                                  medicine.id
                                )
                              }
                              className={`text-[10px] px-2 py-1 rounded-full ${
                                medicine.taken
                                  ? "bg-[#e5f5f2] text-[#087f73]"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {medicine.taken
                                ? "Tomado"
                                : "Pendente"}
                            </button>

                            <button
                              onClick={() => {
                                setShowDayModal(false);
                                setEditingMedicine(
                                  medicine
                                );
                                setShowMedicineModal(
                                  true
                                );
                              }}
                              className="text-slate-400 hover:text-[#087f73]"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              onClick={() =>
                                deleteMedicine(
                                  medicine.id
                                )
                              }
                              className="text-red-400"
                            >
                              <Trash2 size={15} />
                            </button>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </section>

              {/* OBSERVAÇÕES */}

              <section>

                <div className="flex items-center justify-between mb-3">

                  <div className="flex items-center gap-2">

                    <FileText
                      size={18}
                      className="text-[#087f73]"
                    />

                    <h3 className="font-semibold">
                      Observações
                    </h3>

                  </div>

                  <button
                    onClick={() => {
                      setShowDayModal(false);
                      setShowObservationModal(true);
                    }}
                    className="text-xs text-[#087f73] font-medium"
                  >
                    + Adicionar
                  </button>

                </div>

                {selectedObservations.length === 0 ? (

                  <EmptyState text="Nenhuma observação registrada." />

                ) : (

                  selectedObservations.map(
                    (item) => (

                      <div
                        key={item.id}
                        className="bg-[#f4f8f7] rounded-xl p-4 text-sm text-slate-600"
                      >
                        {item.text}
                      </div>

                    )
                  )

                )}

              </section>

            </div>

          </div>

        </div>
      )}

      {/* =========================================================
          MODAL CONSULTA
      ========================================================= */}

      {showAppointmentModal && (

        <FormModal
          title={
            editingAppointment
              ? "Editar consulta"
              : "Marcar consulta"
          }
          onClose={() => {
            setShowAppointmentModal(false);
            setEditingAppointment(null);
            setShowDayModal(false);
          }}
        >

          <AppointmentForm
            appointment={editingAppointment}
            initialDate={selectedDate ?? formatDate(today)}
            onCancel={() => {
              setShowAppointmentModal(false);
              setEditingAppointment(null);
              setShowDayModal(false);
            }}
            onSave={saveAppointment}
          />

        </FormModal>
      )}

      {/* =========================================================
          MODAL MEDICAMENTO
      ========================================================= */}

      {showMedicineModal && (

        <FormModal
          title={
            editingMedicine
              ? "Editar medicamento"
              : "Adicionar medicamento"
          }
          onClose={() => {
            setShowMedicineModal(false);
            setEditingMedicine(null);
            setShowDayModal(false);
          }}
        >

          <MedicineForm
            medicine={editingMedicine}
            initialDate={editingMedicine?.date ?? selectedDate ?? formatDate(today)}
            onCancel={() => {
              setShowMedicineModal(false);
              setEditingMedicine(null);
              setShowDayModal(false);
            }}
            onSave={saveMedicine}
          />

        </FormModal>
      )}

      {/* =========================================================
          MODAL OBSERVAÇÃO
      ========================================================= */}

      {showObservationModal && (

        <FormModal
          title="Observação do dia"
          onClose={() => {
            setShowObservationModal(false);
            setShowDayModal(false);
          }}
        >

          <label className="text-xs font-medium text-slate-600">
            Descrição
          </label>

          <textarea
            value={observation}
            onChange={(event) =>
              setObservation(event.target.value)
            }
            placeholder="Ex.: Apresentou febre, dor de cabeça, mal-estar..."
            rows={6}
            className="w-full mt-2 rounded-lg border border-slate-200 p-3 text-sm resize-none outline-none focus:border-[#087f73]"
          />

          <div className="flex justify-end gap-2 mt-4">

            <button
              onClick={() => {
                setShowObservationModal(false);
                setShowDayModal(false);
              }}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
            >
              Cancelar
            </button>

            <button
              onClick={saveObservation}
              className="px-4 py-2 rounded-lg bg-[#087f73] text-white text-sm"
            >
              Salvar
            </button>

          </div>

        </FormModal>
      )}

      {/* =========================================================
          MODAL SINAIS VITAIS
      ========================================================= */}

      {showVitalsModal && (

        <FormModal
          title="Sinais vitais"
          onClose={() =>
            setShowVitalsModal(false)
          }
        >

          <div className="grid grid-cols-2 gap-4">

            <VitalLarge
              label="Pressão arterial"
              value={vitals.pressure}
              unit="mmHg"
            />

            <VitalLarge
              label="Temperatura"
              value={vitals.temperature}
              unit="°C"
            />

            <VitalLarge
              label="Frequência cardíaca"
              value={vitals.heartRate}
              unit="bpm"
            />

            <VitalLarge
              label="Saturação de oxigênio"
              value={vitals.oxygen}
              unit="%"
            />

          </div>

        </FormModal>
      )}

    </div>
  );
}

/* =============================================================
   FORMULÁRIO DE CONSULTA
============================================================= */

function AppointmentForm({
  appointment,
  initialDate,
  onCancel,
  onSave,
}: {
  appointment: Appointment | null;
  initialDate: string;
  onCancel: () => void;
  onSave: (data: {
    date: string;
    patient: string;
    time: string;
    type: string;
    status: "Confirmada" | "Pendente";
  }) => void;
}) {
  const [date, setDate] = useState(
    appointment?.date ?? initialDate
  );

  const [patient, setPatient] = useState(
    appointment?.patient ?? ""
  );

  const [time, setTime] = useState(
    appointment?.time ?? ""
  );

  const [type, setType] = useState(
    appointment?.type ?? ""
  );

  const [status, setStatus] = useState<"Confirmada" | "Pendente">(
    appointment?.status ?? "Confirmada"
  );

  return (
    <div className="space-y-4">

      <Input
        label="Dia da consulta"
        type="date"
        value={date}
        onChange={setDate}
      />

      <Input
        label="Paciente"
        value={patient}
        onChange={setPatient}
        placeholder="Nome do paciente"
      />

      <Input
        label="Horário"
        type="time"
        value={time}
        onChange={setTime}
      />

      <Input
        label="Tipo"
        value={type}
        onChange={setType}
        placeholder="Ex.: Consulta médica"
      />

      <div>
        <label className="text-xs font-medium text-slate-600">
          Status
        </label>

        <select
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as "Confirmada" | "Pendente")
          }
          className="w-full mt-1.5 h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#087f73] focus:ring-1 focus:ring-[#087f73]/20 bg-white"
        >
          <option value="Confirmada">Confirmada</option>
          <option value="Pendente">Pendente</option>
        </select>
      </div>

      <div className="flex justify-end gap-2 pt-3">

        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
        >
          Cancelar
        </button>

        <button
          onClick={() =>
            onSave({
              date,
              patient,
              time,
              type,
              status,
            })
          }
          disabled={!date || !patient || !time || !type}
          className="px-4 py-2 rounded-lg bg-[#087f73] text-white text-sm disabled:opacity-40"
        >
          {appointment ? "Salvar alterações" : "Marcar consulta"}
        </button>

      </div>

    </div>
  );
}

/* =============================================================
   FORMULÁRIO DE MEDICAMENTO
============================================================= */

function MedicineForm({
  medicine,
  initialDate,
  onCancel,
  onSave,
}: {
  medicine: Medicine | null;
  initialDate: string;
  onCancel: () => void;
  onSave: (data: {
    date: string;
    name: string;
    dosage: string;
    time: string;
  }) => void;
}) {
  const [date, setDate] = useState(
    medicine?.date ?? initialDate
  );

  const [name, setName] = useState(
    medicine?.name ?? ""
  );

  const [dosage, setDosage] = useState(
    medicine?.dosage ?? ""
  );

  const [time, setTime] = useState(
    medicine?.time ?? ""
  );

  return (
    <div className="space-y-4">

      <Input
        label="Data"
        type="date"
        value={date}
        onChange={setDate}
      />

      <Input
        label="Medicamento"
        value={name}
        onChange={setName}
        placeholder="Ex.: Losartana"
      />

      <Input
        label="Dosagem"
        value={dosage}
        onChange={setDosage}
        placeholder="Ex.: 50 mg"
      />

      <Input
        label="Horário"
        type="time"
        value={time}
        onChange={setTime}
      />

      <div className="flex justify-end gap-2 pt-3">

        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
        >
          Cancelar
        </button>

        <button
          onClick={() =>
            onSave({
              date,
              name,
              dosage,
              time,
            })
          }
          disabled={!date || !name || !dosage || !time}
          className="px-4 py-2 rounded-lg bg-[#087f73] text-white text-sm disabled:opacity-40"
        >
          {medicine ? "Salvar alterações" : "Salvar medicamento"}
        </button>

      </div>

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

function VitalLarge({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="bg-[#f4f8f7] rounded-xl p-4">

      <p className="text-xs text-slate-400">
        {label}
      </p>

      <div className="mt-2 flex items-baseline gap-1">

        <span className="text-2xl font-semibold text-[#087f73]">
          {value}
        </span>

        <span className="text-xs text-slate-400">
          {unit}
        </span>

      </div>

    </div>
  );
}

function Legend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">

      <span
        className={`w-2.5 h-2.5 rounded-full ${color}`}
      />

      <span className="text-xs text-slate-500">
        {label}
      </span>

    </div>
  );
}

function EmptyState({
  text,
}: {
  text: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
      {text}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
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
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full mt-1.5 h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#087f73] focus:ring-1 focus:ring-[#087f73]/20"
      />

    </div>
  );
}

function FormModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">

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

/* =============================================================
   FUNÇÕES AUXILIARES
============================================================= */

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: string) {
  const [year, month, day] =
    date.split("-");

  return `${day}/${month}/${year}`;
}