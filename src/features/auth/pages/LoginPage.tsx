import { type FormEvent, type MouseEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../../services/authService';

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
    return { score: 0, label: 'Digite uma senha', percent: 0, color: '#a3b0ad' };
  }

  if (score === 1) {
    return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  }

  if (score === 2) {
    return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  }

  if (score === 3) {
    return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  }

  return { score, label: 'Senha forte', percent: 100, color: '#147d72' };
}

export function LoginPage() {
  const navigate = useNavigate();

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
    terms: false,
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(
    () => getPasswordStrength(registerForm.password),
    [registerForm.password]
  );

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

    const { name, email, password, confirmPassword, terms } = registerForm;

    if (!name || !email || !password || !confirmPassword) {
      setToast({ message: 'Preencha todos os campos.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    if (password.length < 8) {
      setToast({ message: 'A senha precisa ter pelo menos 8 caracteres.', type: 'error' });
      return;
    }

    if (password !== confirmPassword) {
      setToast({ message: 'As senhas não coincidem.', type: 'error' });
      return;
    }

    if (!terms) {
      setToast({
        message: 'Você precisa aceitar os termos e a política de privacidade.',
        type: 'error',
      });
      return;
    }

    try {
      await authService.register({
        email,
        password1: password,
        password2: confirmPassword,
        full_name: name,
        gender_biologic: 'M',
        date_of_birth: '1990-01-01',
        terms_accepted: true,
        marketing_consent: false,
      });

      setToast({ message: 'Cadastro realizado com sucesso!', type: 'success' });
      setActiveTab('login');
      setRegisterForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        terms: false,
      });
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.response?.data?.message || 'Erro ao cadastrar.';
      setToast({ message, type: 'error' });
    }
  };

  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setToast({ message: 'A recuperação de senha será integrada ao backend.', type: 'success' });
  };

  return (
    <>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
          --primary: #147d72;
          --primary-dark: #0d5f57;
          --primary-light: #e7f5f2;
          --secondary: #42b883;
          --background: #f4f8f7;
          --white: #ffffff;
          --text: #203330;
          --text-light: #6d7c79;
          --border: #d9e5e2;
          --error: #d9534f;
          --success: #2e9d6f;
          --shadow: 0 20px 50px rgba(22, 67, 61, 0.10);
          --radius: 18px;
        }
        body {
          min-height: 100vh;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          background: var(--background);
          color: var(--text);
        }
        .auth-container {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        .welcome-section {
          background: linear-gradient(145deg, #0e7168, #147d72 55%, #1e9384);
          color: white;
          padding: 48px 10%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        .welcome-section::before,
        .welcome-section::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
        }
        .welcome-section::before {
          width: 400px;
          height: 400px;
          top: -150px;
          right: -150px;
        }
        .welcome-section::after {
          width: 300px;
          height: 300px;
          bottom: -120px;
          left: -100px;
          background: rgba(255, 255, 255, 0.04);
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 14px;
          position: relative;
          z-index: 2;
        }
        .brand-icon {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.18);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 25px;
        }
        .brand h1 {
          font-size: 24px;
          letter-spacing: 3px;
        }
        .brand span {
          display: block;
          font-size: 12px;
          opacity: 0.75;
          margin-top: 2px;
        }
        .welcome-content {
          max-width: 520px;
          position: relative;
          z-index: 2;
        }
        .welcome-tag {
          display: inline-block;
          padding: 8px 14px;
          background: rgba(255, 255, 255, 0.12);
          border-radius: 50px;
          font-size: 13px;
          margin-bottom: 24px;
        }
        .welcome-content h2 {
          font-size: clamp(32px, 4vw, 50px);
          line-height: 1.1;
          margin-bottom: 20px;
          letter-spacing: -1px;
        }
        .welcome-content > p {
          font-size: 17px;
          line-height: 1.7;
          opacity: 0.88;
          max-width: 470px;
        }
        .benefits {
          margin-top: 38px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .benefit {
          display: flex;
          gap: 14px;
          align-items: flex-start;
        }
        .benefit-icon {
          min-width: 36px;
          height: 36px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.14);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }
        .benefit strong { display: block; margin-bottom: 4px; }
        .benefit p { font-size: 13px; opacity: 0.72; }
        .welcome-footer {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          opacity: 0.65;
          position: relative;
          z-index: 2;
        }
        .form-section {
          background: var(--white);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
        }
        .form-wrapper {
          width: 100%;
          max-width: 440px;
        }
        .form-content {
          display: none;
        }
        .form-content.active {
          display: block;
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .form-header { margin-bottom: 32px; }
        .mobile-logo { display: none; }
        .form-header h2 {
          font-size: 30px;
          margin-bottom: 8px;
          color: var(--text);
        }
        .form-header p {
          color: var(--text-light);
          line-height: 1.6;
          font-size: 14px;
        }
        .input-group { margin-bottom: 20px; }
        .input-group label,
        .label-row label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        input[type='email'],
        input[type='text'],
        input[type='password'] {
          width: 100%;
          height: 52px;
          border: 1px solid var(--border);
          border-radius: 11px;
          padding: 0 16px;
          font-size: 15px;
          color: var(--text);
          background: #fcfdfd;
          outline: none;
          transition: 0.2s;
        }
        input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 4px rgba(20, 125, 114, 0.10);
          background: white;
        }
        input::placeholder { color: #a3b0ad; }
        .label-row { display: flex; justify-content: space-between; align-items: center; }
        .label-row a {
          color: var(--primary);
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
        }
        .label-row a:hover { text-decoration: underline; }
        .password-wrapper { position: relative; }
        .password-wrapper input { padding-right: 52px; }
        .toggle-password {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          cursor: pointer;
          color: var(--text-light);
          font-size: 16px;
          padding: 8px;
        }
        .remember-row { margin: -4px 0 22px; }
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-light);
          font-size: 13px;
          cursor: pointer;
        }
        input[type='checkbox'] {
          width: 17px;
          height: 17px;
          accent-color: var(--primary);
        }
        .primary-button {
          width: 100%;
          height: 52px;
          border: none;
          border-radius: 11px;
          background: var(--primary);
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }
        .primary-button:hover {
          background: var(--primary-dark);
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(20, 125, 114, 0.20);
        }
        .primary-button:active { transform: translateY(0); }
        .divider {
          display: flex;
          align-items: center;
          gap: 14px;
          margin: 25px 0;
          color: #a3b0ad;
          font-size: 12px;
        }
        .divider::before,
        .divider::after {
          content: "";
          height: 1px;
          flex: 1;
          background: var(--border);
        }
        .social-button {
          width: 100%;
          height: 50px;
          border: 1px solid var(--border);
          background: white;
          border-radius: 11px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          color: var(--text);
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          transition: 0.2s;
        }
        .social-button:hover { background: var(--background); }
        .social-button span {
          font-size: 18px;
          font-weight: bold;
          color: #4285f4;
        }
        .switch-text {
          text-align: center;
          color: var(--text-light);
          font-size: 13px;
          margin-top: 28px;
        }
        .link-button {
          border: none;
          background: none;
          color: var(--primary);
          font-weight: 700;
          cursor: pointer;
          font-size: inherit;
        }
        .link-button:hover { text-decoration: underline; }
        .password-strength { margin-top: 8px; }
        .strength-bar {
          width: 100%;
          height: 4px;
          background: #e8eeec;
          border-radius: 10px;
          overflow: hidden;
        }
        .strength-bar span {
          display: block;
          height: 100%;
          width: 0%;
          transition: 0.3s;
          background: ${passwordStrength.color};
        }
        .password-strength small {
          display: block;
          margin-top: 5px;
          font-size: 11px;
          color: var(--text-light);
        }
        .terms-label {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin: 10px 0 22px;
          color: var(--text-light);
          font-size: 12px;
          line-height: 1.5;
          cursor: pointer;
        }
        .terms-label a {
          color: var(--primary);
          font-weight: 600;
          text-decoration: none;
        }
        .toast {
          position: fixed;
          right: 25px;
          bottom: 25px;
          background: var(--text);
          color: white;
          padding: 15px 20px;
          border-radius: 10px;
          font-size: 14px;
          box-shadow: var(--shadow);
          transform: translateY(100px);
          opacity: 0;
          pointer-events: none;
          transition: 0.3s;
          z-index: 100;
        }
        .toast.show {
          transform: translateY(0);
          opacity: 1;
        }
        .toast.success { background: var(--success); }
        .toast.error { background: var(--error); }
        @media (max-width: 900px) {
          .auth-container { grid-template-columns: 1fr; }
          .welcome-section { display: none; }
          .form-section {
            min-height: 100vh;
            padding: 30px 20px;
          }
          .mobile-logo {
            width: 46px;
            height: 46px;
            background: var(--primary-light);
            color: var(--primary);
            border-radius: 13px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            font-size: 22px;
          }
        }
        @media (max-width: 480px) {
          .form-section { padding: 25px 18px; align-items: flex-start; }
          .form-wrapper { margin-top: 30px; }
          .form-header h2 { font-size: 26px; }
          .form-header { margin-bottom: 25px; }
        }
      `}</style>

      <main className="auth-container">
        <section className="welcome-section">
          <div className="brand">
            <div className="brand-icon">♥</div>
            <div>
              <h1>VITALY</h1>
              <span>Health Track</span>
            </div>
          </div>

          <div className="welcome-content">
            <span className="welcome-tag">Sua saúde. Suas informações. Seu cuidado.</span>
            <h2>Cuidar da sua saúde ficou mais simples.</h2>
            <p>
              Organize seus medicamentos, tratamentos e informações importantes de saúde em
              um único lugar, com segurança e praticidade.
            </p>

            <div className="benefits">
              <div className="benefit">
                <span className="benefit-icon">✓</span>
                <div>
                  <strong>Informações organizadas</strong>
                  <p>Tenha seus dados de saúde sempre acessíveis.</p>
                </div>
              </div>

              <div className="benefit">
                <span className="benefit-icon">+</span>
                <div>
                  <strong>Cuidado preventivo</strong>
                  <p>Acompanhe tratamentos e medicamentos.</p>
                </div>
              </div>

              <div className="benefit">
                <span className="benefit-icon">♥</span>
                <div>
                  <strong>Emergência quando importa</strong>
                  <p>Acesse informações críticas rapidamente.</p>
                </div>
              </div>
            </div>
          </div>

          <footer className="welcome-footer">
            <span>VITALY Health Track</span>
            <span>© 2026</span>
          </footer>
        </section>

        <section className="form-section">
          <div className="form-wrapper">
            <div className={`form-content ${activeTab === 'login' ? 'active' : ''}`}>
              <div className="form-header">
                <span className="mobile-logo">♥</span>
                <h2>Bem-vindo de volta!</h2>
                <p>Entre na sua conta para continuar cuidando da sua saúde.</p>
              </div>

              <form onSubmit={handleLoginSubmit}>
                <div className="input-group">
                  <label htmlFor="loginEmail">E-mail</label>
                  <input
                    type="email"
                    id="loginEmail"
                    name="email"
                    placeholder="seuemail@exemplo.com"
                    autoComplete="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="input-group">
                  <div className="label-row">
                    <label htmlFor="loginPassword">Senha</label>
                    <a href="#" onClick={handleForgotPassword}>Esqueci minha senha</a>
                  </div>

                  <div className="password-wrapper">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      id="loginPassword"
                      name="password"
                      placeholder="Digite sua senha"
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      aria-label={showLoginPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                    >
                      ◉
                    </button>
                  </div>
                </div>

                <div className="remember-row">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={loginForm.remember}
                      onChange={(e) =>
                        setLoginForm((prev) => ({ ...prev, remember: e.target.checked }))
                      }
                    />
                    <span>Lembrar de mim</span>
                  </label>
                </div>

                <button type="submit" className="primary-button">Entrar</button>
              </form>

              <div className="divider">
                <span>ou</span>
              </div>

              <button type="button" className="social-button">
                <span>G</span>
                Continuar com Google
              </button>

              <p className="switch-text">
                Ainda não possui uma conta?{' '}
                <button type="button" className="link-button" onClick={() => setActiveTab('register')}>
                  Criar minha conta
                </button>
              </p>
            </div>

            <div className={`form-content ${activeTab === 'register' ? 'active' : ''}`}>
              <div className="form-header">
                <span className="mobile-logo">♥</span>
                <h2>Crie sua conta</h2>
                <p>Comece a cuidar melhor da sua saúde com o VITALY.</p>
              </div>

              <form onSubmit={handleRegisterSubmit}>
                <div className="input-group">
                  <label htmlFor="registerName">Nome completo</label>
                  <input
                    type="text"
                    id="registerName"
                    name="name"
                    placeholder="Digite seu nome completo"
                    autoComplete="name"
                    value={registerForm.name}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="registerEmail">E-mail</label>
                  <input
                    type="email"
                    id="registerEmail"
                    name="email"
                    placeholder="seuemail@exemplo.com"
                    autoComplete="email"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="registerPassword">Crie uma senha</label>
                  <div className="password-wrapper">
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      id="registerPassword"
                      name="password"
                      placeholder="Crie uma senha segura"
                      autoComplete="new-password"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({ ...prev, password: e.target.value }))
                      }
                      required
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      aria-label={showRegisterPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                    >
                      ◉
                    </button>
                  </div>

                  <div className="password-strength">
                    <div className="strength-bar">
                      <span style={{ width: `${passwordStrength.percent}%` }} />
                    </div>
                    <small>{passwordStrength.label}</small>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="confirmPassword">Confirme sua senha</label>
                  <div className="password-wrapper">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      placeholder="Digite a senha novamente"
                      autoComplete="new-password"
                      value={registerForm.confirmPassword}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      required
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      aria-label={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      ◉
                    </button>
                  </div>
                </div>

                <label className="terms-label">
                  <input
                    type="checkbox"
                    checked={registerForm.terms}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({ ...prev, terms: e.target.checked }))
                    }
                    required
                  />
                  <span>
                    Li e concordo com os <a href="#">Termos de Uso</a> e com a{' '}
                    <a href="#">Política de Privacidade</a> do VITALY.
                  </span>
                </label>

                <button type="submit" className="primary-button">Criar minha conta</button>
              </form>

              <p className="switch-text">
                Já possui uma conta?{' '}
                <button type="button" className="link-button" onClick={() => setActiveTab('login')}>
                  Fazer login
                </button>
              </p>
            </div>
          </div>
        </section>
      </main>

      {toast && (
        <div className={`toast show ${toast.type}`} role="alert" aria-live="polite">
          {toast.message}
        </div>
      )}
    </>
  );
}
