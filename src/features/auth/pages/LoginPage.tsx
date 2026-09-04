import { type FormEvent, type MouseEvent, useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

// --- COMPONENTE DA ANIMAÇÃO 3D (CÁPSULAS E FORMAS ORGÂNICAS) ---
function CapsuleMesh({
  position,
  rotation,
  scale,
  speed,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  speed: number;
  color: string;
}) {
  return (
    <Float speed={speed} rotationIntensity={1.2} floatIntensity={1.5}>
      <mesh position={position} rotation={rotation} scale={scale}>
        <capsuleGeometry args={[0.4, 0.8, 16, 16]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.45}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
    </Float>
  );
}

function OrganicBlob({
  position,
  scale,
  speed,
  color,
}: {
  position: [number, number, number];
  scale: number;
  speed: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i);
      const v = pos.getY(i);
      const w = pos.getZ(i);
      const noise = Math.sin(u * 2) * Math.cos(v * 2) * 0.15;
      pos.setXYZ(i, u + noise, v + noise, w + noise);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2 * speed;
    meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.15 * speed;
  });

  return (
    <Float speed={speed * 0.8} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} geometry={geometry} position={position} scale={scale}>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.3}
          roughness={0.4}
        />
      </mesh>
    </Float>
  );
}

function HealthEnvironment() {
  const groupRef = useRef<THREE.Group>(null);

  const capsules = useMemo(() => [
    { position: [-3.2, 1.5, -1] as [number, number, number], rotation: [0.5, 0.8, 0.4] as [number, number, number], scale: 0.9, speed: 1.1, color: "#48cae4" },
    { position: [3.0, -1.2, -1.5] as [number, number, number], rotation: [-0.4, 0.2, 1.1] as [number, number, number], scale: 1.1, speed: 0.9, color: "#1e9384" },
    { position: [-2.8, -2.0, -0.5] as [number, number, number], rotation: [1.2, -0.5, 0.2] as [number, number, number], scale: 0.8, speed: 1.3, color: "#0e7168" },
    { position: [-1.5, 2.8, -2] as [number, number, number], rotation: [0.2, 1.1, -0.6] as [number, number, number], scale: 0.7, speed: 1.0, color: "#48cae4" },
    { position: [1.8, 2.2, -1] as [number, number, number], rotation: [-0.8, 0.4, 0.3] as [number, number, number], scale: 0.85, speed: 1.4, color: "#1e9384" },
    { position: [3.8, 0.5, -2.5] as [number, number, number], rotation: [0.9, -0.2, 0.7] as [number, number, number], scale: 1.0, speed: 0.8, color: "#48cae4" },
    { position: [-4.2, -0.5, -2] as [number, number, number], rotation: [-0.5, -0.7, 0.9] as [number, number, number], scale: 1.2, speed: 0.7, color: "#0e7168" },
    { position: [0.2, -3.0, -1.8] as [number, number, number], rotation: [0.3, 0.5, -0.8] as [number, number, number], scale: 0.75, speed: 1.2, color: "#1e9384" },
    { position: [-1.2, -1.2, -1.2] as [number, number, number], rotation: [0.8, 0.1, 0.5] as [number, number, number], scale: 0.65, speed: 1.5, color: "#48cae4" },
    { position: [1.0, -2.2, -0.8] as [number, number, number], rotation: [-0.6, 0.9, -0.3] as [number, number, number], scale: 0.9, speed: 1.0, color: "#0e7168" },
    { position: [-0.5, 0.5, -3] as [number, number, number], rotation: [0.4, -0.4, 0.2] as [number, number, number], scale: 0.8, speed: 0.9, color: "#48cae4" },
    { position: [2.2, -3.2, -2.2] as [number, number, number], rotation: [1.0, 0.3, -0.5] as [number, number, number], scale: 0.95, speed: 1.1, color: "#1e9384" },
    { position: [-3.8, 3.0, -1.8] as [number, number, number], rotation: [-0.3, 0.8, 0.6] as [number, number, number], scale: 0.7, speed: 1.3, color: "#0e7168" },
    { position: [4.2, -2.8, -1.0] as [number, number, number], rotation: [0.7, -0.6, -0.2] as [number, number, number], scale: 0.85, speed: 0.8, color: "#48cae4" },
    { position: [0.0, 3.2, -1.5] as [number, number, number], rotation: [-0.1, 0.2, 0.8] as [number, number, number], scale: 0.9, speed: 1.2, color: "#1e9384" },
  ], []);

  const blobs = useMemo(() => [
    { position: [2.8, 1.8, -2] as [number, number, number], scale: 1.4, speed: 0.7, color: "#1e9384" },
    { position: [-0.2, 2.5, -2.5] as [number, number, number], scale: 1.0, speed: 0.8, color: "#48cae4" },
  ], []);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, state.pointer.y * 0.06, 0.03);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, state.pointer.x * 0.06, 0.03);
  });

  return (
    <group ref={groupRef}>
      {capsules.map((c, idx) => (
        <CapsuleMesh key={`capsule-${idx}`} {...c} />
      ))}
      {blobs.map((b, idx) => (
        <OrganicBlob key={`blob-${idx}`} {...b} />
      ))}
    </group>
  );
}

