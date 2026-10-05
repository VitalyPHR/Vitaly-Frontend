
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  Clock,
  Building2,
  Monitor,
  ShieldCheck,
  ChevronRight,
  RotateCcw,
  Star,
  HeartPulse,
  UserRound,
  CheckCircle2,
  X,
} from "lucide-react";
import Header from "@/components/Header";
import { Footer } from "@/components/Footer";

interface Clinic {
  id: number;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  distance: number;
  address: string;
  nextAvailability: string;
  modes: ("Presencial" | "Telemedicina")[];
  image: string;
}

const clinics: Clinic[] = [
  {
    id: 1,
    name: "Clínica Unimed Paulista",
    specialty: "Clínica médica geral",
    rating: 4.8,
    reviews: 342,
    distance: 1.2,
    address: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
    nextAvailability: "Hoje, 16:30",
    modes: ["Presencial", "Telemedicina"],
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600",
  },
  {
    id: 2,
    name: "Hospital São Lucas",
    specialty: "Cardiologia",
    rating: 4.6,
    reviews: 289,
    distance: 2.4,
    address: "Rua Augusta, 2500 - Jardins, São Paulo - SP",
    nextAvailability: "Hoje, 15:20",
    modes: ["Presencial", "Telemedicina"],
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600",
  },
  {
    id: 3,
    name: "Clínica Santa Helena",
    specialty: "Pediatria",
    rating: 4.7,
    reviews: 198,
    distance: 3.1,
    address: "Av. Brigadeiro Faria Lima, 1200 - Pinheiros, São Paulo - SP",
    nextAvailability: "Amanhã, 09:00",
    modes: ["Presencial"],
    image:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?w=600",
  },
  {
    id: 4,
    name: "Centro Médico São Vicente",
    specialty: "Dermatologia",
    rating: 4.5,
    reviews: 176,
    distance: 4.8,
    address: "Rua Oscar Freire, 1500 - Jardins, São Paulo - SP",
    nextAvailability: "Amanhã, 10:40",
    modes: ["Presencial", "Telemedicina"],
    image:
      "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600",
  },
];

const specialties = [
  "Todas as especialidades",
  "Clínica médica geral",
  "Cardiologia",
  "Pediatria",
  "Dermatologia",
  "Ortopedia",
  "Oftalmologia",
  "Neurologia",
  "Ginecologia",
];

