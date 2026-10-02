/**
 * VitalyDashboard v3 — layout do painel de referência, adaptado ao Vitaly.
 *
 * Estrutura (igual à imagem)
 * - Coluna lateral "Doses do dia" (como "Pacientes do dia"): ao clicar numa dose abre o cartão de detalhes
 *   com o botão de ação; no rodapé da coluna fica o bloco "Conheça a linha do cuidado".
 * - Faixa verde de aviso, barra de filtros, faixa com 4 indicadores grandes,
 *   4 cards com gráficos (pizza, rosca, rosca, relógio + barras) e gráfico de linha de largura total.
 * - Abaixo, mantive as funções do Vitaly no mesmo estilo: sinais vitais, consultas, IA e observações.
 *
 * Cores: troque em THEME (ex.: título azul #1565c0 para ficar idêntico ao original).
 * HEADER_OFFSET: altura do Header fixo (h-20 → pt-20). Se o Header for sticky/no fluxo, use ''.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
} from 'recharts';
import {
  Activity,
  Ban,
  CalendarDays,
  Check,
  Clock,
  Droplet,
  FileText,
  Minus,
  Plus,
  Sparkles,
  Stethoscope,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import { Footer } from '@/components/Footer';
import Header from '@/components/Header';

const HEADER_OFFSET = 'pt-20';

const THEME = {
  title: '#0e7168', // títulos dos cards e botões
  titleHover: '#0a5c53',
  taken: '#7cc7bd', // fatias / barras
  pending: '#a5d0f2',
  late: '#ffb74d',
  danger: '#e57373',
  ok: '#43a047',
};

// ---------------------------------------------------------------------------
// TIPOS E DADOS DE DEMONSTRAÇÃO
// ---------------------------------------------------------------------------

interface Dose {
  id: number;
  name: string;
  dosage: string;
  time: string; // 'HH:MM'
  tomorrow?: boolean;
  taken: boolean;
}
type DoseState = 'taken' | 'overdue' | 'soon' | 'scheduled';
interface Vital {
  id: string;
  label: string;
  display: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  range: string;
  trend: 'up' | 'down' | 'stable';
  icon: LucideIcon;
}
interface Appointment {
  day: number;
  month: number; // 0-indexed
  year: number;
  time: string;
  label: string;
}

const IS_DEMO = true;
const ALERT_BELOW = 80;

const ADHERENCE = [
  { day: 'Seg', rate: 88 },
  { day: 'Ter', rate: 75 },
  { day: 'Qua', rate: 100 },
  { day: 'Qui', rate: 100 },
  { day: 'Sex', rate: 85 },
  { day: 'Sáb', rate: 100 },
  { day: 'Dom', rate: 100 },
];

// Faixas gerais para adultos; ajustar conforme o paciente.
const VITALS: Vital[] = [
  { id: 'bp', label: 'Pressão arterial', display: '120/80', unit: 'mmHg', value: 120, min: 90, max: 129, range: 'sistólica 90–129', trend: 'stable', icon: Stethoscope },
  { id: 'hr', label: 'Frequência cardíaca', display: '72', unit: 'bpm', value: 72, min: 60, max: 100, range: '60–100', trend: 'down', icon: Activity },
  { id: 'gl', label: 'Glicemia em jejum', display: '98', unit: 'mg/dL', value: 98, min: 70, max: 99, range: '70–99', trend: 'up', icon: Droplet },
  { id: 'o2', label: 'Saturação de O₂', display: '98', unit: '%', value: 98, min: 95, max: 100, range: '95–100', trend: 'stable', icon: Wind },
  { id: 'temp', label: 'Temperatura', display: '36,5', unit: '°C', value: 36.5, min: 36, max: 37.5, range: '36–37,5', trend: 'stable', icon: Thermometer },
];

const APPOINTMENTS: Appointment[] = [
  { day: 18, month: 10, year: 2026, time: '09:00', label: 'Cardiologista' },
  { day: 25, month: 10, year: 2026, time: '14:30', label: 'Exame de rotina' },
];

const TREND = { up: TrendingUp, down: TrendingDown, stable: Minus };
const TREND_LABEL = { up: 'em alta', down: 'em queda', stable: 'estável' };
const STATE_LABEL: Record<DoseState, string> = { taken: 'Tomada', overdue: 'Atrasada', soon: 'Em breve', scheduled: 'Agendada' };
const STATE_DOT: Record<DoseState, string> = { taken: 'bg-emerald-500', overdue: 'bg-red-500', soon: 'bg-amber-400', scheduled: 'bg-slate-300' };

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7168]';

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const span = (min: number) =>
  min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;
const doseState = (d: Dose, nowMin: number): DoseState => {
  if (d.taken) return 'taken';
  if (d.tomorrow) return 'scheduled';
  const diff = toMin(d.time) - nowMin;
  return diff < 0 ? 'overdue' : diff <= 60 ? 'soon' : 'scheduled';
};
const byTime = (a: Dose, b: Dose) =>
  Number(!!a.tomorrow) - Number(!!b.tomorrow) || toMin(a.time) - toMin(b.time);
const vitalStatus = (v: Vital) => (v.value < v.min ? 'Abaixo' : v.value > v.max ? 'Acima' : 'Normal');
const greeting = (h: number) => (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite');
const periodOf = (t: string) => (toMin(t) < 720 ? 'Manhã' : toMin(t) < 1080 ? 'Tarde' : 'Noite');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------------------
// COMPONENTES DE APOIO
// ---------------------------------------------------------------------------

type Slice = { name: string; value: number; color: string };

function Card({
  title,
  action,
  children,
  className = '',
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col rounded-md border border-slate-200 bg-white ${className}`}>
      <header className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-[17px]" style={{ color: THEME.title }}>
          {title}
        </h2>
        {action}
      </header>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">{children}</div>
    </section>
  );
}

function Tag({ tone = 'neutral', children }: { tone?: 'neutral' | 'good' | 'warn'; children: React.ReactNode }) {
  const tones = { neutral: 'bg-slate-100 text-slate-600', good: 'bg-emerald-50 text-emerald-800', warn: 'bg-amber-50 text-amber-800' };
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

function Legend({ data }: { data: Slice[] }) {
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
      {data.map((d) => (
        <li key={d.name} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} aria-hidden />
          {d.name} <span className="tabular-nums text-slate-400">({d.value})</span>
        </li>
      ))}
    </ul>
  );
}

const RAD = Math.PI / 180;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pctLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  return (
    <text x={cx + r * Math.cos(-midAngle * RAD)} y={cy + r * Math.sin(-midAngle * RAD)} fill="#1f2937" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

/** Rosca (com número no centro) ou pizza cheia (sem `center`). */
function Chart({ data, center, caption }: { data: Slice[]; center?: string; caption?: string }) {
  const visible = data.filter((d) => d.value > 0);
  return (
    <>
      <div className="relative mx-auto h-48 w-48 max-w-full">
        {visible.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={visible}
                dataKey="value"
                nameKey="name"
                innerRadius={center ? '64%' : 0}
                outerRadius="100%"
                stroke="#fff"
                strokeWidth={2}
                isAnimationActive={false}
                label={center ? false : pctLabel}
                labelLine={false}
              >
                {visible.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full rounded-full border-[18px] border-slate-100" />
        )}
        {center && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-light tabular-nums text-slate-400">{center}</span>
            <span className="text-xs text-slate-400">{caption}</span>
          </div>
        )}
      </div>
      <Legend data={data} />
    </>
  );
}

