import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { LegalModal, type LegalDocument } from '@/components/auth/LegalModal';
import { useAuth } from '@/hooks/useAuth';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { authService } from '@/services/authService';
import { authErrorMessage } from '../authError';

export function CompleteProfilePage() {
  const { fetchProfile } = useAuth();
  const [name, setName] = useState('');
  const [birth, setBirth] = useState('');
  const [gender, setGender] = useState<'M' | 'F' | ''>('');
  const [cpf, setCpf] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [healthData, setHealthData] = useState(false);
  const [document, setDocument] = useState<LegalDocument | null>(null);
  const field = 'mt-2 w-full rounded-xl border border-border-subtle bg-surface-bg p-3 text-text-main';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !gender || !terms || !privacy || !healthData) return;
    setSaving(true);
    setError('');
    try {
      await authService.completeProfile({
        full_name: name.trim(),
        cpf: cpf.replace(/\D/g, '') || undefined,
        date_of_birth: birth,
        gender_biologic: gender,
        terms_accepted: terms,
        privacy_accepted: privacy,
        health_data_accepted: healthData,
      });
      const updated = await fetchProfile();
      if (!updated?.profile || updated.profile_setup_required) {
        setError('Não foi possível carregar o perfil. Tente novamente.');
      }
    } catch (failure) {
      setError(authErrorMessage(failure, 'Não foi possível salvar seu perfil. Tente novamente.'));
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
        <label className="block">CPF (opcional)
          <input className={field} value={cpf} onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
            setCpf(digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'));
          }} inputMode="numeric" placeholder="000.000.000-00" minLength={14} maxLength={14} disabled={saving} />
        </label>
        <label className="block">Data de nascimento
          <input className={field} type="date" value={birth} onChange={(event) => setBirth(event.target.value)} required max={new Date().toLocaleDateString('en-CA')} autoComplete="bday" disabled={saving} />
        </label>
        <label className="block">Sexo biológico
          <select className={field} value={gender} onChange={(event) => {
            const value = event.target.value;
            setGender(value === 'M' || value === 'F' ? value : '');
          }} required disabled={saving}>
            <option value="">Selecione</option>
            <option value="M">Masculino</option>
            <option value="F">Feminino</option>
          </select>
        </label>
        <fieldset disabled={saving} className="space-y-3 text-sm">
          <legend className="mb-2 font-semibold">Termos e consentimento</legend>
          <div className="flex items-start gap-2">
            <input id="profile-terms" type="checkbox" required checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1" />
            <div>
              <label htmlFor="profile-terms">Aceito os Termos de Uso.</label>{' '}
              <button type="button" onClick={() => setDocument('terms')} className="underline">Ler termos</button>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <input id="profile-privacy" type="checkbox" required checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} className="mt-1" />
            <div>
              <label htmlFor="profile-privacy">Li e aceito a Política de Privacidade.</label>{' '}
              <button type="button" onClick={() => setDocument('privacy')} className="underline">Ler política</button>
            </div>
          </div>
          <label className="flex items-start gap-2">
            <input type="checkbox" required checked={healthData} onChange={(event) => setHealthData(event.target.checked)} className="mt-1" />
            <span>Autorizo o tratamento dos meus dados sensíveis de saúde para usar os recursos do Vitaly, conforme a Política de Privacidade.</span>
          </label>
        </fieldset>
        {error && <p role="alert" className="text-sm text-sos">{error}</p>}
        <button type="submit" disabled={saving || !name.trim()} className="w-full rounded-xl bg-vitaly-primary p-3 font-semibold text-white disabled:opacity-60">{saving ? 'Salvando…' : 'Salvar e continuar'}</button>
        {!saving && <Link to={ROUTE_PATHS.LOGOUT} className="block w-full p-2 text-center text-sm underline">Sair da conta</Link>}
      </form>
      <LegalModal
        isOpen={document !== null}
        document={document}
        onClose={() => setDocument(null)}
        onAccept={() => {
          if (document === 'terms') setTerms(true);
          if (document === 'privacy') setPrivacy(true);
          setDocument(null);
        }}
      />
    </main>
  );
}
