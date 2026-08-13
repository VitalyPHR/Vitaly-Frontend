import { type FormEvent, type MouseEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/authService';
import { useTheme } from '@/hooks/useTheme';

type ToastType = 'success' | 'error';

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  cpf: string;
  gender: 'M' | 'F';
  birthDate: string;
  terms: boolean;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
}

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { score: 0, label: 'Digite uma senha', percent: 0, color: 'var(--color-text-muted)' };
  }
  if (score === 1) return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  if (score === 2) return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  if (score === 3) return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  return { score, label: 'Senha forte', percent: 100, color: 'var(--color-vitaly-primary)' };
}

export function LoginPage() {
  const navigate = useNavigate();
  const { mode, isDark, isElderly } = useTheme();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: '',
    password: '',
    remember: false,
  });
  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    cpf: '',
    gender: 'M',
    birthDate: '',
    terms: false,
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(registerForm.password),
    [registerForm.password]
  );

  const applyCpfMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return cleaned.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    if (cleaned.length <= 9) return cleaned.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 11) return;
    const masked = applyCpfMask(raw);
    setRegisterForm((prev) => ({ ...prev, cpf: masked }));
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { email, password } = loginForm;

    if (!email || !password) {
      setToast({ message: 'Preencha todos os campos.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    try {
      await authService.login(email, password);
      setToast({ message: 'Login realizado com sucesso!', type: 'success' });
      navigate('/');
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || 'Erro ao fazer login.';
      setToast({ message, type: 'error' });
    }
  };

  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword, cpf, gender, birthDate, terms } = registerForm;

    if (!name || !email || !password || !confirmPassword || !birthDate) {
      setToast({ message: 'Preencha todos os campos obrigatórios.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    if (password.length < 14) {
      setToast({ message: 'A senha precisa ter pelo menos 14 caracteres.', type: 'error' });
      return;
    }

    if (password !== confirmPassword) {
      setToast({ message: 'As senhas não coincidem.', type: 'error' });
      return;
    }

    // Validação de CPF (obrigatório ou opcional)
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length === 0) {
      setToast({ message: 'CPF é obrigatório.', type: 'error' });
      return;
    }
    if (cleanCpf.length !== 11) {
      setToast({ message: 'CPF deve ter 11 dígitos.', type: 'error' });
      return;
    }

    // Idade mínima (opcional)
    const birthDateObj = new Date(birthDate);
    const age = new Date().getFullYear() - birthDateObj.getFullYear();
    if (age < 16) {
      setToast({ message: 'Você deve ter pelo menos 16 anos.', type: 'error' });
      return;
    }

    if (!terms) {
      setToast({ message: 'Você precisa aceitar os termos e a política de privacidade.', type: 'error' });
      return;
    }

    try {
      await authService.register({
        email,
        password1: password,
        password2: confirmPassword,
        full_name: name,
        cpf: cleanCpf,                 // só números
        gender_biologic: gender,
        date_of_birth: birthDate,      // YYYY-MM-DD
        terms_accepted: terms,
        marketing_consent: false,
      });

      setToast({ message: 'Cadastro realizado com sucesso!', type: 'success' });
      setActiveTab('login');
      setRegisterForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        cpf: '',
        gender: 'M',
        birthDate: '',
        terms: false,
      });
    } catch (error: any) {
      const message = error?.response?.data?.detail 
        || error?.response?.data?.message 
        || 'Erro ao cadastrar.';
      setToast({ message, type: 'error' });
    }
  };

  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setToast({ message: 'A recuperação de senha será integrada ao backend.', type: 'success' });
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--color-surface-bg)] text-[var(--color-text-main)] font-sans">
      {/* ============================================================ */}
      {/* Seção de boas-vindas (esquerda) – esconde em mobile */}
      {/* ============================================================ */}
      <section className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#0e7168] to-[#1e9384] text-white relative overflow-hidden">
        {/* Efeitos decorativos */}
        <div className="absolute w-[400px] h-[400px] rounded-full bg-white/5 -top-40 -right-40" />
        <div className="absolute w-[300px] h-[300px] rounded-full bg-white/4 -bottom-40 -left-40" />

        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">
              ♥
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-widest">VITALY</h1>
              <span className="block text-xs opacity-75">Health Track</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <span className="inline-block px-4 py-2 bg-white/15 rounded-full text-sm mb-6">
            Sua saúde. Suas informações. Seu cuidado.
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-5">
            Cuidar da sua saúde ficou mais simples.
          </h2>
          <p className="text-lg opacity-90 max-w-md leading-relaxed">
            Organize seus medicamentos, tratamentos e informações importantes de saúde em
            um único lugar, com segurança e praticidade.
          </p>

          <div className="mt-10 space-y-5">
            {[
              { icon: '✓', title: 'Informações organizadas', desc: 'Tenha seus dados de saúde sempre acessíveis.' },
              { icon: '+', title: 'Cuidado preventivo', desc: 'Acompanhe tratamentos e medicamentos.' },
              { icon: '♥', title: 'Emergência quando importa', desc: 'Acesse informações críticas rapidamente.' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <span className="min-w-[36px] h-9 rounded-xl bg-white/15 flex items-center justify-center font-bold">
                  {item.icon}
                </span>
                <div>
                  <strong className="block">{item.title}</strong>
                  <p className="text-sm opacity-70">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="relative z-10 flex justify-between text-xs opacity-65">
          <span>VITALY Health Track</span>
          <span>© 2026</span>
        </footer>
      </section>

      {/* ============================================================ */}
      {/* Seção do formulário (direita) */}
      {/* ============================================================ */}
      <section className="flex items-center justify-center p-6 md:p-10 bg-[var(--color-surface-card)]">
        <div className="w-full max-w-md">
          {/* Logo mobile (aparece só em telas pequenas) */}
          <div className="lg:hidden mb-6 w-12 h-12 bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)] rounded-xl flex items-center justify-center text-2xl">
            ♥
          </div>

          {/* ==================== LOGIN ==================== */}
          <div className={activeTab === 'login' ? 'block animate-fadeIn' : 'hidden'}>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-[var(--color-text-main)]">Bem-vindo de volta!</h2>
              <p className="text-[var(--color-text-muted)] text-sm">Entre na sua conta para continuar cuidando da sua saúde.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label htmlFor="loginEmail" className="block text-sm font-semibold mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  id="loginEmail"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                  placeholder="seuemail@exemplo.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="loginPassword" className="text-sm font-semibold">Senha</label>
                  <a href="#" onClick={handleForgotPassword} className="text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline">
                    Esqueci minha senha
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    id="loginPassword"
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                    placeholder="Digite sua senha"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] p-1"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                  >
                    {showLoginPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={loginForm.remember}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, remember: e.target.checked }))}
                  className="w-4 h-4 accent-[var(--color-vitaly-primary)]"
                />
                <label htmlFor="remember" className="text-sm text-[var(--color-text-muted)]">Lembrar de mim</label>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[var(--color-vitaly-primary)] text-white font-bold hover:bg-[var(--color-vitaly-dark)] transition shadow-lg hover:shadow-[var(--color-vitaly-primary)]/20 active:scale-[0.98]"
              >
                Entrar
              </button>
            </form>

            <div className="flex items-center gap-4 my-6 text-xs text-[var(--color-text-muted)]">
              <hr className="flex-1 border-[var(--color-border-subtle)]" />
              <span>ou</span>
              <hr className="flex-1 border-[var(--color-border-subtle)]" />
            </div>

            <button className="w-full h-12 rounded-xl border border-[var(--color-border-subtle)] bg-white hover:bg-[var(--color-surface-bg)] transition flex items-center justify-center gap-2 font-semibold text-[var(--color-text-main)]">
              <span className="text-lg font-bold text-[#4285f4]">G</span>
              Continuar com Google
            </button>

            <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
              Ainda não possui uma conta?{' '}
              <button type="button" className="text-[var(--color-vitaly-primary)] font-bold hover:underline" onClick={() => setActiveTab('register')}>
                Criar minha conta
              </button>
            </p>
          </div>

          {/* ==================== REGISTRO ==================== */}
          <div className={activeTab === 'register' ? 'block animate-fadeIn' : 'hidden'}>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-[var(--color-text-main)]">Crie sua conta</h2>
              <p className="text-[var(--color-text-muted)] text-sm">Comece a cuidar melhor da sua saúde com o VITALY.</p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              <div>
                <label htmlFor="registerName" className="block text-sm font-semibold mb-1.5">
                  Nome completo
                </label>
                <input
                  type="text"
                  id="registerName"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                  placeholder="Digite seu nome completo"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="registerEmail" className="block text-sm font-semibold mb-1.5">
                  E-mail <span className="text-xs text-[var(--color-text-muted)]">(obrigatório)</span>
                </label>
                <input
                  type="email"
                  id="registerEmail"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                  placeholder="seuemail@exemplo.com"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="registerPassword" className="block text-sm font-semibold mb-1.5">
                  Crie uma senha
                </label>
                <div className="relative">
                  <input
                    type={showRegisterPassword ? 'text' : 'password'}
                    id="registerPassword"
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                    placeholder="Crie uma senha segura"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] p-1"
                    onClick={() => setShowRegisterPassword((prev) => !prev)}
                  >
                    {showRegisterPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <div className="mt-2">
                  <div className="w-full h-1 bg-[var(--color-border-subtle)] rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${passwordStrength.percent}%`,
                        backgroundColor: passwordStrength.color,
                      }}
                    />
                  </div>
                  <small className="text-xs text-[var(--color-text-muted)]">{passwordStrength.label}</small>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold mb-1.5">
                  Confirme sua senha
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                    placeholder="Digite a senha novamente"
                    value={registerForm.confirmPassword}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] p-1"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              {/* CPF */}
              <div>
                <label htmlFor="cpf" className="block text-sm font-semibold mb-1.5">
                  CPF <span className="text-xs text-[var(--color-text-muted)]">(obrigatório)</span>
                </label>
                <input
                  type="text"
                  id="cpf"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                  placeholder="000.000.000-00"
                  value={registerForm.cpf}
                  onChange={handleCpfChange}
                  maxLength={14}
                />
              </div>

              {/* Gênero */}
              <div>
                <label className="block text-sm font-semibold mb-1.5">Gênero</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="gender"
                      value="M"
                      checked={registerForm.gender === 'M'}
                      onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'M' }))}
                      className="accent-[var(--color-vitaly-primary)] w-4 h-4"
                    />
                    Masculino
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="gender"
                      value="F"
                      checked={registerForm.gender === 'F'}
                      onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'F' }))}
                      className="accent-[var(--color-vitaly-primary)] w-4 h-4"
                    />
                    Feminino
                  </label>
                </div>
              </div>

              {/* Data de Nascimento */}
              <div>
                <label htmlFor="birthDate" className="block text-sm font-semibold mb-1.5">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  id="birthDate"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-vitaly-primary)] focus:border-transparent transition"
                  value={registerForm.birthDate}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                  required
                />
              </div>

              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={registerForm.terms}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, terms: e.target.checked }))}
                  className="w-4 h-4 mt-1 accent-[var(--color-vitaly-primary)]"
                  required
                />
                <label htmlFor="terms" className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                  Li e concordo com os <a href="#" className="text-[var(--color-vitaly-primary)] font-semibold hover:underline">Termos de Uso</a> e com a{' '}
                  <a href="#" className="text-[var(--color-vitaly-primary)] font-semibold hover:underline">Política de Privacidade</a> do VITALY.
                </label>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[var(--color-vitaly-primary)] text-white font-bold hover:bg-[var(--color-vitaly-dark)] transition shadow-lg hover:shadow-[var(--color-vitaly-primary)]/20 active:scale-[0.98]"
              >
                Criar minha conta
              </button>
            </form>

            <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
              Já possui uma conta?{' '}
              <button type="button" className="text-[var(--color-vitaly-primary)] font-bold hover:underline" onClick={() => setActiveTab('login')}>
                Fazer login
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* Toast */}
      {/* ============================================================ */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 px-5 py-4 rounded-xl text-white shadow-2xl transition-all duration-300 ${
            toast.type === 'success' ? 'bg-[var(--color-success)]' : 'bg-[var(--color-sos)]'
          }`}
          role="alert"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </main>
  );
}