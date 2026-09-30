/**
 * VitalyDashboard v2 (substitui a versão anterior).
 *
 * Decisões de layout
 * - Sem sidebar: o Header já tem a navegação (Prontuários, IA, Prescrições...), então os ícones duplicavam.
 * - Conteúdo em linhas de 2 painéis com altura igual. Cada painel preenche a linha (sem "buracos"):
 *   listas se distribuem, gráficos crescem e rodapés ficam ancorados na base.
 *
 * Ajustes fora deste arquivo
 * - Fonte (opcional): <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet" />
 * - Header sticky precisa de fundo opaco (ex.: `bg-white`), senão o conteúdo aparece por baixo dele ao rolar.
 * - Footer: se tiver `bg-*` próprio, remova; a cor vem do wrapper abaixo.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Pill,
  Activity,
  CalendarDays,
  Clock,
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Droplet,
  Wind,
  Thermometer,
  Stethoscope,
  Sparkles,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { Footer } from '@/components/Footer';
import Header from '@/components/Header';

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

const STATE: Record<DoseState, { label: string; dot: string; chip: string; bar: string }> = {
  taken: { label: 'Tomada', dot: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-800', bar: 'bg-[#0a5c53]' },
  overdue: { label: 'Atrasada', dot: 'bg-red-500 motion-safe:animate-pulse', chip: 'bg-red-50 text-red-700', bar: 'bg-red-500' },
  soon: { label: 'Em breve', dot: 'bg-amber-400', chip: 'bg-amber-50 text-amber-800', bar: 'bg-slate-400' },
  scheduled: { label: 'Agendada', dot: 'bg-slate-300', chip: 'bg-slate-100 text-slate-600', bar: 'bg-slate-400' },
};

// Espaço reservado para o Header quando ele é `fixed` (fica por cima do conteúdo).
// Use a mesma altura do Header: h-16 → pt-16, h-20 → pt-20, h-24 → pt-24.
// Se o Header for `sticky` ou estiver no fluxo normal, troque por ''.
const HEADER_OFFSET = 'pt-20';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147d72]';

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
const initials = (name: string) =>
  name.split(' ').filter((_, i, a) => i === 1 || i === a.length - 1).map((p) => p[0]).join('');

// ---------------------------------------------------------------------------
// COMPONENTES DE APOIO
// ---------------------------------------------------------------------------

function Panel({
  icon: I,
  title,
  badge,
  children,
  className = '',
}: {
  icon: LucideIcon;
  title: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col rounded-2xl border border-slate-200 bg-white ${className}`}>
      <header className="flex items-center justify-between gap-3 px-6 pt-5 pb-4">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <I className="h-[18px] w-[18px] text-[#147d72]" aria-hidden />
          {title}
        </h2>
        {badge}
      </header>
      <div className="flex flex-1 flex-col px-6 pb-6">{children}</div>
    </section>
  );
}

function Tag({ tone = 'neutral', children }: { tone?: 'neutral' | 'good' | 'warn'; children: React.ReactNode }) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-600',
    good: 'bg-emerald-50 text-emerald-800',
    warn: 'bg-amber-50 text-amber-800',
  };
  return <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

function Dot(props: { cx?: number; cy?: number; payload?: { rate: number } }) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null || !payload) return null;
  return (
    <circle cx={cx} cy={cy} r={5} fill={payload.rate < ALERT_BELOW ? '#d97706' : '#147d72'} stroke="#fff" strokeWidth={2} />
  );
}

// ---------------------------------------------------------------------------
// TELA
// ---------------------------------------------------------------------------

export function VitalyDashboard() {
  const [userName] = useState('Dra. Ana');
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
  const next = items.find((x) => x.state !== 'taken');
  const count = (s: DoseState[]) => items.filter((x) => s.includes(x.state)).length;
  const taken = count(['taken']);
  const overdue = count(['overdue']);
  const upcomingDoses = count(['soon', 'scheduled']);
  const toggle = (id: number) => setDoses((p) => p.map((d) => (d.id === id ? { ...d, taken: !d.taken } : d)));

  const nextText = next
    ? next.dose.tomorrow
      ? `Amanhã às ${next.dose.time}`
      : next.state === 'overdue'
      ? `Atrasada há ${span(nowMin - toMin(next.dose.time))} (era às ${next.dose.time})`
      : `Às ${next.dose.time}, em ${span(toMin(next.dose.time) - nowMin)}`
    : '';

  const avg = Math.round(ADHERENCE.reduce((s, d) => s + d.rate, 0) / ADHERENCE.length);
  const outOfRange = VITALS.filter((v) => vitalStatus(v) !== 'Normal').length;

  // Consultas e calendário
  const upcoming = useMemo(() => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return APPOINTMENTS.map((a) => ({ ...a, date: new Date(a.year, a.month, a.day) }))
      .filter((a) => a.date >= start)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey]);

  const [view, setView] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const cells = useMemo(() => {
    const y = view.getFullYear();
    const m = view.getMonth();
    const blanks: null[] = Array.from({ length: new Date(y, m, 1).getDay() }, () => null);
    return [...blanks, ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)];
  }, [view]);
  const shift = (n: number) => setView((d) => new Date(d.getFullYear(), d.getMonth() + n, 1));
  const monthLabel = (() => {
    const s = view.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
    return s.charAt(0).toUpperCase() + s.slice(1);
  })();

  // Observações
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
  const uid = useId();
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
  const input = `w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 ${FOCUS}`;
  const label = 'mb-1 block text-sm font-medium text-slate-700';

  return (
    <div
      className="flex min-h-screen flex-col bg-[#f4f7fa] text-slate-900 antialiased"
      style={{ fontFamily: "'Figtree', ui-sans-serif, system-ui, sans-serif" }}
    >
      <Header />

      <main className={`flex-1 ${HEADER_OFFSET}`}>
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-8">
          {/* Saudação e paciente */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {greeting(now.getHours())}, {userName}
            </h1>
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-[#0a5c53]">
                {initials(patientName)}
              </span>
              <div>
                <p className="font-semibold leading-tight">{patientName}</p>
                <p className="flex flex-wrap gap-x-3 text-sm text-slate-500">
                  <span>78 anos</span>
                  <span>Prontuário nº 8492</span>
                  <span>
                    Responsável: <strong className="font-semibold text-slate-700">{userName}</strong>
                  </span>
                </p>
              </div>
              {IS_DEMO && <Tag>Dados de demonstração</Tag>}
            </div>
          </div>

          {/* HERO: próxima dose + indicadores */}
          <section aria-labelledby="next-dose" className="grid overflow-hidden rounded-3xl bg-[#0a5c53] text-white lg:grid-cols-[1fr_17rem]">
            <div className="flex flex-col justify-center gap-6 p-7 sm:p-9">
              {next ? (
                <>
                  <div>
                    <p id="next-dose" className="text-sm text-emerald-100">Próxima dose</p>
                    <p className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">
                      {next.dose.name} <span className="text-2xl font-medium text-emerald-100/90 sm:text-3xl">{next.dose.dosage}</span>
                    </p>
                    <p className={`mt-3 inline-flex items-center gap-1.5 text-base ${next.state === 'overdue' ? 'font-semibold text-amber-200' : 'text-emerald-50'}`}>
                      <Clock className="h-4 w-4" aria-hidden />
                      {nextText}
                    </p>
                  </div>
                  <button
                    onClick={() => toggle(next.dose.id)}
                    className={`inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0a5c53] transition-colors hover:bg-emerald-50 cursor-pointer ${FOCUS}`}
                  >
                    <Check className="h-4 w-4" aria-hidden />
                    Marcar como tomada
                  </button>
                </>
              ) : (
                <div>
                  <p id="next-dose" className="text-3xl font-bold">Todas as doses foram confirmadas</p>
                  <p className="mt-2 text-emerald-100">Nenhuma dose pendente. Adicione um remédio na linha do cuidado para cadastrar outra.</p>
                </div>
              )}
            </div>
            <dl className="grid grid-cols-3 divide-x divide-white/15 bg-black/10 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
              {[
                { l: 'Doses pendentes', v: String(overdue + upcomingDoses) },
                { l: 'Atrasadas', v: String(overdue) },
                { l: 'Adesão da semana', v: `${avg}%` },
              ].map((s) => (
                <div key={s.l} className="flex flex-col justify-center px-5 py-5 lg:px-7">
                  <dt className="order-2 text-sm text-emerald-100">{s.l}</dt>
                  <dd className="order-1 text-3xl font-bold tabular-nums">{s.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Linha 1: linha do cuidado | sinais vitais */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel
              className="lg:col-span-7"
              icon={Clock}
              title="Linha do cuidado"
              badge={
                <button
                  onClick={() => setOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-[#0a5c53] transition-colors hover:bg-emerald-100 cursor-pointer ${FOCUS}`}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Adicionar remédio
                </button>
              }
            >
              <ol className="relative space-y-3 before:absolute before:bottom-2 before:left-[4.875rem] before:top-2 before:w-px before:bg-slate-200">
                {items.map(({ dose, state }) => (
                  <li key={dose.id} className="relative flex items-center gap-4">
                    <div className="w-14 shrink-0 text-right">
                      <p className="text-base font-bold tabular-nums">{dose.time}</p>
                      {dose.tomorrow && <p className="text-xs text-slate-500">Amanhã</p>}
                    </div>
                    <span className={`relative z-10 h-3 w-3 shrink-0 rounded-full ring-4 ring-white ${STATE[state].dot}`} aria-hidden />
                    <div
                      className={`flex flex-1 items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                        state === 'overdue' ? 'border-red-200 bg-red-50/50' : 'border-slate-200 bg-slate-50/60'
                      } ${state === 'taken' ? 'opacity-70' : ''}`}
                    >
                      <div className="min-w-0">
                        <p className={`truncate text-sm font-semibold ${state === 'taken' ? 'text-slate-500 line-through' : ''}`}>
                          {dose.name} <span className="font-normal text-slate-500">{dose.dosage}</span>
                        </p>
                        <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-xs font-medium ${STATE[state].chip}`}>
                          {STATE[state].label}
                        </span>
                      </div>
                      <button
                        onClick={() => toggle(dose.id)}
                        aria-pressed={dose.taken}
                        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${FOCUS} ${
                          dose.taken
                            ? 'border border-emerald-200 bg-white text-[#0a5c53] hover:bg-emerald-50'
                            : 'bg-[#0a5c53] text-white hover:bg-[#0d6d62]'
                        }`}
                      >
                        {dose.taken ? 'Tomada ✓' : 'Marcar como tomada'}
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Progresso do dia, ancorado na base do painel */}
              <div className="mt-auto pt-6">
                <div className="mb-2 flex items-baseline justify-between text-sm">
                  <span className="font-semibold">Progresso de hoje</span>
                  <span className="tabular-nums text-slate-500">{taken} de {items.length} tomadas</span>
                </div>
                <div
                  role="img"
                  aria-label={`${taken} tomadas, ${upcomingDoses} agendadas, ${overdue} atrasadas`}
                  className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-slate-100"
                >
                  {[
                    { n: taken, c: STATE.taken.bar },
                    { n: upcomingDoses, c: STATE.scheduled.bar },
                    { n: overdue, c: STATE.overdue.bar },
                  ].map((s, i) => s.n > 0 && <div key={i} className={s.c} style={{ width: `${(s.n / items.length) * 100}%` }} />)}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#0a5c53]" />Tomadas {taken}</span>
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-slate-400" />Agendadas {upcomingDoses}</span>
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-red-500" />Atrasadas {overdue}</span>
                </div>
              </div>
            </Panel>

            <Panel
              className="lg:col-span-5"
              icon={Activity}
              title="Sinais vitais"
              badge={<Tag tone={outOfRange ? 'warn' : 'good'}>{outOfRange ? `${outOfRange} fora da faixa` : 'Todos na faixa'}</Tag>}
            >
              <ul className="flex flex-1 flex-col justify-between divide-y divide-slate-100">
                {VITALS.map((v) => {
                  const status = vitalStatus(v);
                  const T = TREND[v.trend];
                  return (
                    <li key={v.id} className="flex items-center gap-3 py-3 first:pt-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <v.icon className="h-4 w-4 text-slate-600" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{v.label}</p>
                        <p className="text-xs text-slate-500">Referência {v.range} {v.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="flex items-center justify-end gap-1.5 text-sm font-bold tabular-nums">
                          {v.display} <span className="text-xs font-normal text-slate-500">{v.unit}</span>
                          <T className="h-3.5 w-3.5 text-slate-400" aria-label={TREND_LABEL[v.trend]} />
                        </p>
                        <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-xs font-medium ${status === 'Normal' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                          {status === 'Normal' ? 'Normal' : `${status} da faixa`}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-slate-500">Faixas gerais para adultos; ajuste conforme o paciente.</p>
            </Panel>
          </div>

          {/* Linha 2: adesão | agenda */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel className="lg:col-span-7" icon={TrendingUp} title="Evolução da adesão" badge={<Tag>Últimos 7 dias</Tag>}>
              <div className="relative min-h-64 flex-1">
                <div className="absolute inset-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={ADHERENCE} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#eef2f6" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis domain={[0, 100]} ticks={[0, 50, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} unit="%" />
                      <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} formatter={(v) => [`${v}%`, 'Adesão']} />
                      <Line type="monotone" dataKey="rate" stroke="#147d72" strokeWidth={2.5} dot={<Dot />} activeDot={{ r: 7 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" aria-hidden />
                Dias abaixo de {ALERT_BELOW}% aparecem em âmbar
              </p>
            </Panel>

            <Panel
              className="lg:col-span-5"
              icon={CalendarDays}
              title="Agenda de consultas"
              badge={<Tag>{upcoming.length} agendada(s)</Tag>}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">{monthLabel}</span>
                <div className="flex gap-1">
                  {[
                    { n: -1, l: 'Mês anterior', I: ChevronLeft },
                    { n: 1, l: 'Próximo mês', I: ChevronRight },
                  ].map(({ n, l, I }) => (
                    <button key={n} onClick={() => shift(n)} aria-label={l} className={`rounded-md p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer ${FOCUS}`}>
                      <I className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
                  <div key={i} aria-hidden className="pb-1 text-xs font-medium text-slate-500">{d}</div>
                ))}
                {cells.map((day, i) => {
                  if (day === null) return <div key={`b-${i}`} />;
                  const isToday = day === now.getDate() && view.getMonth() === now.getMonth() && view.getFullYear() === now.getFullYear();
                  const ev = APPOINTMENTS.find((a) => a.day === day && a.month === view.getMonth() && a.year === view.getFullYear());
                  return (
                    <div
                      key={day}
                      title={ev ? `${ev.label} às ${ev.time}` : undefined}
                      aria-label={`${day}${ev ? `, ${ev.label} às ${ev.time}` : ''}${isToday ? ', hoje' : ''}`}
                      className={`rounded-lg py-1.5 text-sm tabular-nums ${
                        isToday ? 'bg-[#0a5c53] font-bold text-white' : ev ? 'bg-emerald-50 font-semibold text-[#0a5c53] ring-1 ring-emerald-200' : 'text-slate-700'
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
              <div className="mt-auto border-t border-slate-100 pt-4">
                <h3 className="mb-1 text-sm font-semibold">Próximas consultas</h3>
                {upcoming.length ? (
                  <ul>
                    {upcoming.map((a) => (
                      <li key={`${a.year}-${a.month}-${a.day}`}>
                        <button
                          onClick={() => setView(new Date(a.year, a.month, 1))}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50 cursor-pointer ${FOCUS}`}
                        >
                          <span className="font-medium">{a.label}</span>
                          <span className="tabular-nums text-slate-500">
                            {a.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}, {a.time}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">Nenhuma consulta futura agendada.</p>
                )}
              </div>
            </Panel>
          </div>

          {/* Linha 3: IA | observações */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel className="lg:col-span-5" icon={Sparkles} title="Insights da IA Vitaly">
              <p className="text-sm leading-relaxed text-slate-700">
                A pressão arterial ficou estável durante a última semana, após o ajuste da medicação diurna.
              </p>
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-[#0a5c53]">
                <strong className="font-semibold">Sugestão:</strong> manter a posologia atual e agendar retorno preventivo em 30 dias.
              </div>
              <p className="mt-auto pt-4 text-xs text-slate-500">Sugestão gerada automaticamente. Não substitui a avaliação clínica.</p>
            </Panel>

            <Panel className="lg:col-span-7" icon={FileText} title="Observações do turno">
              <label htmlFor={`${uid}-note`} className="sr-only">Nova observação</label>
              <textarea
                id={`${uid}-note`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Registre mudanças de comportamento, apetite ou queixas do paciente"
                className={`min-h-24 w-full flex-1 resize-none rounded-xl border border-slate-300 p-3 text-sm placeholder:text-slate-400 ${FOCUS}`}
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="truncate text-xs text-slate-500">
                  {notes[0] ? `Última anotação às ${notes[0].at}: ${notes[0].text}` : 'Nenhuma anotação neste turno.'}
                </p>
                <button
                  onClick={saveNote}
                  disabled={!note.trim()}
                  className={`shrink-0 rounded-lg bg-[#147d72] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d6d62] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer ${FOCUS}`}
                >
                  Salvar anotação
                </button>
              </div>
            </Panel>
          </div>
        </div>
      </main>

      {/* Se o Footer tiver bg próprio, remova-o de dentro do componente */}
      <div className="bg-[#0a5c53] text-emerald-50">
        <Footer />
      </div>

      {/* Modal: adicionar remédio */}
      {open && (
        <div
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        >
          <div role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id={`${uid}-t`} className="mb-4 text-lg font-bold">Adicionar remédio</h2>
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
                <button type="button" onClick={() => setOpen(false)} className={`rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer ${FOCUS}`}>
                  Cancelar
                </button>
                <button type="submit" className={`rounded-lg bg-[#147d72] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d6d62] cursor-pointer ${FOCUS}`}>
                  Adicionar remédio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}