export function AgendarConsultaPage() {
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState(
    "Todas as especialidades"
  );
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("Qualquer horário");
  const [inPerson, setInPerson] = useState(true);
  const [telemedicine, setTelemedicine] = useState(false);
  const [sort, setSort] = useState("distance");
  const [selectedClinic, setSelectedClinic] =
    useState<Clinic | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const filteredClinics = useMemo(() => {
    let result = clinics.filter((clinic) => {
      const matchesSearch =
        clinic.name.toLowerCase().includes(search.toLowerCase()) ||
        clinic.specialty.toLowerCase().includes(search.toLowerCase());

      const matchesSpecialty =
        specialty === "Todas as especialidades" ||
        clinic.specialty === specialty;

      const matchesLocation =
        !location ||
        clinic.address.toLowerCase().includes(location.toLowerCase());

      const selectedModes: string[] = [];

      if (inPerson) selectedModes.push("Presencial");
      if (telemedicine) selectedModes.push("Telemedicina");

      const matchesMode =
        selectedModes.length === 0 ||
        clinic.modes.some((mode) => selectedModes.includes(mode));

      return (
        matchesSearch &&
        matchesSpecialty &&
        matchesLocation &&
        matchesMode
      );
    });

    if (sort === "distance") {
      result.sort((a, b) => a.distance - b.distance);
    }

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [search, specialty, location, inPerson, telemedicine, sort]);

  function clearFilters() {
    setSearch("");
    setSpecialty("Todas as especialidades");
    setLocation("");
    setDate("");
    setTime("Qualquer horário");
    setInPerson(true);
    setTelemedicine(false);
    setSort("distance");
  }

  function handleBooking(clinic: Clinic) {
    setSelectedClinic(clinic);
    setShowConfirmation(true);
  }

  return (
    <div className="min-h-screen bg-[#f3f6fa] text-slate-700">
      {/* Cabeçalho */}
      <Header />

      <main className="mx-auto max-w-[1800px] px-4 py-6 sm:px-6 lg:px-10">
        {/* Título */}
        <div className="mb-5">
          <h1 className="text-2xl font-semibold text-slate-800">
            Agendar Consulta
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Encontre clínicas e profissionais que aceitam o seu convênio.
          </p>
        </div>

        {/* Convênio */}
        <section className="mb-5 flex flex-col justify-between gap-4 rounded-lg border border-emerald-100 bg-[#e5f5ef] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-emerald-100 p-2.5 text-emerald-700">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="font-semibold text-emerald-900">
                Seu convênio: Unimed
              </h2>
              <p className="text-xs text-emerald-800">
                As opções demonstrativas desta tela estão identificadas como
                compatíveis com o convênio selecionado.
              </p>
            </div>
          </div>

          <button className="flex items-center justify-center gap-2 rounded-md border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50">
            Ver detalhes do convênio
            <ChevronRight size={15} />
          </button>
        </section>

        {/* Conteúdo */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[250px_minmax(0,1fr)_300px]">
          {/* Filtros */}
          <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-5 border-b border-slate-100 pb-3 text-sm font-semibold text-slate-700">
              Filtros
            </h2>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Especialidade
                </label>

                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-600"
                >
                  {specialties.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Localização
                </label>

                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3">
                  <MapPin size={15} className="text-slate-400" />
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bairro ou região"
                    className="min-w-0 flex-1 py-2.5 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Data
                </label>

                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3">
                  <CalendarDays size={15} className="text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="min-w-0 w-full py-2.5 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Horário
                </label>

                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3">
                  <Clock size={15} className="text-slate-400" />
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-white py-2.5 text-xs outline-none"
                  >
                    <option>Qualquer horário</option>
                    <option>Manhã</option>
                    <option>Tarde</option>
                    <option>Noite</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs font-semibold">
                  Tipo de atendimento
                </label>

                <label className="mb-3 flex cursor-pointer items-center gap-3 text-xs">
                  <input
                    type="checkbox"
                    checked={inPerson}
                    onChange={(e) => setInPerson(e.target.checked)}
                    className="h-4 w-4 accent-[#147f73]"
                  />
                  <Building2 size={15} className="text-teal-700" />
                  Presencial
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-xs">
                  <input
                    type="checkbox"
                    checked={telemedicine}
                    onChange={(e) => setTelemedicine(e.target.checked)}
                    className="h-4 w-4 accent-[#147f73]"
                  />
                  <Monitor size={15} className="text-teal-700" />
                  Telemedicina
                </label>
              </div>

              <button
                onClick={clearFilters}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-teal-500 py-2.5 text-xs font-medium text-teal-700 transition hover:bg-teal-50"
              >
                <RotateCcw size={14} />
                Limpar filtros
              </button>
            </div>
          </aside>

          {/* Resultados */}
          <section className="min-w-0">
            <div className="mb-3 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-md border border-slate-200 px-3">
                <Search size={17} className="shrink-0 text-slate-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Pesquise por nome da clínica, profissional ou especialidade..."
                  className="w-full py-2.5 text-xs outline-none"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="distance">Mais próximos</option>
                <option value="rating">Melhor avaliação</option>
              </select>
            </div>

            <div className="mb-3 flex items-center justify-between px-1">
              <span className="text-xs text-slate-500">
                {filteredClinics.length} clínicas encontradas
              </span>
              <span className="text-xs text-slate-400">
                Convênio: Unimed
              </span>
            </div>

            <div className="space-y-3">
              {filteredClinics.map((clinic) => (
                <article
                  key={clinic.id}
                  className="grid gap-4 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-teal-200 hover:shadow-md md:grid-cols-[155px_minmax(0,1fr)_190px]"
                >
                  <div className="relative h-32 overflow-hidden rounded-md bg-slate-100">
                    <img
                      src={clinic.image}
                      alt={`Fachada ilustrativa de ${clinic.name}`}
                      className="h-full w-full object-cover"
                    />

                    <span className="absolute bottom-2 left-2 rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white">
                      Convênio aceito*
                    </span>
                  </div>

                  <div className="min-w-0 py-1">
                    <h3 className="font-semibold text-slate-800">
                      {clinic.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {clinic.specialty}
                    </p>

                    <div className="mt-2 flex items-center gap-1 text-xs">
                      <Star
                        size={14}
                        className="fill-amber-400 text-amber-400"
                      />
                      <strong>{clinic.rating.toFixed(1)}</strong>
                      <span className="text-slate-400">
                        ({clinic.reviews} avaliações)
                      </span>
                    </div>

                    <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                      <MapPin size={14} className="mt-0.5 shrink-0" />
                      <span>
                        {clinic.distance} km · {clinic.address}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {clinic.modes.map((mode) => (
                        <span
                          key={mode}
                          className="flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[10px] text-slate-600"
                        >
                          {mode === "Presencial" ? (
                            <Building2 size={12} />
                          ) : (
                            <Monitor size={12} />
                          )}
                          {mode}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-md bg-[#f0faf7] p-3">
                    <div>
                      <div className="flex items-center gap-2 text-teal-700">
                        <CalendarDays size={17} />
                        <span className="text-[10px]">
                          Próxima disponibilidade
                        </span>
                      </div>

                      <p className="mt-1 pl-7 text-xs font-semibold text-slate-700">
                        {clinic.nextAvailability}
                      </p>
                    </div>

                    <button
                      onClick={() => handleBooking(clinic)}
                      className="mt-4 flex items-center justify-center gap-2 rounded-md bg-[#147f73] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                      Agendar consulta
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </article>
              ))}

              {filteredClinics.length === 0 && (
                <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
                  <Search className="mx-auto mb-3 text-slate-300" size={32} />
                  <h3 className="font-semibold text-slate-700">
                    Nenhuma clínica encontrada
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Tente alterar os filtros ou a pesquisa.
                  </p>
                  <button
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-teal-700"
                  >
                    Limpar filtros
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Painel lateral */}
          <aside className="hidden rounded-lg border border-slate-200 bg-white p-5 text-center shadow-sm xl:block">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-teal-700">
              <CalendarDays size={37} />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-slate-800">
              Consulta agendada com facilidade!
            </h2>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Escolha a clínica de sua preferência e encontre opções de
              atendimento em poucos cliques.
            </p>

            <div className="my-5 space-y-4 border-y border-slate-100 py-4 text-left">
              {[
                [Building2, "Clínicas e profissionais credenciados"],
                [Monitor, "Atendimento presencial e por telemedicina"],
                [MapPin, "Encontre opções por localização"],
                [ShieldCheck, "Consulte as informações do seu convênio"],
              ].map(([Icon, text], index) => {
                const ItemIcon = Icon as typeof Building2;

                return (
                  <div key={index} className="flex items-center gap-3">
                    <div className="rounded-full bg-teal-50 p-2 text-teal-700">
                      <ItemIcon size={17} />
                    </div>
                    <span className="text-xs text-slate-500">
                      {text as string}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-gradient-to-b from-emerald-50 to-white p-4">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-emerald-100">
                <UserRound size={65} className="text-teal-700" />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Sua saúde organizada em um só lugar.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Modal demonstrativo */}
      {showConfirmation && selectedClinic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">
                Agendar consulta
              </h2>
              <button
                onClick={() => setShowConfirmation(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-lg bg-teal-50 p-4">
              <div className="flex items-center gap-2 text-teal-800">
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold">
                  Clínica selecionada
                </span>
              </div>

              <h3 className="mt-3 font-semibold text-slate-800">
                {selectedClinic.name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {selectedClinic.specialty}
              </p>

              <p className="mt-3 text-sm text-slate-700">
                Disponibilidade demonstrativa:{" "}
                <strong>{selectedClinic.nextAvailability}</strong>
              </p>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Esta é uma prévia visual do fluxo de agendamento. A confirmação
              real depende da disponibilidade e da validação do convênio pela
              clínica.
            </p>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 rounded-md border border-slate-200 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Voltar
              </button>

              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 rounded-md bg-[#147f73] py-3 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Continuar
              </button>
              
            </div>
          </div>
        </div>
      )}
        <Footer />

    </div>
    
  );
}

export default AgendarConsultaPage;