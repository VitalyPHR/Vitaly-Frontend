import { type FormEvent, useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import axios from 'axios';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/authService';

// --- COMPONENTE DA ANIMAÇÃO 3D (idêntico ao ForgotPasswordPage) ---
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

  const capsules = useMemo(
    () => [
      { position: [-3.2, 1.5, -1] as [number, number, number], rotation: [0.5, 0.8, 0.4] as [number, number, number], scale: 0.9, speed: 1.1, color: '#48cae4' },
      { position: [3.0, -1.2, -1.5] as [number, number, number], rotation: [-0.4, 0.2, 1.1] as [number, number, number], scale: 1.1, speed: 0.9, color: '#1e9384' },
      { position: [-2.8, -2.0, -0.5] as [number, number, number], rotation: [1.2, -0.5, 0.2] as [number, number, number], scale: 0.8, speed: 1.3, color: '#0e7168' },
      { position: [-1.5, 2.8, -2] as [number, number, number], rotation: [0.2, 1.1, -0.6] as [number, number, number], scale: 0.7, speed: 1.0, color: '#48cae4' },
      { position: [1.8, 2.2, -1] as [number, number, number], rotation: [-0.8, 0.4, 0.3] as [number, number, number], scale: 0.85, speed: 1.4, color: '#1e9384' },
      { position: [3.8, 0.5, -2.5] as [number, number, number], rotation: [0.9, -0.2, 0.7] as [number, number, number], scale: 1.0, speed: 0.8, color: '#48cae4' },
      { position: [-4.2, -0.5, -2] as [number, number, number], rotation: [-0.5, -0.7, 0.9] as [number, number, number], scale: 1.2, speed: 0.7, color: '#0e7168' },
      { position: [0.2, -3.0, -1.8] as [number, number, number], rotation: [0.3, 0.5, -0.8] as [number, number, number], scale: 0.75, speed: 1.2, color: '#1e9384' },
      { position: [-1.2, -1.2, -1.2] as [number, number, number], rotation: [0.8, 0.1, 0.5] as [number, number, number], scale: 0.65, speed: 1.5, color: '#48cae4' },
      { position: [1.0, -2.2, -0.8] as [number, number, number], rotation: [-0.6, 0.9, -0.3] as [number, number, number], scale: 0.9, speed: 1.0, color: '#0e7168' },
    ],
    []
  );

  const blobs = useMemo(
    () => [
      { position: [2.8, 1.8, -2] as [number, number, number], scale: 1.4, speed: 0.7, color: '#1e9384' },
      { position: [-0.2, 2.5, -2.5] as [number, number, number], scale: 1.0, speed: 0.8, color: '#48cae4' },
    ],
    []
  );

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
        gl={{ powerPreference: 'high-performance', antialias: false }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <HealthEnvironment />
      </Canvas>
    </div>
  );
}

// --- TIPAGENS E UTILITÁRIOS ---
type ToastType = 'success' | 'error';

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 14) score += 1;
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

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.trim()) return data;

    if (data && typeof data === 'object') {
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const value = (data as Record<string, unknown>)[firstKey];
        if (Array.isArray(value) && value.length > 0) return String(value[0]);
        if (typeof value === 'string') return value;
      }
    }

    if (error.response?.status === 429) {
      return 'Muitas tentativas. Tente novamente em alguns minutos.';
    }

    return error.message || 'Erro ao redefinir a senha.';
  }

  return error instanceof Error ? error.message : 'Erro ao redefinir a senha.';
}

