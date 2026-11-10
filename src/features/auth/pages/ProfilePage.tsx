import { useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Link, generatePath } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  FileText,
  Fingerprint,
  KeyRound,
  Mail,
  Moon,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Type,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useDependents } from '@/hooks/useDependents';
import { useTheme } from '@/hooks/useTheme';
import { profileService } from '@/services/profileService';
import { qk } from '@/lib/queryKeys';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { User as AuthUser } from '@/contexts/AuthContext';
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal';
import type { Profile, ProfileSummary, UpdateProfilePayload } from '@/types';

const panel =
  'rounded-2xl border border-border-subtle bg-surface-card shadow-sm';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';
const input = `min-h-12 w-full rounded-xl border border-border-subtle bg-surface-bg px-4 py-3 text-sm text-text-main ${focus}`;
const primary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-vitaly-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-vitaly-dark disabled:cursor-wait disabled:opacity-60 ${focus}`;
const secondary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 py-3 text-sm font-semibold transition hover:bg-vitaly-light disabled:opacity-60 ${focus}`;
const dependentLabels: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Dependente · criança',
  DEPENDENTE_IDOSO: 'Dependente · idoso',
};

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  );
}
function formatDate(value: string | null | undefined) {
  if (!value) return 'Não informado';
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime())
    ? 'Não informado'
    : date.toLocaleDateString('pt-BR');
}
function maskCpf(value: string | null) {
  const digits = value?.replace(/\D/g, '') ?? '';
  return digits.length === 11
    ? `${digits.slice(0, 3)}.***.***-${digits.slice(-2)}`
    : 'Não informado';
}

