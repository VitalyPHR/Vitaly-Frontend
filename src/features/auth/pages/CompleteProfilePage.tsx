import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import api from '@/lib/axios';
import { useAuth } from '@/hooks/useAuth';

export function CompleteProfilePage() {
  const { fetchProfile, logout } = useAuth();
  const [name, setName] = useState('');
  const [birth, setBirth] = useState('');
  const [gender, setGender] = useState('');
  const [cpf, setCpf] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const field = 'mt-2 w-full rounded-xl border border-border-subtle bg-surface-bg p-3 text-text-main';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      // A previous attempt may have saved the profile before the session refresh failed.
      const current = await fetchProfile();
      if (!current) throw new Error('Sua sessão expirou. Entre novamente.');
      if (!current.profile) {
        await api.post('/profiles/', {
          profile_type: 'TITULAR',
          full_name: name.trim(),
          cpf: cpf.replace(/\D/g, ''),
          date_of_birth: birth,
          gender_biologic: gender,
        });
      }
      const updated = await fetchProfile();
      if (!updated?.profile) throw new Error('Não foi possível carregar o perfil. Tente novamente.');
    } catch (failure) {
      const data = isAxiosError(failure) ? failure.response?.data : null;
      const messages = data && typeof data === 'object'
        ? Object.values(data).flat().filter((value): value is string => typeof value === 'string')
        : [];
      setError(messages.join(' ') || (failure instanceof Error ? failure.message : 'Não foi possível salvar seu perfil.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-bg px-4 py-10 text-text-main">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-2xl border border-border-subtle bg-surface-card p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Complete seu perfil</h1>
        <p className="text-sm text-text-muted">Você já entrou. Para usar agenda, tratamentos e prontuário, preencha os dados que faltam no seu perfil.</p>
        <label className="block">Nome completo
          <input className={field} value={name} onChange={(event) => setName(event.target.value)} required maxLength={255} autoComplete="name" disabled={saving} />
        </label>
        <label className="block">CPF
          <input className={field} value={cpf} onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
            setCpf(digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'));
          }} required inputMode="numeric" placeholder="000.000.000-00" pattern="[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}" maxLength={14} disabled={saving} />
        </label>
        <label className="block">Data de nascimento
          <input className={field} type="date" value={birth} onChange={(event) => setBirth(event.target.value)} required max={new Date().toLocaleDateString('en-CA')} autoComplete="bday" disabled={saving} />
        </label>
        <label className="block">Sexo biológico
          <select className={field} value={gender} onChange={(event) => setGender(event.target.value)} required disabled={saving}>
            <option value="">Selecione</option>
            <option value="M">Masculino</option>
            <option value="F">Feminino</option>
          </select>
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving || !name.trim()} className="w-full rounded-xl bg-vitaly-primary p-3 font-semibold text-white disabled:opacity-60">{saving ? 'Salvando…' : 'Salvar e continuar'}</button>
        <button type="button" disabled={saving} onClick={() => void logout()} className="w-full p-2 text-sm underline">Sair da conta</button>
      </form>
    </main>
  );
}
