import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Pencil, Plus, Search, Syringe, User, X } from "lucide-react";
import Header from "@/components/Header";

type Vaccination = {
  id: number; patient: string; vaccine: string; dose: string;
  applicationDate: string; nextDose: string; location: string;
  professional: string; status: "Aplicada" | "Próxima" | "Pendente"; observation: string;
};

const initialVaccinations: Vaccination[] = [
  { id: 1, patient: "João da Silva", vaccine: "Influenza", dose: "Dose única", applicationDate: "2026-04-05", nextDose: "", location: "UBS Vila Maria", professional: "Enfermagem", status: "Aplicada", observation: "Vacinação realizada sem intercorrências." },
  { id: 2, patient: "João da Silva", vaccine: "COVID-19", dose: "5ª dose", applicationDate: "2026-01-12", nextDose: "", location: "UBS Vila Maria", professional: "Enfermagem", status: "Aplicada", observation: "" },
  { id: 3, patient: "João da Silva", vaccine: "Pneumocócica", dose: "2ª dose", applicationDate: "2025-08-18", nextDose: "", location: "Clínica particular", professional: "Enfermagem", status: "Aplicada", observation: "" },
  { id: 4, patient: "João da Silva", vaccine: "Herpes-zóster", dose: "2ª dose", applicationDate: "", nextDose: "2026-11-20", location: "", professional: "", status: "Próxima", observation: "Programar a segunda dose." },
  { id: 5, patient: "João da Silva", vaccine: "dTpa", dose: "Reforço", applicationDate: "", nextDose: "", location: "", professional: "", status: "Pendente", observation: "Verificar necessidade de atualização." },
  { id: 6, patient: "Maria Oliveira", vaccine: "Influenza", dose: "Dose única", applicationDate: "2026-03-28", nextDose: "", location: "UBS Central", professional: "Enfermagem", status: "Aplicada", observation: "" },
];

const patients = ["João da Silva", "Maria Oliveira"];
const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#087f73] focus:ring-2 focus:ring-[#087f73]/10";

function formatDate(date: string) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

