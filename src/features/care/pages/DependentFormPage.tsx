import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';

import {
  useCreateDependent,
  useDependent,
  useUpdateDependent,
} from '@/hooks/useDependents';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { ProfileType } from '@/types';

type FormState = {
  full_name: string;
  cpf: string;
  gender_biologic: 'M' | 'F';
  date_of_birth: string;
  profile_type: ProfileType;
};

const INITIAL: FormState = {
  full_name: '',
  cpf: '',
  gender_biologic: 'M',
  date_of_birth: '',
  profile_type: 'DEPENDENTE_CRIANCA',
};

function applyCpfMask(value: string): string {
  const c = value.replace(/\D/g, '').slice(0, 11);
  if (c.length <= 3) return c;
  if (c.length <= 6) return c.replace(/(\d{3})(\d{1,3})/, '$1.$2');
  if (c.length <= 9) return c.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
  return c.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
}

export function DependentFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const { data: existing, isLoading: isLoadingExisting } = useDependent(id);
  const createMutation = useCreateDependent();
  const updateMutation = useUpdateDependent();

  const [form, setForm] = useState<FormState>(INITIAL);
  const [error, setError] = useState<string | null>(null);

  // Preenche o form quando estiver editando
  useEffect(() => {
    if (existing) {
      setForm({
        full_name: existing.full_name,
        cpf: existing.cpf ? applyCpfMask(existing.cpf) : '',
        gender_biologic: existing.gender_biologic,
        date_of_birth: existing.date_of_birth,
        profile_type: existing.profile_type,
      });
    }
  }, [existing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.full_name.trim()) {
      setError('Informe o nome completo.');
      return;
    }
    if (!form.date_of_birth) {
      setError('Informe a data de nascimento.');
      return;
    }

    const cleanCpf = form.cpf.replace(/\D/g, '');

    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          payload: {
            full_name: form.full_name.trim(),
            cpf: cleanCpf || undefined,
            gender_biologic: form.gender_biologic,
            date_of_birth: form.date_of_birth,
          },
        });
        navigate(ROUTE_PATHS.DEPENDENT_DETAIL.replace(':id', id));
      } else {
        const created = await createMutation.mutateAsync({
          full_name: form.full_name.trim(),
          cpf: cleanCpf || undefined,
          gender_biologic: form.gender_biologic,
          date_of_birth: form.date_of_birth,
          profile_type: form.profile_type,
        });
        navigate(ROUTE_PATHS.DEPENDENT_DETAIL.replace(':id', created.id));
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: Record<string, string[]> } })?.response
          ?.data?.cpf?.[0] ??
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ??
        'Erro ao salvar. Verifique os dados.';
      setError(msg);
    }
  };

  if (isEdit && isLoadingExisting) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="h-96 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="
          mb-4 inline-flex items-center gap-1.5 text-xs font-semibold
          text-[var(--color-vitaly-primary)] hover:underline
        "
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar
      </button>

      <div
        className="
          overflow-hidden rounded-2xl
          border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
        "
      >
        <div
          className="
            h-1 w-full
            bg-gradient-to-r
            from-[var(--color-vitaly-primary)]
            via-[var(--color-vitaly-border)]
            to-[var(--color-vitaly-primary)]
          "
        />
        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
            {isEdit ? 'Editar dependente' : 'Novo dependente'}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {isEdit
              ? 'Atualize as informações deste dependente.'
              : 'Preencha os dados para vincular um novo dependente à sua conta.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Tipo de perfil — só na criação */}
            {!isEdit && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--color-text-main)]">
                  Tipo de dependente
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { v: 'DEPENDENTE_CRIANCA', label: 'Criança' },
                      { v: 'DEPENDENTE_IDOSO', label: 'Idoso' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, profile_type: opt.v }))
                      }
                      className={`
                        rounded-xl border px-4 py-3 text-sm font-semibold transition
                        ${
                          form.profile_type === opt.v
                            ? 'border-[var(--color-vitaly-primary)] bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-dark)]'
                            : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-muted)] hover:border-[var(--color-vitaly-border)]'
                        }
                      `}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Nome */}
            <div>
              <label
                htmlFor="full_name"
                className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]"
              >
                Nome completo
              </label>
              <input
                id="full_name"
                type="text"
                value={form.full_name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, full_name: e.target.value }))
                }
                placeholder="Ex.: Maria Silva"
                className="
                  h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
                  bg-[var(--color-surface-bg)] px-4 text-sm
                  text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
                  focus:border-transparent focus:outline-none focus:ring-2
                  focus:ring-[var(--color-vitaly-primary)]
                "
                required
              />
            </div>

            {/* CPF + Data */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cpf"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]"
                >
                  CPF
                  <span className="ml-1 text-xs font-normal text-[var(--color-text-muted)]">
                    (opcional para criança)
                  </span>
                </label>
                <input
                  id="cpf"
                  type="text"
                  value={form.cpf}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cpf: applyCpfMask(e.target.value) }))
                  }
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="
                    h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-bg)] px-4 text-sm
                    text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
                    focus:border-transparent focus:outline-none focus:ring-2
                    focus:ring-[var(--color-vitaly-primary)]
                  "
                />
              </div>

              <div>
                <label
                  htmlFor="date_of_birth"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]"
                >
                  Data de nascimento
                </label>
                <input
                  id="date_of_birth"
                  type="date"
                  value={form.date_of_birth}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date_of_birth: e.target.value }))
                  }
                  className="
                    h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-bg)] px-4 text-sm
                    text-[var(--color-text-main)]
                    focus:border-transparent focus:outline-none focus:ring-2
                    focus:ring-[var(--color-vitaly-primary)]
                  "
                  required
                />
              </div>
            </div>

            {/* Gênero */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--color-text-main)]">
                Gênero biológico
              </label>
              <div className="flex gap-6">
                {(['M', 'F'] as const).map((g) => (
                  <label
                    key={g}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender_biologic === g}
                      onChange={() =>
                        setForm((p) => ({ ...p, gender_biologic: g }))
                      }
                      className="h-4 w-4 accent-[var(--color-vitaly-primary)]"
                    />
                    {g === 'M' ? 'Masculino' : 'Feminino'}
                  </label>
                ))}
              </div>
            </div>

            {/* Erro */}
            {error && (
              <div
                className="
                  rounded-xl border border-red-200 bg-red-50
                  px-4 py-3 text-sm text-[var(--color-sos)]
                "
              >
                {error}
              </div>
            )}

            {/* Ações */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="
                  flex-1 rounded-xl border border-[var(--color-border-subtle)]
                  bg-[var(--color-surface-card)] px-4 py-3 text-sm font-semibold
                  text-[var(--color-text-main)] transition
                  hover:bg-[var(--color-vitaly-light)]/40
                "
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="
                  flex-1 inline-flex items-center justify-center gap-2
                  rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-3
                  text-sm font-bold text-white transition
                  hover:bg-[var(--color-vitaly-dark)]
                  disabled:opacity-60
                "
              >
                <Save className="h-4 w-4" />
                {isEdit ? 'Salvar alterações' : 'Criar dependente'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}