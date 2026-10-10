
import Header from "@/components/Header";
import { useState } from "react";

type Dependent = {
  id: number;
  name: string;
  relationship: string;
  birthDate: string;
  email: string;
  status: "Ativo" | "Pendente";
};

export function ProfilePage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedDependent, setSelectedDependent] =
    useState<Dependent | null>(null);

  const [dependents, setDependents] = useState<Dependent[]>([
    {
      id: 1,
      name: "Maria Silva",
      relationship: "Mãe",
      birthDate: "12/05/1958",
      email: "maria@email.com",
      status: "Ativo",
    },
    {
      id: 2,
      name: "Pedro Augusto",
      relationship: "Filho",
      birthDate: "18/08/2015",
      email: "pedro@email.com",
      status: "Ativo",
    },
  ]);

  const [form, setForm] = useState({
    name: "",
    relationship: "",
    birthDate: "",
    email: "",
  });

  function handleAddDependent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const dependent: Dependent = {
      id: Date.now(),
      name: form.name,
      relationship: form.relationship,
      birthDate: form.birthDate
        ? new Date(`${form.birthDate}T12:00:00`).toLocaleDateString("pt-BR")
        : "",
      email: form.email,
      status: "Ativo",
    };

    setDependents((current) => [...current, dependent]);
    setForm({
      name: "",
      relationship: "",
      birthDate: "",
      email: "",
    });
    setShowModal(false);
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-700">

      {/* Cabeçalho */}
     <Header />

      <main className="mx-auto max-w-[1500px] p-4 md:p-7">

        {/* Título */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-800">
            Meu Perfil
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Gerencie seus dados pessoais e os prontuários dos seus dependentes.
          </p>
        </div>

        {/* Informações do titular */}
        <section className="mb-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">

          <div className="h-24 bg-gradient-to-r from-teal-700 to-teal-500" />

          <div className="px-5 pb-6 md:px-8">

            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">

              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-teal-100 text-3xl font-semibold text-teal-800 shadow-sm">
                  O
                </div>

                <div className="pb-2">
                  <h2 className="text-xl font-semibold text-slate-800">
                    Otávio Augusto Soares Toniolo
                  </h2>
                  <p className="text-sm text-slate-500">
                    Titular da conta
                  </p>
                </div>
              </div>

              <button className="mb-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                ✎ Editar perfil
              </button>
            </div>

            <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">

              <Info label="Nome completo" value="Otávio Augusto Soares Toniolo" />
              <Info label="E-mail" value="otavio@email.com" />
              <Info label="Telefone" value="(11) 99999-9999" />
              <Info label="Data de nascimento" value="15/04/2005" />
              <Info label="CPF" value="000.000.000-00" />
              <Info label="Tipo de conta" value="Conta principal" />

            </div>
          </div>
        </section>

        {/* Resumo */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <Summary
            title="Titular"
            value="Otávio Augusto"
            description="Conta principal"
            icon="♙"
          />

          <Summary
            title="Dependentes"
            value={dependents.length}
            description="Pessoas vinculadas à conta"
            icon="♧"
          />

          <Summary
            title="Prontuários"
            value={dependents.length + 1}
            description="Registros vinculados"
            icon="▤"
          />

        </div>

        {/* Dependentes */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 md:px-6">

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Meus Dependentes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Gerencie as pessoas cujos prontuários você está autorizado a acompanhar.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="rounded-md bg-[#087fce] px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              + Adicionar dependente
            </button>

          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">

            {dependents.map((dependent) => (
              <article
                key={dependent.id}
                className="rounded-lg border border-slate-200 p-5 transition hover:border-teal-300 hover:shadow-sm"
              >

                <div className="flex items-start justify-between">

                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-lg font-semibold text-teal-700">
                      {dependent.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {dependent.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {dependent.relationship}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    {dependent.status}
                  </span>

                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">

                  <Info
                    label="Nascimento"
                    value={dependent.birthDate}
                  />

                  <Info
                    label="E-mail"
                    value={dependent.email || "Não informado"}
                  />

                </div>

                <div className="mt-5 flex gap-2">

                  <button
                    onClick={() => setSelectedDependent(dependent)}
                    className="flex-1 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
                  >
                    Ver prontuário
                  </button>

                  <button
                    className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                    title="Editar dependente"
                  >
                    ✎
                  </button>

                </div>

              </article>
            ))}

            {/* Adicionar novo dependente */}
            <button
              onClick={() => setShowModal(true)}
              className="flex min-h-52 flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-5 text-slate-500 transition hover:border-teal-500 hover:bg-teal-50/40"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-2xl text-teal-700">
                +
              </span>
              <span className="text-sm font-medium">
                Adicionar novo dependente
              </span>
              <span className="mt-1 text-xs">
                Vincule outra pessoa à sua conta
              </span>
            </button>

          </div>
        </section>

        {/* Segurança */}
        <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 md:p-6">

          <h2 className="font-semibold text-slate-800">
            Segurança e permissões
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Controle o acesso aos prontuários vinculados à sua conta.
          </p>

          <div className="mt-5 divide-y divide-slate-100">

            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="text-sm font-medium">Privacidade dos dados</p>
                <p className="mt-1 text-xs text-slate-500">
                  Gerencie as informações compartilhadas.
                </p>
              </div>
              <button className="text-sm font-medium text-teal-700 hover:underline">
                Gerenciar
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="text-sm font-medium">Acessos de responsáveis</p>
                <p className="mt-1 text-xs text-slate-500">
                  Consulte e revogue permissões concedidas.
                </p>
              </div>
              <button className="text-sm font-medium text-teal-700 hover:underline">
                Gerenciar acessos
              </button>
            </div>

          </div>
        </section>
      </main>

      {/* Modal de dependente */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">

          <form
            onSubmit={handleAddDependent}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Adicionar dependente
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Preencha os dados da pessoa vinculada.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">

              <Field label="Nome completo">
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Nome do dependente"
                  className="input-profile"
                />
              </Field>

              <Field label="Grau de parentesco">
                <select
                  required
                  value={form.relationship}
                  onChange={(e) =>
                    setForm({ ...form, relationship: e.target.value })
                  }
                  className="input-profile"
                >
                  <option value="">Selecione</option>
                  <option value="Mãe">Mãe</option>
                  <option value="Pai">Pai</option>
                  <option value="Filho">Filho(a)</option>
                  <option value="Cônjuge">Cônjuge</option>
                  <option value="Avô/Avó">Avô/Avó</option>
                  <option value="Outro">Outro</option>
                </select>
              </Field>

              <Field label="Data de nascimento">
                <input
                  required
                  type="date"
                  value={form.birthDate}
                  onChange={(e) =>
                    setForm({ ...form, birthDate: e.target.value })
                  }
                  className="input-profile"
                />
              </Field>

              <Field label="E-mail">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="email@exemplo.com"
                  className="input-profile"
                />
              </Field>

            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="rounded-md bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                Salvar dependente
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Visualização do dependente */}
      {selectedDependent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Dados do dependente
              </h2>
              <button
                onClick={() => setSelectedDependent(null)}
                className="text-xl text-slate-400"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <Info label="Nome" value={selectedDependent.name} />
              <Info label="Parentesco" value={selectedDependent.relationship} />
              <Info label="Nascimento" value={selectedDependent.birthDate} />
              <Info label="E-mail" value={selectedDependent.email || "Não informado"} />
            </div>

            <button
              onClick={() => setSelectedDependent(null)}
              className="mt-6 w-full rounded-md bg-teal-700 py-3 text-sm font-medium text-white"
            >
              Fechar
            </button>

          </section>
        </div>
      )}

      <style>{`
        .input-profile {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          padding: 11px 12px;
          font-size: 14px;
          outline: none;
          background: white;
        }

        .input-profile:focus {
          border-color: #147f73;
          box-shadow: 0 0 0 2px rgb(20 127 115 / 10%);
        }
      `}</style>

    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function Summary({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: string;
}) {
  return (
    <section className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-50 text-2xl text-teal-700">
        {icon}
      </div>

      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-semibold text-slate-800">{value}</p>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}