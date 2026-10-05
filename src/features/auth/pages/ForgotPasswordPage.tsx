import { type FormEvent, useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { useTheme } from '@/hooks/useTheme';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/authService';
import axios from 'axios'

// --- COMPONENTE DA ANIMAÇÃO 3D ---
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

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string) {
  return emailRegex.test(email);
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.trim()) return data;

    if (data && typeof data === 'object') {
      // Pega a primeira chave de erro retornada pelo backend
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

    return error.message || 'Erro ao enviar e-mail de recuperação.';
  }

  return error instanceof Error
    ? error.message
    : 'Erro ao enviar e-mail de recuperação.';
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  useTheme();

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (!email) {
    setToast({ message: 'Por favor, informe seu e-mail.', type: 'error' });
    return;
  }

  if (!isValidEmail(email)) {
    setToast({ message: 'Digite um e-mail válido.', type: 'error' });
    return;
  }

  setIsLoading(true);

  try {
    await authService.passwordReset({email});
  } catch (error) {
  // Só mostra erro real para 5xx / network; ignora 404 de "email não existe"
  if (axios.isAxiosError(error) && error.response?.status && error.response.status < 500) {
    // não revela
  } else {
    setToast({ message: getErrorMessage(error), type: 'error' });
    setIsLoading(false);
    return;
  }
  }
  setIsSubmitted(true);
  setToast({ message: 'Instruções enviadas para o seu e-mail!', type: 'success' });
  setIsLoading(false);
};

  return (
    <main className="min-h-screen relative bg-linear-to-br from-[#0a4b45] via-[#0e7168] to-[#1e9384] text-white font-sans overflow-hidden flex flex-col justify-between">
      <InteractiveBackground3D />
      <div className="absolute inset-0 bg-black/15 backdrop-blur-[1px] z-1 pointer-events-none" />

      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-screen p-6 lg:p-20 items-center">
        {/* Banner Esquerdo (Desktop) */}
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
              Recupere o acesso à sua conta.
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-base opacity-90 max-w-md leading-relaxed mb-8"
            >
              Não se preocupe! Mantenha suas informações e histórico de saúde seguros.
              Enviaremos um link direto para você cadastrar uma nova senha.
            </motion.p>

            <div className="space-y-4">
              {[
                { icon: <Icon name='shieldHalved' />, title: 'Segurança garantida', desc: 'Seus dados continuam protegidos e encriptados.' },
                { icon: <Icon name='envelope' />, title: 'Link de verificação', desc: 'Receba as instruções rapidamente no seu e-mail.' },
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

        {/* Formulário Direito */}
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

            {!isSubmitted ? (
              <div className="animate-fadeIn">
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold">Esqueceu sua senha?</h2>
                  <p className="text-white/70 text-sm mt-1">
                    Digite o e-mail cadastrado na sua conta. Enviaremos um link de redefinição.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Input 
                      type='email'
                      id='recoveryEmail'
                      label='E-mail cadastrado'
                      placeholder='seuemail@exemplo.com'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/20"
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    isLoading={isLoading} 
                    className="w-full h-12 bg-blue text-[#0e7168] hover:bg-black/90 font-bold transition rounded-xl cursor-pointer"
                  >
                    Enviar instruções
                  </Button>
                </form>
              </div>
            ) : (
              <div className="animate-fadeIn text-center py-2">
                <div className="w-16 h-16 bg-white/20 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 border border-white/30 backdrop-blur-md">
                  <Icon name='check' />
                </div>
                <h2 className="text-2xl font-bold mb-2">Verifique seu e-mail</h2>
                <p className="text-white/80 text-sm leading-relaxed mb-6">
                  Enviamos um link de recuperação para <strong className="text-cyan-300">{email}</strong>. Siga as instruções no e-mail para redefinir sua senha.
                </p>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(false)}
                    className="w-full h-12 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 transition font-semibold text-white cursor-pointer text-sm"
                  >
                    Tentar outro e-mail
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => navigate(ROUTE_PATHS.LOGIN)}
                    className="w-full h-12 rounded-xl bg-white text-[#0e7168] font-bold hover:bg-white/90 transition shadow-md cursor-pointer text-sm"
                  >
                    Ir para a página de Login
                  </button>
                </div>
              </div>
            )}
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