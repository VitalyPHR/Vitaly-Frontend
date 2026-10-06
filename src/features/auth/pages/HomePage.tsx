import { useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { Icon } from '@/components/Icons';

// --- COMPONENTES 3D DO BACKGROUND ---

type CapsuleProps = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  speed: number;
  color: string;
};

function CapsuleMesh({ position, rotation, scale, speed, color }: CapsuleProps) {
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

type OrganicBlobProps = {
  position: [number, number, number];
  scale: number;
  speed: number;
  color: string;
};

function OrganicBlob({ position, scale, speed, color }: OrganicBlobProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const geom = new THREE.IcosahedronGeometry(1, 2);
    const positions = geom.attributes.position;

    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const y = positions.getY(index);
      const z = positions.getZ(index);
      const noise = Math.sin(x * 2) * Math.cos(y * 2) * 0.15;
      positions.setXYZ(index, x + noise, y + noise, z + noise);
    }

    geom.computeVertexNormals();
    return geom;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const elapsed = state.clock.getElapsedTime();
    meshRef.current.rotation.x = elapsed * 0.2 * speed;
    meshRef.current.rotation.y = elapsed * 0.15 * speed;
  });

  return (
    <Float speed={speed * 0.8} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} geometry={geometry} position={position} scale={scale}>
        <meshStandardMaterial color={color} transparent opacity={0.3} roughness={0.4} />
      </mesh>
    </Float>
  );
}

function HealthEnvironment() {
  const groupRef = useRef<THREE.Group>(null);
  const capsules = useMemo<CapsuleProps[]>(
    () => [
      { position: [-3.5, 1.8, -1], rotation: [0.5, 0.8, 0.4], scale: 0.9, speed: 1.1, color: '#48cae4' },
      { position: [-2.8, -2.0, -0.5], rotation: [1.2, -0.5, 0.2], scale: 0.8, speed: 1.3, color: '#0e7168' },
      { position: [-1.8, 0.2, -1.8], rotation: [-0.8, 0.4, 0.6], scale: 0.6, speed: 0.9, color: '#1e9384' },
      { position: [0, -1.8, -2.2], rotation: [0.2, 1.1, -0.5], scale: 0.7, speed: 1, color: '#48cae4' },
      { position: [-0.5, 2.2, -2], rotation: [1, -0.2, 0.8], scale: 0.65, speed: 1.2, color: '#0e7168' },
      { position: [3.2, -1.2, -1.5], rotation: [-0.4, 0.2, 1.1], scale: 1.1, speed: 0.9, color: '#1e9384' },
      { position: [2.5, 1.5, -1], rotation: [0.8, -0.6, -0.3], scale: 0.85, speed: 1.4, color: '#48cae4' },
      { position: [3.8, 0.3, -2.5], rotation: [-1.1, 0.5, 0.2], scale: 0.75, speed: 0.8, color: '#0e7168' },
    ],
    []
  );
  const blobs = useMemo<OrganicBlobProps[]>(
    () => [
      { position: [2.8, 2.2, -3], scale: 1.5, speed: 0.7, color: '#1e9384' },
      { position: [-3, -0.5, -2.8], scale: 1.2, speed: 0.8, color: '#48cae4' },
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
      {capsules.map((capsule, index) => <CapsuleMesh key={`capsule-${index}`} {...capsule} />)}
      {blobs.map((blob, index) => <OrganicBlob key={`blob-${index}`} {...blob} />)}
    </group>
  );
}

export function InteractiveBackground3D() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.05 }}
      animate={{ opacity: 0.8, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 1.2, ease: 'easeOut' }}
      className="pointer-events-none fixed inset-0 z-0"
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ powerPreference: 'high-performance', antialias: false }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <HealthEnvironment />
      </Canvas>
    </motion.div>
  );
}

// --- HOMEPAGE PRINCIPAL ---

export function HomePage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen relative bg-gradient-to-br from-[#1e9384] via-[#] to-[#1e9384] text-white font-sans overflow-hidden flex flex-col justify-between">
      
      {/* BACKGROUND 3D INTERATIVO */}
      <InteractiveBackground3D />

      {/* OVERLAY DE ILUMINAÇÃO/DESFOQUE IDÊNTICO ÀS OUTRAS TELAS */}
      <div className="absolute inset-0 bg-black/15 backdrop-blur-[1px] z-1 pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between min-h-screen">
        {/* HEADER */}
       

        {/* HERO SECTION CENTRALIZADO */}
        <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-8 py-24 text-center z-10 max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/20 border border-white/20 text-xs font-semibold text-white shadow-xs backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-cyan-300" />
              Gestão Clínica Integrada
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15] drop-shadow-sm">
              Gestão Unificada de <br />
              <span className="text-cyan-200">Prontuários Eletrônicos</span>
            </h1>

            <p className="text-base sm:text-lg text-white/90 max-w-2xl font-normal leading-relaxed">
              Centralize o histórico clínico dos seus pacientes, consulte dados de exames em tempo real e otimize atendimentos com inteligência artificial.
            </p>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <button 
                onClick={() => navigate(ROUTE_PATHS.DOCUMENT_UPLOAD)}
                className="bg-black/20 hover:bg-black/30 text-white px-7 py-3.5 rounded-2xl font-bold transition shadow-lg flex items-center gap-2.5 text-sm cursor-pointer border border-white/20 backdrop-blur-md"
              >
                <Icon name="laptopMedical" />
                Digitalizar Exame
              </button>

              <button 
                onClick={() => navigate(ROUTE_PATHS.TIMELINE)}
                className="bg-white hover:bg-white/90 text-[#0e7168] border border-white/20 px-6 py-3.5 rounded-2xl font-bold transition shadow-xs text-sm cursor-pointer"
              >
                Linha do Tempo
              </button>
            </div>
          </motion.div>
        </div>

        {/* FOOTER */}
        
      </div>
    </main>
  ); 
}