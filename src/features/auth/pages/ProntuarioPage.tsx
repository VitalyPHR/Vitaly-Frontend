
import { useMemo, useState } from "react";
import Header from "@/components/Header";

type Patient = {
  id: number;
  name: string;
  phone: string;
  code: string;
  lastVisit: string;
  birthDate: string;
  bloodType: string;
  allergies: string;
  conditions: string;
};

const initialPatients: Patient[] = [
  {
    id: 1,
    name: "Dona Maria Silva",
    phone: "(11) 99999-0000",
    code: "VT-00021",
    lastVisit: "29/09/2026",
    birthDate: "12/05/1958",
    bloodType: "O+",
    allergies: "Dipirona",
    conditions: "Hipertensão",
  },
  {
    id: 2,
    name: "João Oliveira",
    phone: "(11) 98888-1111",
    code: "VT-00022",
    lastVisit: "28/09/2026",
    birthDate: "03/11/1982",
    bloodType: "A+",
    allergies: "Não informado",
    conditions: "Nenhuma registrada",
  },
  {
    id: 3,
    name: "Ana Costa",
    phone: "(11) 97777-2222",
    code: "VT-00023",
    lastVisit: "25/09/2026",
    birthDate: "21/02/1994",
    bloodType: "AB+",
    allergies: "Não informado",
    conditions: "Asma",
  },
];

export function ProntuariosPage() {
  const [patients, setPatients] = useState(initialPatients);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    birthDate: "",
  });

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) =>
      `${patient.name} ${patient.code} ${patient.phone}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [patients, search]);

  function handleCreatePatient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newPatient: Patient = {
      id: Date.now(),
      name: form.name,
      phone: form.phone,
      code: `VT-${String(patients.length + 21).padStart(5, "0")}`,
      lastVisit: "Sem consultas",
      birthDate: form.birthDate,
      bloodType: "Não informado",
      allergies: "Não informado",
      conditions: "Não informado",
    };

    setPatients((current) => [...current, newPatient]);
    setForm({ name: "", phone: "", birthDate: "" });
    setShowModal(false);
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-700">

      {/* Cabeçalho */}
     <Header />

      <main className="mx-auto max-w-[1600px] p-4 md:p-7">

        {/* Título */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">
              Prontuários
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Gerencie e consulte seus registros médicos.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="rounded-md bg-[#087fce] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + Novo paciente
          </button>
        </div>

        {/* Pesquisa */}
        <div className="mb-5 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Digite o nome, código ou telefone..."
              className="w-full rounded-md border border-slate-300 px-4 py-3 pr-12 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
            <span className="absolute right-4 top-3 text-lg text-slate-400">
              ⌕
            </span>
          </div>

          <select className="rounded-md border border-slate-300 bg-white px-4 py-3 text-sm outline-none">
            <option>Todos os pacientes</option>
            <option>Atualizados recentemente</option>
          </select>
        </div>

        {/* Tabela */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-medium text-slate-700">
              Pacientes cadastrados
            </h2>

            <span className="text-xs text-slate-400">
              {filteredPatients.length} resultados
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-[#f8fafc] text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Nome</th>
                  <th className="px-5 py-4">Telefone</th>
                  <th className="px-5 py-4">Código</th>
                  <th className="px-5 py-4">Última consulta</th>
                  <th className="px-5 py-4">Nascimento</th>
                  <th className="px-5 py-4 text-center">Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedPatient(patient)}
                        className="font-medium text-[#087fce] hover:underline"
                      >
                        {patient.name}
                      </button>
                    </td>

                    <td className="px-5 py-4">{patient.phone}</td>
                    <td className="px-5 py-4">{patient.code}</td>
                    <td className="px-5 py-4">{patient.lastVisit}</td>
                    <td className="px-5 py-4">{patient.birthDate}</td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelectedPatient(patient)}
                        className="rounded border border-slate-200 px-3 py-2 text-xs text-teal-700 hover:bg-teal-50"
                      >
                        Visualizar
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredPatients.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                      Nenhum prontuário encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detalhes do paciente */}
        {selectedPatient && (
          <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:p-7">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs text-slate-400">
                  PRONTUÁRIO {selectedPatient.code}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-800">
                  {selectedPatient.name}
                </h2>
              </div>

              <button
                onClick={() => setSelectedPatient(null)}
                className="rounded border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50"
              >
                Fechar ×
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Data de nascimento", selectedPatient.birthDate],
                ["Telefone", selectedPatient.phone],
                ["Tipo sanguíneo", selectedPatient.bloodType],
                ["Alergias", selectedPatient.allergies],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-2 font-medium text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-slate-200 p-5">
                <h3 className="font-medium text-teal-800">
                  Condições de saúde
                </h3>
                <p className="mt-3 text-sm text-slate-600">
                  {selectedPatient.conditions}
                </p>
              </div>

              <div className="rounded-md border border-slate-200 p-5">
                <h3 className="font-medium text-teal-800">
                  Histórico médico
                </h3>
                <p className="mt-3 text-sm text-slate-500">
                  Nenhum registro adicional cadastrado.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button className="rounded bg-teal-700 px-4 py-2 text-sm text-white hover:bg-teal-800">
                Histórico de consultas
              </button>
              <button className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
                Exames
              </button>
              <button className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
                Medicamentos
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Modal de cadastro */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">

          <form
            onSubmit={handleCreatePatient}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">
                Novo prontuário
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Nome completo
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome do paciente"
                  className="w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Telefone
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  className="w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Data de nascimento
                </label>
                <input
                  required
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded border border-slate-300 px-4 py-2 text-sm"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                Salvar prontuário
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}