function InteractiveBackground3D() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none opacity-80">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ powerPreference: "high-performance", antialias: false }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <HealthEnvironment />
      </Canvas>
    </div>
  );
}

// --- TIPAGENS E FUNÇÕES UTILITÁRIAS ---
type ToastType = 'success' | 'error';

type LoginForm = {
  email: string;
  password: string;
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
    return { score: 0, label: 'Digite uma senha', percent: 0, color: 'rgba(255,255,255,0.4)' };
  }
  if (score === 1) return { score, label: 'Senha fraca', percent: 25, color: '#d9534f' };
  if (score === 2) return { score, label: 'Senha média', percent: 50, color: '#f59e0b' };
  if (score === 3) return { score, label: 'Senha boa', percent: 75, color: '#2e9d6f' };
  return { score, label: 'Senha forte', percent: 100, color: '#48cae4' };
}

// --- COMPONENTE PRINCIPAL ---
export function LoginPage() {
  const navigate = useNavigate();
  useTheme();
  const { login, loginWithGoogle, register, isLoading: authLoading } = useAuth();
  const { mode, isDark, isElderly } = useTheme();
  const { login, register, loginWithGoogle, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);

  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: '',
    password: '',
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

  const handleSwitchTab = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    if (tab === 'register') {
      setRegisterStep(1);
    }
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
      await login(email, password);
      setToast({ message: 'Login realizado com sucesso!', type: 'success' });
      navigate(ROUTE_PATHS.DASHBOARD);
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || 'Erro ao fazer login.';
      setToast({ message, type: 'error' });
    }
  };

  const handleGoogleLogin = async () => {
    try {
      if (loginWithGoogle) {
        await loginWithGoogle();
        setToast({ message: 'Login com Google realizado com sucesso!', type: 'success' });
        navigate(ROUTE_PATHS.DASHBOARD);
      } else {
        setToast({ message: 'Login via Google indisponível no momento.', type: 'error' });
      }
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || 'Erro ao fazer login com Google.';
      setToast({ message, type: 'error' });
    }
  };

  const handleRegisterStep1Next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword } = registerForm;

    if (!name || !email || !password || !confirmPassword) {
      setToast({ message: 'Preencha todos os campos obrigatórios.', type: 'error' });
      return;
    }

    if (!isValidEmail(email)) {
      setToast({ message: 'Digite um e-mail válido.', type: 'error' });
      return;
    }

    if (password.length < 12) {
      setToast({ message: 'A senha precisa ter pelo menos 12 caracteres.', type: 'error' });
      return;
    }

    if (password !== confirmPassword) {
      setToast({ message: 'As senhas não coincidem.', type: 'error' });
      return;
    }

    setRegisterStep(2);
  };

  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, email, password, confirmPassword, cpf, gender, birthDate, terms } = registerForm;

    if (!birthDate) {
      setToast({ message: 'A data de nascimento é obrigatória.', type: 'error' });
      return;
    }

    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length === 0) {
      setToast({ message: 'CPF é obrigatório.', type: 'error' });
      return;
    }
    if (cleanCpf.length !== 11) {
      setToast({ message: 'CPF deve ter 11 dígitos.', type: 'error' });
      return;
    }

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
      await register({
        email,
        password1: password,
        password2: confirmPassword,
        full_name: name,
        cpf: cleanCpf,
        gender_biologic: gender,
        date_of_birth: birthDate,
        terms_accepted: terms,
        marketing_consent: false,
      });

      setToast({ message: 'Cadastro realizado com sucesso!', type: 'success' });
      handleSwitchTab('login');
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
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Erro ao cadastrar.';
      setToast({ message, type: 'error' });
    }
  };

  const handleForgotPassword = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(ROUTE_PATHS.FORGOT_PASSWORD);
  };

  const handleGoogleLogin = async () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const googleApi = (window as Window & {
      google?: {
        accounts?: {
          oauth2?: {
            initTokenClient: (config: {
              client_id: string;
              scope: string;
              callback: (response: { access_token?: string; error?: string }) => void;
            }) => {
              requestAccessToken: (options?: { prompt?: string }) => void;
            };
          };
        };
      };
    }).google;

    if (!clientId) {
      setToast({ message: 'Google Client ID não configurado no frontend.', type: 'error' });
      return;
    }

    if (!googleApi?.accounts?.oauth2) {
      setToast({ message: 'Google Identity Services ainda não carregou. Tente novamente.', type: 'error' });
      return;
    }

    try {
      const tokenClient = googleApi.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response) => {
          if (response.error) {
            throw new Error(response.error);
          }

          if (!response.access_token) {
            throw new Error('Token de acesso do Google não foi retornado.');
          }

          await loginWithGoogle(response.access_token, undefined);
          setToast({ message: 'Login com Vitaly realizado com sucesso!', type: 'success' });
          navigate(ROUTE_PATHS.DASHBOARD);
        },
      });

      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (error: any) {
      const message = error?.message || 'Erro ao autenticar com Google.';
      setToast({ message, type: 'error' });
    }
  };

  return (
    <main className="min-h-screen relative bg-linear-to-br from-[#0a4b45] via-[#0e7168] to-[#1e9384] text-white font-sans overflow-hidden flex flex-col justify-between">
      <InteractiveBackground3D />
      <div className="absolute inset-0 bg-black/15 backdrop-blur-[1px] z-1 pointer-events-none" />

      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-screen p-6 lg:p-20 items-center">
        <section className="hidden lg:flex flex-col justify-between h-full py-4">
          <div className="flex items-center gap-5">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-35 w-auto brightness-0 invert object-contain drop-shadow-md" 
            />
            <span className="text-sm opacity-80 border-l border-white/25 pl-5 py-1 leading-snug">
              Prontuário Pessoal<br />Digital
            </span>
          </div>

          <div className="max-w-md my-auto">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl lg:text-5xl font-bold leading-tight mb-4 drop-shadow-sm"
            >
              Cuidar da sua saúde ficou mais simples.
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-base opacity-90 max-w-md leading-relaxed mb-8"
            >
              Organize seus medicamentos, tratamentos e informações importantes de saúde em
              um único lugar, com segurança e praticidade.
            </motion.p>

            <div className="space-y-4">
              {[
                { icon: <Icon name='laptopMedical' />, title: 'Informações organizadas', desc: 'Tenha seus dados de saúde sempre acessíveis.' },
                { icon: <Icon name='stethoscope' />, title: 'Cuidado preventivo', desc: 'Acompanhe tratamentos e medicamentos.' },
                { icon: <Icon name='heartPulse' />, title: 'Emergência quando importa', desc: 'Acesse informações críticas rapidamente.' },
              ].map((item, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + idx * 0.1 }}
                  className="flex gap-4 items-center bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 shadow-lg"
                >
                  <span className="min-w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-white">
                    {item.icon}
                  </span>
                  <div>
                    <strong className="block text-sm font-semibold">{item.title}</strong>
                    <p className="text-xs opacity-80">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <footer className="flex justify-between text-xs opacity-65 pt-4">
            <span>VITALY ©2026</span>
          </footer>
        </section>

        <section className="flex justify-center items-center h-full py-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl text-white"
          >
            <div className="lg:hidden mb-6 flex items-center justify-center">
              <img 
                src={logoVitaly} 
                alt="Vitaly" 
                className="h-16 w-auto brightness-0 invert object-contain" 
              />
            </div>

            <div className={activeTab === 'login' ? 'block animate-fadeIn' : 'hidden'}>
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold">Bem-vindo de volta!</h2>
                <p className="text-white/70 text-sm mt-1">Entre na sua conta para continuar cuidando da sua saúde.</p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <Input 
                    label='E-mail'
                    type='email'
                    id='loginEmail'
                    placeholder='seuemail@exemplo.com'
                    value={loginForm.email}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/20"
                    required
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="loginPassword" className="text-sm font-semibold">Senha</label>
                    <a href="#" onClick={handleForgotPassword} className="text-xs font-semibold text-cyan-300 hover:underline">
                      Esqueci minha senha
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      id="loginPassword"
                      className="w-full h-12 px-4 pr-12 rounded-xl border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                      placeholder="Digite sua senha"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      aria-label="Mostrar ou ocultar senha"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2 cursor-pointer"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                    >
                      {showLoginPassword ? <Icon name='eye' /> : <Icon name='eyeSlash'/>}
                    </button>
                  </div>
                </div>

                <Button type='submit' className="w-full h-12 bg-white text-[#0e7168] hover:bg-white/90 font-bold transition rounded-xl cursor-pointer">
                  Entrar
                </Button>
              </form>

              <div className="flex items-center gap-4 my-6 text-xs text-white/50">
                <hr className="flex-1 border-white/20" />
                <span>ou</span>
                <hr className="flex-1 border-white/20" />
              </div>

              <button 
                type="button"
                onClick={handleGoogleLogin} 
                className="w-full h-12 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 transition flex items-center justify-center gap-2 font-semibold text-white cursor-pointer"
              >
                <span className="text-base font-bold text-white"><Icon name='google' /></span>
                Continuar com Google
              </button>

              <p className="text-center text-sm text-white/70 mt-6">
                Ainda não possui uma conta?{' '}
                <button type="button" className="text-cyan-300 font-bold hover:underline cursor-pointer" onClick={() => handleSwitchTab('register')}>
                  Criar minha conta
                </button>
              </p>
            </div>

            <div className={activeTab === 'register' ? 'block animate-fadeIn' : 'hidden'}>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Etapa {registerStep} de 2
                  </span>
                  {registerStep === 2 && (
                    <button
                      type="button"
                      onClick={() => setRegisterStep(1)}
                      className="text-xs font-semibold text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      ← Voltar
                    </button>
                  )}
                </div>

                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mb-4">
                  <div
                    className="h-full bg-cyan-300 transition-all duration-300"
                    style={{ width: registerStep === 1 ? '50%' : '100%' }}
                  />
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold">
                  {registerStep === 1 ? 'Crie sua conta' : 'Informações Pessoais'}
                </h2>
                <p className="text-white/70 text-sm mt-1">
                  {registerStep === 1
                    ? 'Informe seus dados de acesso ao VITALY.'
                    : 'Complete seu perfil para personalizarmos seu atendimento.'}
                </p>
              </div>

              {registerStep === 1 && (
                <form onSubmit={handleRegisterStep1Next} className="space-y-4">
                  <div>
                    <Input 
                      label='Nome Completo'
                      type='text'
                      id='registerName'
                      placeholder='Digite seu nome completo'
                      value={registerForm.name}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, name: e.target.value }))}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                      required
                    />
                  </div>

                  <div>
                    <Input 
                      type='email'
                      id='registerEmail'
                      label='E-mail'
                      placeholder='seuemail@exemplo.com'
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, email: e.target.value }))}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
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
                        className="w-full h-12 px-4 pr-12 rounded-xl border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                        placeholder="Mínimo de 12 caracteres"
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                        required
                      />
                      <button
                        type="button"
                        aria-label="Mostrar ou ocultar senha"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2 cursor-pointer"
                        onClick={() => setShowRegisterPassword((prev) => !prev)}
                      >
                        {showRegisterPassword ? <Icon name='eye'/> : <Icon name='eyeSlash'/>}
                      </button>
                    </div>
                    <div className="mt-2">
                      <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${passwordStrength.percent}%`,
                            backgroundColor: passwordStrength.color,
                          }}
                        />
                      </div>
                      <small className="text-xs text-white/70 mt-1 block">{passwordStrength.label}</small>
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
                        className="w-full h-12 px-4 pr-12 rounded-xl border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                        placeholder="Digite a senha novamente"
                        value={registerForm.confirmPassword}
                        onChange={(e) => setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                        required
                      />
                      <button
                        type="button"
                        aria-label="Mostrar ou ocultar senha"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2 cursor-pointer"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                      >
                        {showConfirmPassword ? <Icon name='eye' /> : <Icon name='eyeSlash' />}
                      </button>
                    </div>
                  </div>

                  <Button type='submit' className="w-full h-12 bg-white text-[#0e7168] hover:bg-white/90 font-bold transition rounded-xl flex items-center justify-center gap-2 cursor-pointer">
                    Continuar <Icon name='arrowRight' />
                  </Button>
                </form>
              )}

              {registerStep === 2 && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <Input
                    label='CPF'
                    type='text'
                    id='cpf'
                    placeholder='000.000.000-00'
                    value={registerForm.cpf}
                    onChange={handleCpfChange}
                    maxLength={14}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                    required
                  />

                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Gênero Biológico</label>
                    <div className="flex gap-6 pt-1">
                      <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                        <input
                          type="radio"
                          name="gender"
                          value="M"
                          checked={registerForm.gender === 'M'}
                          onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'M' }))}
                          className="accent-cyan-300 w-4 h-4 cursor-pointer"
                        />
                        Masculino
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                        <input
                          type="radio"
                          name="gender"
                          value="F"
                          checked={registerForm.gender === 'F'}
                          onChange={() => setRegisterForm((prev) => ({ ...prev, gender: 'F' }))}
                          className="accent-cyan-300 w-4 h-4 cursor-pointer"
                        />
                        Feminino
                      </label>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="birthDate" className="block text-sm font-semibold mb-1.5">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      id="birthDate"
                      className="w-full h-12 px-4 rounded-xl border border-white/20 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                      value={registerForm.birthDate}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="flex items-start gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={registerForm.terms}
                      onChange={(e) => setRegisterForm((prev) => ({ ...prev, terms: e.target.checked }))}
                      className="w-4 h-4 mt-0.5 rounded accent-cyan-300 cursor-pointer"
                      required
                    />
                    <label htmlFor="terms" className="text-xs text-white/70 leading-relaxed cursor-pointer select-none">
                      Li e concordo com os{' '}
                      <a href="#" className="text-cyan-300 font-semibold hover:underline">Termos de Uso</a> e com a{' '}
                      <a href="#" className="text-cyan-300 font-semibold hover:underline">Política de Privacidade</a> do VITALY.
                    </label>
                  </div>

                  <Button type='submit' className="w-full h-12 bg-white text-[#0e7168] hover:bg-white/90 font-bold transition rounded-xl text-lg cursor-pointer">
                    Finalizar Cadastro
                  </Button>
                </form>
              )}

              <p className="text-center text-sm text-white/70 mt-6">
                Já possui uma conta?{' '}
                <button type="button" className="text-cyan-300 font-bold hover:underline cursor-pointer" onClick={() => handleSwitchTab('login')}>
                  Fazer login
                </button>
              </p>
            </div>
          </motion.div>
        </section>
      </div>

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3 text-sm font-medium text-white ${
            toast.type === 'success'
              ? 'bg-emerald-600/90 border-emerald-400/30'
              : 'bg-red-600/90 border-red-400/30'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </motion.div>
      )}
    </main>
  );
}