function Ring({ pct, color, label, sub }: { pct: number; color: string; label: string; sub: string }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-11 w-11 shrink-0">
        <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="20" cy="20" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
          <circle cx="20" cy="20" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-slate-600 tabular-nums">{Math.round(pct)}%</span>
      </div>
      <div className="text-xs leading-tight">
        <p className="font-semibold text-slate-700">{label}</p>
        <p className="text-slate-400">{sub}</p>
      </div>
    </div>
  );
}

function Stat({ value, label, icon, tone = 'text-slate-600' }: { value: number; label: string; icon: React.ReactNode; tone?: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-6 text-center">
      <span className={`text-4xl font-bold tabular-nums ${tone}`}>{value}</span>
      <span className={`mt-1 text-sm ${tone === 'text-slate-600' ? 'text-slate-400' : tone}`}>{label}</span>
      <span className={`mt-3 ${tone === 'text-slate-600' ? 'text-slate-500' : tone}`}>{icon}</span>
    </div>
  );
}

const CheckCircle = () => (
  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-current">
    <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
  </span>
);

// ---------------------------------------------------------------------------
// TELA
// ---------------------------------------------------------------------------

export function VitalyDashboard() {
  const [userName] = useState('Dr. Otávio');
  const [patientName] = useState('Dona Maria Silva');

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const dayKey = now.toDateString();

  // Doses
  const [doses, setDoses] = useState<Dose[]>([
    { id: 1, name: 'Dipirona', dosage: '500 mg', time: '18:00', taken: false },
    { id: 2, name: 'Losartana', dosage: '50 mg', time: '20:00', taken: false },
    { id: 3, name: 'Omeprazol', dosage: '20 mg', time: '07:00', tomorrow: true, taken: false },
  ]);
  const items = useMemo(
    () => [...doses].sort(byTime).map((dose) => ({ dose, state: doseState(dose, nowMin) })),
    [doses, nowMin]
  );
  const total = items.length;
  const count = (s: DoseState[]) => items.filter((x) => s.includes(x.state)).length;
  const taken = count(['taken']);
  const overdue = count(['overdue']);
  const pending = count(['soon', 'scheduled']);
  const toggle = (id: number) => setDoses((p) => p.map((d) => (d.id === id ? { ...d, taken: !d.taken } : d)));
  const pct = (n: number) => (total ? (n / total) * 100 : 0);

  const next = items.find((x) => x.state !== 'taken');
  const nextInfo = !next
    ? { big: '—', sub: 'Todas as doses confirmadas', late: false }
    : next.dose.tomorrow
    ? { big: next.dose.time, sub: `Amanhã: ${next.dose.name} ${next.dose.dosage}`, late: false }
    : next.state === 'overdue'
    ? { big: span(nowMin - toMin(next.dose.time)), sub: `Atraso: ${next.dose.name} ${next.dose.dosage}`, late: true }
    : { big: span(toMin(next.dose.time) - nowMin), sub: `${next.dose.name} ${next.dose.dosage}, às ${next.dose.time}`, late: false };

  const statusData: Slice[] = [
    { name: 'Tomadas', value: taken, color: THEME.taken },
    { name: 'Pendentes', value: pending, color: THEME.pending },
    { name: 'Atrasadas', value: overdue, color: THEME.late },
  ];
  const periodData: Slice[] = (['Manhã', 'Tarde', 'Noite'] as const).map((p, i) => ({
    name: p,
    value: items.filter((x) => periodOf(x.dose.time) === p).length,
    color: [THEME.late, THEME.pending, THEME.taken][i],
  }));
  const outOfRange = VITALS.filter((v) => vitalStatus(v) !== 'Normal').length;
  const vitalsData: Slice[] = [
    { name: 'Na faixa', value: VITALS.length - outOfRange, color: THEME.taken },
    { name: 'Fora da faixa', value: outOfRange, color: THEME.late },
  ];

  // Consultas futuras
  const upcoming = useMemo(() => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return APPOINTMENTS.map((a) => ({ ...a, date: new Date(a.year, a.month, a.day) }))
      .filter((a) => a.date >= start)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey]);

  // Cartão de detalhes da dose (lista lateral)
  const [sel, setSel] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (sel === null) return;
    const onDown = (e: MouseEvent) => !listRef.current?.contains(e.target as Node) && setSel(null);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSel(null);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [sel]);

  // Observações
  const uid = useId();
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{ text: string; at: string }[]>([]);
  const saveNote = () => {
    const text = note.trim();
    if (!text) return;
    const at = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotes((p) => [{ text, at }, ...p]);
    setNote('');
  };

  // Modal
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', dosage: '', time: '', day: 'today' });
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    nameRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const addDose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.time) return;
    setDoses((p) => [
      ...p,
      { id: Date.now(), name: form.name.trim(), dosage: form.dosage.trim() || '1 cpr', time: form.time, tomorrow: form.day === 'tomorrow', taken: false },
    ]);
    setForm({ name: '', dosage: '', time: '', day: 'today' });
    setOpen(false);
  };

  const btn = `rounded px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors cursor-pointer ${FOCUS}`;
  const input = `w-full rounded border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 ${FOCUS}`;
  const label = 'mb-1 block text-sm font-medium text-slate-700';
  const dateLabel = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7f9] text-slate-700 antialiased">
      <Header />

      <div className={`flex flex-1 flex-col lg:flex-row ${HEADER_OFFSET}`}>
        {/* COLUNA LATERAL: doses do dia */}
        <aside className="relative z-20 flex w-full flex-col border-b border-slate-200 bg-white lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-5 py-5">
            <h2 className="text-xl text-slate-700">Doses do dia</h2>
            <button
              onClick={() => setOpen(true)}
              aria-label="Adicionar remédio"
              title="Adicionar remédio"
              className={`flex h-8 w-8 items-center justify-center rounded-full text-white cursor-pointer ${FOCUS}`}
              style={{ backgroundColor: THEME.title }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {items.length ? (
            <ul ref={listRef} className="border-t border-slate-200">
              {items.map(({ dose, state }) => (
                <li key={dose.id} className="relative border-b border-slate-200">
                  <button
                    onClick={() => setSel(sel === dose.id ? null : dose.id)}
                    aria-expanded={sel === dose.id}
                    className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50 cursor-pointer ${FOCUS} ${sel === dose.id ? 'bg-slate-50' : ''}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold tabular-nums" style={{ color: THEME.title }}>
                        {dose.time}
                        {dose.tomorrow ? ' (amanhã)' : ''}
                      </span>
                      <span className={`block truncate text-sm ${state === 'taken' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                        {dose.name} {dose.dosage}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-slate-400">
                      <span className={`h-2 w-2 rounded-full ${STATE_DOT[state]}`} aria-label={STATE_LABEL[state]} />
                      {state === 'taken' ? <Check className="h-4 w-4 text-emerald-600" aria-hidden /> : <CalendarDays className="h-4 w-4" aria-hidden />}
                    </span>
                  </button>

                  {sel === dose.id && (
                    <div className="border-t border-slate-200 bg-white p-4 text-sm shadow-lg lg:absolute lg:left-full lg:top-0 lg:z-30 lg:w-72 lg:border lg:border-t-0">
                      <p>Status: <strong className="font-semibold">{STATE_LABEL[state]}</strong></p>
                      <p>Horário: <strong className="font-semibold">{dose.time}{dose.tomorrow ? ' (amanhã)' : ''}</strong></p>
                      <p>Dosagem: <strong className="font-semibold">{dose.dosage}</strong></p>
                      <p>Paciente: <strong className="font-semibold">{patientName}</strong></p>
                      <button
                        onClick={() => {
                          toggle(dose.id);
                          setSel(null);
                        }}
                        className={`${btn} mt-3 w-full`}
                        style={{ backgroundColor: dose.taken ? '#64748b' : THEME.title }}
                      >
                        {dose.taken ? 'Desfazer' : 'Marcar como tomada'}
                      </button>
                      <p className="mt-3 text-[11px] text-slate-500">*Cadastrada por {userName}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-slate-200 px-5 py-6 text-sm text-slate-500">Nenhuma dose cadastrada hoje.</p>
          )}

          <div className="mt-auto px-5 py-6">
            <h3 className="text-xl font-bold text-slate-700">Conheça a linha do cuidado</h3>
            <p className="mt-2 text-sm text-slate-600">Clique em uma dose acima e confirme o horário assim que o medicamento for administrado.</p>
            <div className="mt-5 flex justify-center">
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50">
                <Stethoscope className="h-12 w-12" style={{ color: THEME.title }} aria-hidden />
              </span>
            </div>
          </div>
        </aside>

        {/* CONTEÚDO */}
        <main className="min-w-0 flex-1">
          <div className="space-y-4 p-4 sm:p-6">
            {/* Faixa de aviso */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-md bg-[#e4f3e8] px-4 py-4 text-center text-[#1b5e3a]">
              <p className="font-medium">
                {greeting(now.getHours())}, {userName}. Você acompanha {patientName}: {plural(pending + overdue, 'dose pendente', 'doses pendentes')} hoje.
              </p>
              <button onClick={() => setOpen(true)} className={`${btn} !normal-case !tracking-normal !text-sm`} style={{ backgroundColor: THEME.title }}>
                Adicionar remédio
              </button>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 bg-white px-4 py-3">
              <p className="text-sm capitalize text-slate-600">
                {dateLabel} {IS_DEMO && <Tag>Dados de demonstração</Tag>}
              </p>
              <div className="flex items-center gap-3 text-sm">
                <label htmlFor={`${uid}-pac`} className="text-slate-600">Paciente</label>
                <select id={`${uid}-pac`} className={`w-56 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm ${FOCUS}`} defaultValue={patientName}>
                  <option>{patientName}</option>
                </select>
              </div>
            </div>

            {/* Indicadores */}
            <section aria-label="Indicadores de hoje" className="grid grid-cols-2 divide-x divide-y divide-slate-200 rounded-md border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0">
              <Stat value={total} label="Doses agendadas" icon={<CalendarDays className="h-5 w-5" aria-hidden />} />
              <Stat value={pending} label="Doses pendentes" icon={<Clock className="h-5 w-5" aria-hidden />} />
              <Stat value={taken} label="Doses tomadas" tone="text-[#43a047]" icon={<CheckCircle />} />
              <Stat value={overdue} label="Doses atrasadas" tone={overdue ? 'text-red-600' : 'text-slate-600'} icon={<Ban className="h-5 w-5" aria-hidden />} />
            </section>

            {/* Cards com gráficos */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card title="Doses de hoje">
                <Chart data={statusData} />
                <div className="mt-auto flex items-center justify-center gap-4 pt-5">
                  <Ring pct={pct(taken)} color="#2196f3" label="Tomadas" sub={`Total: ${taken}`} />
                  <span className="h-10 w-px bg-slate-200" aria-hidden />
                  <Ring pct={pct(pending + overdue)} color="#9575cd" label="A tomar" sub={`Total: ${pending + overdue}`} />
                </div>
              </Card>

              <Card title="Doses por período">
                <Chart data={periodData} center={String(total)} caption="Doses" />
              </Card>

              <Card title="Sinais vitais">
                <Chart data={vitalsData} center={String(VITALS.length)} caption="Sinais" />
              </Card>

              <Card title="Próxima dose">
                <p className={`flex items-center justify-center gap-2 text-3xl font-semibold italic ${nextInfo.late ? 'text-red-600' : 'text-slate-600'}`}>
                  <Clock className="h-7 w-7" aria-hidden />
                  {nextInfo.big}
                </p>
                <p className="mt-1 text-center text-xs text-slate-500">{nextInfo.sub}</p>
                <h3 className="mb-2 mt-5 text-[17px]" style={{ color: THEME.title }}>Adesão por dia</h3>
                <div className="relative min-h-36 flex-1">
                  <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ADHERENCE} margin={{ top: 14, right: 0, left: 0, bottom: 0 }}>
                        <ReferenceLine y={100} stroke="#cbd5e1" strokeDasharray="3 3" label={{ value: '100%', position: 'insideTopLeft', fontSize: 10, fill: '#94a3b8' }} />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip cursor={false} contentStyle={{ fontSize: 12 }} formatter={(v) => [`${v}%`, 'Adesão']} />
                        <Bar dataKey="rate" radius={[2, 2, 0, 0]}>
                          {ADHERENCE.map((d) => (
                            <Cell key={d.day} fill={d.rate < ALERT_BELOW ? THEME.late : THEME.taken} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </Card>
            </div>

            {/* Evolução (largura total) */}
            <Card title="Evolução da adesão no período">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ADHERENCE} margin={{ top: 12, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#eef2f6" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} unit="%" />
                    <Tooltip contentStyle={{ borderRadius: 6, fontSize: 12 }} formatter={(v) => [`${v}%`, 'Adesão']} />
                    <Line type="monotone" dataKey="rate" stroke={THEME.title} strokeWidth={2} dot={{ r: 4, fill: '#fff', stroke: THEME.title, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Sinais vitais + consultas */}
            <div className="grid gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-8" title="Sinais vitais" action={<Tag tone={outOfRange ? 'warn' : 'good'}>{outOfRange ? `${outOfRange} fora da faixa` : 'Todos na faixa'}</Tag>}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[34rem] text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-xs text-slate-400">
                        <th className="py-2 font-medium">Sinal</th>
                        <th className="py-2 font-medium">Valor</th>
                        <th className="py-2 font-medium">Referência</th>
                        <th className="py-2 font-medium">Situação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {VITALS.map((v) => {
                        const status = vitalStatus(v);
                        const T = TREND[v.trend];
                        return (
                          <tr key={v.id}>
                            <td className="py-3">
                              <span className="flex items-center gap-2 font-medium">
                                <v.icon className="h-4 w-4 text-slate-400" aria-hidden />
                                {v.label}
                              </span>
                            </td>
                            <td className="py-3 tabular-nums">
                              <span className="inline-flex items-center gap-1.5 font-semibold">
                                {v.display} <span className="text-xs font-normal text-slate-400">{v.unit}</span>
                                <T className="h-3.5 w-3.5 text-slate-400" aria-label={TREND_LABEL[v.trend]} />
                              </span>
                            </td>
                            <td className="py-3 text-xs text-slate-500">{v.range} {v.unit}</td>
                            <td className="py-3">
                              <Tag tone={status === 'Normal' ? 'good' : 'warn'}>{status === 'Normal' ? 'Normal' : `${status} da faixa`}</Tag>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-slate-500">Faixas gerais para adultos; ajuste conforme o paciente.</p>
              </Card>

              <Card className="lg:col-span-4" title="Próximas consultas" action={<Tag>{upcoming.length} agendada(s)</Tag>}>
                {upcoming.length ? (
                  <ul className="divide-y divide-slate-100">
                    {upcoming.map((a) => (
                      <li key={`${a.year}-${a.month}-${a.day}`} className="flex items-center gap-3 py-3 first:pt-0">
                        <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded border border-slate-200 text-center leading-none">
                          <span className="text-lg font-bold tabular-nums">{a.day}</span>
                          <span className="text-[10px] uppercase text-slate-400">{a.date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                        </span>
                        <div>
                          <p className="text-sm font-medium">{a.label}</p>
                          <p className="text-xs tabular-nums text-slate-500">às {a.time}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">Nenhuma consulta futura agendada.</p>
                )}
              </Card>
            </div>

            {/* IA + observações */}
            <div className="grid gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-5" title="Insights da IA Vitaly" action={<Sparkles className="h-4 w-4" style={{ color: THEME.title }} aria-hidden />}>
                <p className="text-sm leading-relaxed">A pressão arterial ficou estável durante a última semana, após o ajuste da medicação diurna.</p>
                <div className="mt-4 rounded border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-[#0a5c53]">
                  <strong className="font-semibold">Sugestão:</strong> manter a posologia atual e agendar retorno preventivo em 30 dias.
                </div>
                <p className="mt-auto pt-4 text-xs text-slate-500">Sugestão gerada automaticamente. Não substitui a avaliação clínica.</p>
              </Card>

              <Card className="lg:col-span-7" title="Observações do turno" action={<FileText className="h-4 w-4" style={{ color: THEME.title }} aria-hidden />}>
                <label htmlFor={`${uid}-note`} className="sr-only">Nova observação</label>
                <textarea
                  id={`${uid}-note`}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Registre mudanças de comportamento, apetite ou queixas do paciente"
                  className={`min-h-24 w-full flex-1 resize-none rounded border border-slate-300 p-3 text-sm placeholder:text-slate-400 ${FOCUS}`}
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="truncate text-xs text-slate-500">
                    {notes[0] ? `Última anotação às ${notes[0].at}: ${notes[0].text}` : 'Nenhuma anotação neste turno.'}
                  </p>
                  <button onClick={saveNote} disabled={!note.trim()} className={`${btn} shrink-0 disabled:cursor-not-allowed disabled:opacity-40`} style={{ backgroundColor: THEME.title }}>
                    Salvar anotação
                  </button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Se o Footer tiver bg próprio, remova-o de dentro do componente */}
      <div className="bg-[#0a5c53] text-emerald-50">
        <Footer />
      </div>

      {/* Modal: adicionar remédio */}
      {open && (
        <div onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} className="w-full max-w-md rounded-md bg-white p-6 shadow-xl">
            <h2 id={`${uid}-t`} className="mb-4 text-lg font-semibold" style={{ color: THEME.title }}>Adicionar remédio</h2>
            <form onSubmit={addDose} className="space-y-4">
              <div>
                <label htmlFor={`${uid}-n`} className={label}>Nome do medicamento</label>
                <input id={`${uid}-n`} ref={nameRef} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Paracetamol" className={input} />
              </div>
              <div>
                <label htmlFor={`${uid}-d`} className={label}>Dosagem</label>
                <input id={`${uid}-d`} value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="Ex.: 750 mg" className={input} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${uid}-h`} className={label}>Horário</label>
                  <input id={`${uid}-h`} type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className={input} />
                </div>
                <div>
                  <label htmlFor={`${uid}-w`} className={label}>Dia</label>
                  <select id={`${uid}-w`} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} className={input}>
                    <option value="today">Hoje</option>
                    <option value="tomorrow">Amanhã</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className={`rounded px-4 py-2 text-xs font-bold uppercase tracking-wide text-slate-600 hover:bg-slate-100 cursor-pointer ${FOCUS}`}>
                  Cancelar
                </button>
                <button type="submit" className={btn} style={{ backgroundColor: THEME.title }}>
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}