export function HistoricoVacinaPage() {
  const [items, setItems] = useState(initialVaccinations);
  const [patient, setPatient] = useState("João da Silva");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todas");
  const [year, setYear] = useState("Todos");
  const [details, setDetails] = useState<Vaccination | null>(null);
  const [editing, setEditing] = useState<Vaccination | null>(null);
  const [showForm, setShowForm] = useState(false);

  const patientItems = items.filter(x => x.patient === patient);
  const applied = patientItems.filter(x => x.status === "Aplicada").length;
  const next = patientItems.filter(x => x.status === "Próxima");
  const pending = patientItems.filter(x => x.status === "Pendente").length;
  const nextVaccination = next.sort((a,b) => a.nextDose.localeCompare(b.nextDose))[0];

  const filtered = useMemo(() => patientItems.filter(x => {
    const matchesSearch = x.vaccine.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === "Todas" || x.status === status;
    const date = x.applicationDate || x.nextDose;
    const matchesYear = year === "Todos" || date.startsWith(year);
    return matchesSearch && matchesStatus && matchesYear;
  }).sort((a,b) => (b.applicationDate || b.nextDose).localeCompare(a.applicationDate || a.nextDose)), [items, patient, search, status, year]);

  function save(data: Omit<Vaccination,"id">) {
    if (editing) setItems(items.map(x => x.id === editing.id ? { ...data, id: editing.id } : x));
    else setItems([...items, { ...data, id: Math.max(0, ...items.map(x => x.id)) + 1 }]);
    setShowForm(false); setEditing(null);
  }

  return <div className="min-h-screen bg-[#f4f8f7] text-slate-800">
    
    {/* <Header /> */}
    <Header/>

    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold text-slate-900">Histórico de vacinação</h1><p className="mt-1 text-sm text-slate-500">Acompanhe as vacinas, doses aplicadas e próximas imunizações.</p></div>
        <button onClick={() => {setEditing(null);setShowForm(true)}} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087f73] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#066d63]"><Plus size={17}/>Registrar vacinação</button>
      </div>

      <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium"><User size={17} className="text-[#087f73]"/>Paciente</div>
        <div className="relative max-w-md"><select value={patient} onChange={e=>setPatient(e.target.value)} className={`${inputClass} appearance-none pr-10`}>{patients.map(p=><option key={p}>{p}</option>)}</select><ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"/></div>
      </section>

      <section className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Summary icon={<Syringe size={19}/>} value={applied} label="Vacinas aplicadas"/>
        <Summary icon={<CheckCircle2 size={19}/>} value={applied} label="Em dia"/>
        <Summary icon={<AlertCircle size={19}/>} value={next.length + pending} label="Pendências"/>
      </section>

      {nextVaccination && <section className="mb-5 rounded-xl border border-[#d6eee9] bg-[#eff9f7] p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#087f73] shadow-sm"><Syringe size={21}/></div><div><p className="text-xs font-medium uppercase tracking-wide text-[#087f73]">Próxima vacinação</p><h2 className="mt-1 text-lg font-semibold">{nextVaccination.vaccine} — {nextVaccination.dose}</h2><p className="mt-1 text-sm text-slate-600">{formatDate(nextVaccination.nextDose)}</p></div></div><button onClick={()=>setDetails(nextVaccination)} className="rounded-lg border border-[#b8ddd7] bg-white px-4 py-2 text-sm font-medium text-[#087f73] hover:bg-[#e5f5f2]">Ver detalhes</button></div></section>}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5"><h2 className="font-semibold text-slate-900">Histórico</h2><p className="mt-1 text-sm text-slate-500">Registro de vacinas do paciente selecionado.</p><div className="mt-4 flex flex-col gap-3 lg:flex-row"><div className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar vacina" className={`${inputClass} pl-9`}/></div><select value={status} onChange={e=>setStatus(e.target.value)} className={inputClass}><option>Todas</option><option>Aplicada</option><option>Próxima</option><option>Pendente</option></select><select value={year} onChange={e=>setYear(e.target.value)} className={inputClass}><option>Todos</option><option>2026</option><option>2025</option><option>2024</option></select></div></div>
        <div className="divide-y divide-slate-100">{filtered.map(x=><button key={x.id} onClick={()=>setDetails(x)} className="flex w-full flex-col gap-4 p-5 text-left hover:bg-slate-50 sm:flex-row sm:items-center"><div className="flex min-w-0 flex-1 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e5f5f2] text-[#087f73]"><Syringe size={19}/></div><div><h3 className="font-medium text-slate-900">{x.vaccine}</h3><p className="mt-1 text-sm text-slate-500">{x.dose}{x.location ? ` • ${x.location}` : ""}</p></div></div><div className="flex items-center gap-5 sm:justify-end"><div><p className="text-xs text-slate-400">{x.status === "Próxima" ? "Próxima dose" : x.status === "Pendente" ? "Situação" : "Aplicada em"}</p><p className="mt-1 text-sm font-medium">{x.status === "Pendente" ? "Verificar" : formatDate(x.applicationDate || x.nextDose)}</p></div><Badge status={x.status}/></div></button>)}{filtered.length===0&&<div className="px-6 py-12 text-center text-sm text-slate-500">Nenhuma vacinação encontrada.</div>}</div>
      </section>
    </main>

    {details && <Modal onClose={()=>setDetails(null)}><div className="border-b border-slate-200 px-5 py-4 flex items-start justify-between"><div><p className="text-xs font-medium uppercase tracking-wide text-[#087f73]">Detalhes da vacinação</p><h2 className="mt-1 text-xl font-semibold">{details.vaccine}</h2></div><button onClick={()=>setDetails(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={19}/></button></div><div className="space-y-4 p-5"><Row label="Status" value={details.status}/><Row label="Dose" value={details.dose}/><Row label="Data da aplicação" value={formatDate(details.applicationDate)}/><Row label="Próxima dose" value={formatDate(details.nextDose)}/><Row label="Local" value={details.location || "—"}/><Row label="Profissional" value={details.professional || "—"}/>{details.observation&&<div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Observação</p><p className="mt-1 text-sm">{details.observation}</p></div>}<div className="flex justify-end gap-2"><button onClick={()=>{setEditing(details);setDetails(null);setShowForm(true)}} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm"><Pencil size={16}/>Editar</button><button onClick={()=>setDetails(null)} className="rounded-lg bg-[#087f73] px-4 py-2 text-sm font-medium text-white">Fechar</button></div></div></Modal>}
    {showForm&&<VaccinationForm patient={patient} vaccination={editing} onClose={()=>{setShowForm(false);setEditing(null)}} onSave={save}/>} 
  </div>;
}

function Summary({icon,value,label}:{icon:React.ReactNode;value:number;label:string}){return <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5f5f2] text-[#087f73]">{icon}</div><p className="mt-4 text-2xl font-semibold">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div>}
function Badge({status}:{status:Vaccination["status"]}){const c={Aplicada:"bg-[#e5f5f2] text-[#087f73]",Próxima:"bg-amber-50 text-amber-700",Pendente:"bg-red-50 text-red-600"};return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${c[status]}`}>{status}</span>}
function Row({label,value}:{label:string;value:string}){return <div className="flex justify-between gap-4 border-b border-slate-100 pb-3"><span className="text-sm text-slate-500">{label}</span><span className="text-right text-sm font-medium">{value}</span></div>}
function Modal({children,onClose}:{children:React.ReactNode;onClose:()=>void}){return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">{children}</div><button onClick={onClose} className="fixed inset-0 -z-10" aria-label="Fechar"/></div>}

function VaccinationForm({patient,vaccination,onClose,onSave}:{patient:string;vaccination:Vaccination|null;onClose:()=>void;onSave:(data:Omit<Vaccination,"id">)=>void}){
  const [vaccine,setVaccine]=useState(vaccination?.vaccine||""); const [dose,setDose]=useState(vaccination?.dose||"Dose única"); const [applicationDate,setApplicationDate]=useState(vaccination?.applicationDate||""); const [nextDose,setNextDose]=useState(vaccination?.nextDose||""); const [location,setLocation]=useState(vaccination?.location||""); const [professional,setProfessional]=useState(vaccination?.professional||""); const [status,setStatus]=useState<Vaccination["status"]>(vaccination?.status||"Aplicada"); const [observation,setObservation]=useState(vaccination?.observation||"");
  function submit(e:React.FormEvent){e.preventDefault();if(!vaccine.trim()||!dose.trim())return;onSave({patient,vaccine:vaccine.trim(),dose:dose.trim(),applicationDate,nextDose,location:location.trim(),professional:professional.trim(),status,observation:observation.trim()})}
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"><div className="w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 className="text-lg font-semibold">{vaccination?"Editar vacinação":"Registrar vacinação"}</h2><p className="text-xs text-slate-500">Paciente: {patient}</p></div><button onClick={onClose} className="p-1.5 text-slate-400"><X size={19}/></button></div><form onSubmit={submit} className="max-h-[75vh] overflow-y-auto p-5"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <Field label="Vacina"><input value={vaccine} onChange={e=>setVaccine(e.target.value)} placeholder="Ex.: Influenza" className={inputClass}/></Field>
    <Field label="Dose"><select value={dose} onChange={e=>setDose(e.target.value)} className={inputClass}><option>Dose única</option><option>1ª dose</option><option>2ª dose</option><option>3ª dose</option><option>Reforço</option></select></Field>
    <Field label="Data da aplicação"><input type="date" value={applicationDate} onChange={e=>setApplicationDate(e.target.value)} className={inputClass}/></Field>
    <Field label="Próxima dose"><input type="date" value={nextDose} onChange={e=>setNextDose(e.target.value)} className={inputClass}/></Field>
    <Field label="Local de aplicação"><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Ex.: UBS Vila Maria" className={inputClass}/></Field>
    <Field label="Profissional"><input value={professional} onChange={e=>setProfessional(e.target.value)} placeholder="Ex.: Enfermagem" className={inputClass}/></Field>
    <Field label="Status"><select value={status} onChange={e=>setStatus(e.target.value as Vaccination["status"])} className={inputClass}><option>Aplicada</option><option>Próxima</option><option>Pendente</option></select></Field>
    <Field label="Observação"><textarea value={observation} onChange={e=>setObservation(e.target.value)} rows={3} placeholder="Observações..." className={`${inputClass} resize-none`}/></Field>
  </div><div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm">Cancelar</button><button disabled={!vaccine.trim()||!dose.trim()} className="rounded-lg bg-[#087f73] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">{vaccination?"Salvar alterações":"Registrar vacinação"}</button></div></form></div></div>
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-600">{label}</span>{children}</label>}
export default HistoricoVacinaPage;