// --- COMPONENTE PRINCIPAL ---
export function ResetPasswordConfirmPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  useTheme();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const rules = useMemo(
    () => [
      { label: 'Pelo menos 14 caracteres', ok: password.length >= 14 },
    ],
    [password]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      setToast({ message: 'Token de recuperação ausente ou inválido.', type: 'error' });
      return;
    }

    if (!password || !confirmPassword) {
      setToast({ message: 'Preencha os dois campos de senha.', type: 'error' });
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

    setIsLoading(true);

    try {
      await authService.passwordResetConfirm({
        token,
        new_password1: password,
        new_password2: confirmPassword,
      });

      setIsSuccess(true);
      setToast({ message: 'Senha redefinida com sucesso!', type: 'success' });
    } catch (error: unknown) {
      setToast({ message: getErrorMessage(error), type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    // Token ausente → mostra erro amigável
    if (!token) {
      return (
        <div className="animate-fadeIn text-center py-2">
          <div className="w-16 h-16 bg-red-500/20 text-red-200 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 border border-red-400/30 backdrop-blur-md">
            <Icon name="exclamationTriangle" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Link inválido</h2>
          <p className="text-white/80 text-sm leading-relaxed mb-6">
            O link de recuperação está incompleto ou expirou. Solicite um novo
            e-mail de redefinição para continuar.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.FORGOT_PASSWORD)}
            className="w-full h-12 rounded-xl bg-white text-[#0e7168] font-bold hover:bg-white/90 transition shadow-md cursor-pointer text-sm"
          >
            Solicitar novo link
          </button>
        </div>
      );
    }

    // Sucesso
    if (isSuccess) {
      return (
        <div className="animate-fadeIn text-center py-2">
          <div className="w-16 h-16 bg-white/20 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 border border-white/30 backdrop-blur-md">
            <Icon name="check" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Senha redefinida!</h2>
          <p className="text-white/80 text-sm leading-relaxed mb-6">
            Sua nova senha já está ativa. Você já pode entrar na sua conta com as
            novas credenciais.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.LOGIN)}
            className="w-full h-12 rounded-xl bg-white text-[#0e7168] font-bold hover:bg-white/90 transition shadow-md cursor-pointer text-sm"
          >
            Ir para o login
          </button>
        </div>
      );
    }

    // Formulário
    return (
      <div className="animate-fadeIn">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold">Defina sua nova senha</h2>
          <p className="text-white/70 text-sm mt-1">
            Escolha uma senha forte e diferente da anterior para proteger sua conta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nova senha */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-semibold mb-1.5">
              Nova senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="newPassword"
                className="w-full h-12 px-4 pr-12 rounded-xl border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                placeholder="Mínimo de 14 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label="Mostrar ou ocultar senha"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2 cursor-pointer"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <Icon name="eye" /> : <Icon name="eyeSlash" />}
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
              <small className="text-xs text-white/70 mt-1 block">
                {passwordStrength.label}
              </small>
            </div>

            <ul className="mt-3 space-y-1">
              {rules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 text-xs ${
                    rule.ok ? 'text-emerald-300' : 'text-white/50'
                  }`}
                >
                  <span className="inline-flex w-4 h-4 items-center justify-center">
                    {rule.ok ? <Icon name="check" /> : '•'}
                  </span>
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Confirmar senha */}
          <div>
            <label htmlFor="confirmNewPassword" className="block text-sm font-semibold mb-1.5">
              Confirme a nova senha
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmNewPassword"
                className="w-full h-12 px-4 pr-12 rounded-xl border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition"
                placeholder="Digite a senha novamente"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label="Mostrar ou ocultar senha"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-2 cursor-pointer"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? <Icon name="eye" /> : <Icon name="eyeSlash" />}
              </button>
            </div>

            {confirmPassword && confirmPassword !== password && (
              <small className="text-xs text-red-300 mt-1 block">
                As senhas não coincidem.
              </small>
            )}
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full h-12 bg-blue text-[#0e7168] hover:bg-black/90 font-bold transition rounded-xl cursor-pointer"
          >
            Redefinir senha
          </Button>
        </form>
      </div>
    );
  };

  return (
    <main className="min-h-screen relative bg-linear-to-br from-[#0a4b45] via-[#0e7168] to-[#1e9384] text-white font-sans overflow-hidden flex flex-col justify-between">
      <InteractiveBackground3D />
      <div className="absolute inset-0 bg-black/15 backdrop-blur-[1px] z-1 pointer-events-none" />

      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-screen p-6 lg:p-20 items-center">
        {/* Banner Esquerdo */}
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
              Quase pronto para voltar.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-base opacity-90 max-w-md leading-relaxed mb-8"
            >
              Crie uma senha forte para proteger seu histórico de saúde. Recomendamos
              usar uma combinação única que você não utilize em outros serviços.
            </motion.p>

            <div className="space-y-4">
              {[
                { icon: <Icon name="shieldHalved" />, title: 'Senha forte', desc: 'Use letras maiúsculas, números e caracteres especiais.' },
                { icon: <Icon name="lock" />, title: 'Uso único', desc: 'Não reutilize senhas de outros sites ou serviços.' },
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

        {/* Card Direito */}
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

            <button
              type="button"
              onClick={() => navigate(ROUTE_PATHS.LOGIN)}
              className="text-xs font-semibold text-cyan-300 hover:text-white flex items-center gap-1.5 mb-6 cursor-pointer transition"
            >
              ← Voltar para o login
            </button>

            {renderContent()}
          </motion.div>
        </section>
      </div>

      {/* Toast */}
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