export function ProfilePage() {
  const { user } = useAuth();
  const { setActiveProfile } = useProfile();
  const { isDark, isElderly, toggleDarkMode, toggleElderlyMode } = useTheme();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const profileKey = ['profiles', 'me', user?.id] as const;
  const profileQuery = useQuery({
    queryKey: profileKey,
    queryFn: profileService.getMyProfile,
    enabled: !!user,
  });
  const dependents = useDependents();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const update = useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      profileService.updateMyProfile(payload),
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKey, profile);
      queryClient.setQueryData<AuthUser & { profile?: ProfileSummary | null }>(
        qk.authProfile,
        (current) =>
          current
            ? {
                ...current,
                profile: {
                  id: profile.id,
                  full_name: profile.full_name,
                  profile_type: profile.profile_type,
                  gender_biologic: profile.gender_biologic,
                  date_of_birth: profile.date_of_birth,
                  view_mode_preference: profile.view_mode_preference,
                },
              }
            : current
      );
      setEditing(false);
      setSaved(true);
    },
  });
  const profile = profileQuery.data;

  return (
    <div className="space-y-6 pb-4 text-text-main">
      <header className="border-b border-border-subtle pb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-vitaly-primary">
          Sua conta Vitaly
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Meu perfil
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Gerencie seus dados, sua família e sua experiência de cuidado.
        </p>
      </header>
      {saved && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-vitaly-border bg-vitaly-light px-4 py-3 text-sm font-medium text-vitaly-primary"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          Seu perfil foi atualizado com sucesso.
        </div>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-5" aria-label="Resumo da conta">
          <section className={`${panel} overflow-hidden`}>
            <div
              aria-hidden="true"
              className="h-24 bg-gradient-to-br from-vitaly-primary to-vitaly-dark"
            />
            <div className="px-5 pb-5">
              <span
                aria-hidden="true"
                className="relative -mt-9 mb-4 flex h-18 w-18 items-center justify-center rounded-2xl border-4 border-surface-card bg-vitaly-light text-2xl font-semibold text-vitaly-primary"
              >
                {profile ? (
                  initials(profile.full_name)
                ) : (
                  <UserRound className="h-7 w-7" />
                )}
              </span>
              <h2 className="break-words text-lg font-semibold">
                {profile?.full_name ?? 'Seu perfil'}
              </h2>
              <p className="mt-1 break-all text-sm text-text-muted">
                {user?.email}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-vitaly-light px-3 py-1 text-xs font-medium text-vitaly-primary">
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Titular da conta
              </span>
              <div className="mt-5 border-t border-border-subtle pt-4">
                <p className="text-xs text-text-muted">
                  Dependentes vinculados
                </p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {dependents.isSuccess ? dependents.data.length : '—'}
                </p>
              </div>
            </div>
          </section>
          <Link
            to={ROUTE_PATHS.PRONTUARIOS}
            onClick={() => {
              if (profile) setActiveProfile(profile);
            }}
            aria-disabled={!profile}
            className={`${panel} flex items-center gap-3 p-5 text-sm font-semibold transition hover:border-vitaly-border ${focus} ${!profile ? 'pointer-events-none opacity-50' : ''}`}
          >
            <FileText
              className="h-5 w-5 text-vitaly-primary"
              aria-hidden="true"
            />
            Meu prontuário{' '}
            <ArrowRight
              className="ml-auto h-4 w-4 text-text-muted"
              aria-hidden="true"
            />
          </Link>
          <div className="rounded-2xl border border-vitaly-border bg-vitaly-light p-5">
            <ShieldCheck
              className="mb-3 h-5 w-5 text-vitaly-primary"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold">Seus dados, organizados</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Mantenha seu cadastro atualizado para facilitar a identificação
              nos registros de saúde.
            </p>
          </div>
        </aside>
        <div className="min-w-0 space-y-6">
          <section
            aria-labelledby="personal-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <Heading
                icon={UserRound}
                title="Dados pessoais"
                description="Informações do titular da conta"
                id="personal-title"
              />
              {profile && !editing && (
                <button
                  type="button"
                  onClick={() => {
                    update.reset();
                    setSaved(false);
                    setEditing(true);
                  }}
                  className={secondary}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Editar dados
                </button>
              )}
            </div>
            {profileQuery.isPending ? (
              <Loading />
            ) : profileQuery.isError ? (
              <LoadError retry={() => void profileQuery.refetch()} />
            ) : (
              profile &&
              (editing ? (
                <ProfileForm
                  key={profile.id}
                  profile={profile}
                  email={user?.email ?? ''}
                  pending={update.isPending}
                  error={update.error}
                  onCancel={() => {
                    setEditing(false);
                    update.reset();
                  }}
                  onSave={(payload) => update.mutate(payload)}
                />
              ) : (
                <>
                  <dl className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
                    <Info
                      icon={UserRound}
                      label="Nome completo"
                      value={profile.full_name}
                    />
                    <Info
                      icon={Mail}
                      label="E-mail da conta"
                      value={user?.email ?? 'Não informado'}
                    />
                    <Info
                      icon={CalendarDays}
                      label="Data de nascimento"
                      value={formatDate(profile.date_of_birth)}
                    />
                    <Info
                      icon={Fingerprint}
                      label="CPF"
                      value={maskCpf(profile.cpf)}
                    />
                    <Info
                      icon={UserRound}
                      label="Sexo biológico"
                      value={
                        profile.gender_biologic === 'M'
                          ? 'Masculino'
                          : profile.gender_biologic === 'F'
                            ? 'Feminino'
                            : 'Não informado'
                      }
                    />
                    <Info
                      icon={CalendarDays}
                      label="Cadastro criado em"
                      value={formatDate(profile.created_at)}
                    />
                  </dl>
                  <p className="mt-6 border-t border-border-subtle pt-4 text-xs text-text-muted">
                    Última atualização em {formatDate(profile.updated_at)}.
                  </p>
                </>
              ))
            )}
          </section>

          <section
            aria-labelledby="dependents-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <Heading
                icon={Users}
                title="Meus dependentes"
                description="Pessoas vinculadas à sua conta"
                id="dependents-title"
              />
              <Link to={ROUTE_PATHS.DEPENDENT_NEW} className={secondary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar dependente
              </Link>
            </div>
            {dependents.isPending ? (
              <Loading />
            ) : dependents.isError ? (
              <LoadError retry={() => void dependents.refetch()} />
            ) : dependents.data.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {dependents.data.map((dependent) => (
                  <article
                    key={dependent.id}
                    className="rounded-xl border border-border-subtle p-4"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-vitaly-light text-sm font-semibold text-vitaly-primary"
                      >
                        {initials(dependent.full_name)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-semibold">
                          {dependent.full_name}
                        </h3>
                        <p className="mt-1 text-xs text-text-muted">
                          {dependentLabels[dependent.profile_type] ??
                            'Dependente'}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-text-muted">
                      Nascimento: {formatDate(dependent.date_of_birth)}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                      <Link
                        to={generatePath(ROUTE_PATHS.DEPENDENT_DETAIL, {
                          id: dependent.id,
                        })}
                        className={`flex min-h-11 items-center gap-1 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
                      >
                        Ver perfil{' '}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        to={generatePath(ROUTE_PATHS.DEPENDENT_EDIT, {
                          id: dependent.id,
                        })}
                        aria-label={`Editar perfil de ${dependent.full_name}`}
                        className={`flex h-11 w-11 items-center justify-center rounded-xl text-text-muted transition hover:bg-vitaly-light ${focus}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border-subtle px-5 py-8 text-center">
                <Users
                  className="mx-auto mb-3 h-7 w-7 text-vitaly-primary"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold">
                  Sua rede de cuidado começa aqui
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
                  Adicione um dependente para organizar seus dados e acompanhar
                  os registros de saúde.
                </p>
              </div>
            )}
          </section>

          <section
            aria-labelledby="preferences-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <Heading
              icon={Type}
              title="Preferências de visualização"
              description="Ajustes salvos neste navegador"
              id="preferences-title"
            />
            <div className="mt-2 divide-y divide-border-subtle">
              <Preference
                icon={Moon}
                label="Modo escuro"
                description="Use uma aparência com fundo escuro."
                checked={isDark}
                onChange={toggleDarkMode}
              />
              <Preference
                icon={Type}
                label="Leitura ampliada"
                description="Aumente o tamanho dos textos para facilitar a leitura."
                checked={isElderly}
                onChange={toggleElderlyMode}
              />
            </div>
          </section>
          <section
            aria-labelledby="security-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <Heading
              icon={ShieldCheck}
              title="Acesso e privacidade"
              description="Cuide do acesso à sua conta"
              id="security-title"
            />
            <div className="mt-2 divide-y divide-border-subtle">
              <ActionButton
                icon={KeyRound}
                title="Alterar senha"
                description="Troque a senha da sua conta agora mesmo."
                onClick={() => setPasswordModalOpen(true)}
              />
              <ActionLink
                icon={ShieldCheck}
                title="Política de privacidade"
                description="Saiba como suas informações são tratadas."
                to={ROUTE_PATHS.PRIVACY}
              />
            </div>
          </section>
        </div>
      </div>
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  );
}

function ProfileForm({
  profile,
  email,
  pending,
  error,
  onCancel,
  onSave,
}: {
  profile: Profile;
  email: string;
  pending: boolean;
  error: unknown;
  onCancel: () => void;
  onSave: (payload: UpdateProfilePayload) => void;
}) {
  const [name, setName] = useState(profile.full_name);
  const [cpf, setCpf] = useState(profile.cpf?.replace(/\D/g, '') ?? '');
  const [birth, setBirth] = useState(profile.date_of_birth);
  const [gender, setGender] = useState(profile.gender_biologic);
  const [validation, setValidation] = useState('');
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setValidation('Informe seu nome completo.');
      return;
    }
    if (!birth || birth > today) {
      setValidation('Informe uma data de nascimento válida.');
      return;
    }
    if (cpf && cpf.length !== 11) {
      setValidation('O CPF deve conter 11 dígitos.');
      return;
    }
    setValidation('');
    onSave({
      full_name: name.trim(),
      date_of_birth: birth,
      gender_biologic: gender,
      ...(cpf !== (profile.cpf?.replace(/\D/g, '') ?? '') ? { cpf } : {}),
    });
  }
  let serverError = '';
  if (error) {
    serverError =
      'Não foi possível salvar. Confira os dados e tente novamente.';
    if (isAxiosError<Record<string, unknown>>(error) && error.response?.data) {
      const messages = Object.values(error.response.data).flatMap((value) =>
        typeof value === 'string'
          ? [value]
          : Array.isArray(value)
            ? value.filter((item): item is string => typeof item === 'string')
            : []
      );
      if (messages.length) serverError = messages.join(' ');
    }
  }
  return (
    <form
      onSubmit={submit}
      aria-label="Editar dados pessoais"
      aria-busy={pending}
    >
      <fieldset disabled={pending} className="space-y-5">
        <legend className="sr-only">Informações pessoais</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nome completo" id="profile-full-name">
            <input
              id="profile-full-name"
              autoComplete="name"
              required
              maxLength={255}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={input}
            />
          </Field>
          <Field label="Data de nascimento" id="profile-birth">
            <input
              id="profile-birth"
              type="date"
              autoComplete="bday"
              required
              max={today}
              value={birth}
              onChange={(event) => setBirth(event.target.value)}
              className={input}
            />
          </Field>
          <Field label="CPF" id="profile-cpf">
            <input
              id="profile-cpf"
              inputMode="numeric"
              maxLength={14}
              value={cpf}
              onChange={(event) =>
                setCpf(event.target.value.replace(/\D/g, '').slice(0, 11))
              }
              placeholder="Somente números"
              className={input}
            />
          </Field>
          <Field label="Sexo biológico" id="profile-gender">
            <select
              id="profile-gender"
              value={gender}
              onChange={(event) => setGender(event.target.value as 'M' | 'F')}
              className={input}
            >
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </Field>
        </div>
        <div className="rounded-xl bg-surface-bg p-4">
          <p className="text-xs text-text-muted">E-mail da conta</p>
          <p className="mt-1 break-all text-sm font-medium">{email}</p>
        </div>
      </fieldset>
      {(validation || serverError) && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-sos/5 p-3 text-sm text-sos"
        >
          {validation || serverError}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border-subtle pt-5">
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className={secondary}
        >
          Cancelar
        </button>
        <button type="submit" disabled={pending} className={primary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {pending ? 'Salvando…' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  );
}
function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className="text-xs text-text-muted">{label}</dt>
        <dd className="mt-1.5 break-words text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}
function Heading({
  icon: Icon,
  title,
  description,
  id,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        className="mt-0.5 h-5 w-5 shrink-0 text-vitaly-primary"
        aria-hidden="true"
      />
      <div>
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      </div>
    </div>
  );
}
function Loading() {
  return (
    <div role="status">
      <p className="text-sm text-text-muted">Carregando dados…</p>
      <div
        aria-hidden="true"
        className="mt-3 h-32 rounded-xl bg-surface-bg motion-safe:animate-pulse"
      />
    </div>
  );
}
function LoadError({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <p className="text-sm text-text-muted">
        Não foi possível carregar os dados.
      </p>
      <button
        type="button"
        onClick={retry}
        className={`mt-3 min-h-11 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
      >
        Tentar novamente
      </button>
    </div>
  );
}
function Preference({
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <div className="flex items-start gap-3">
        <Icon
          className="mt-0.5 h-5 w-5 shrink-0 text-text-muted"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-medium">{label}</h3>
          <p className="mt-1 text-xs leading-relaxed text-text-muted">
            {description}
          </p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={onChange}
        className={`flex h-11 w-14 shrink-0 items-center rounded-full p-1.5 transition ${focus} ${checked ? 'bg-vitaly-primary' : 'bg-border-subtle'}`}
      >
        <span
          aria-hidden="true"
          className={`h-7 w-7 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-3' : ''}`}
        />
      </button>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg py-5 text-left transition hover:bg-surface-bg ${focus}`}
    >
      <Icon className="h-5 w-5 shrink-0 text-text-muted" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-muted">
          {description}
        </p>
      </div>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-text-muted"
        aria-hidden="true"
      />
    </button>
  );
}

function ActionLink({
  icon: Icon,
  title,
  description,
  to,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-lg py-5 transition hover:bg-surface-bg ${focus}`}
    >
      <Icon className="h-5 w-5 shrink-0 text-text-muted" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-muted">
          {description}
        </p>
      </div>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-text-muted"
        aria-hidden="true"
      />
    </Link>
  );
}
