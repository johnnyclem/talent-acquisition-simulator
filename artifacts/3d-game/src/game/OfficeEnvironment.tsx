import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "./store";

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[60, 50]} />
      <meshStandardMaterial color="#8b8680" />
    </mesh>
  );
}

function Walls() {
  const wallColor = "#e8e0d8";
  return (
    <group>
      <mesh position={[0, 3, -24]} receiveShadow>
        <boxGeometry args={[60, 6, 0.3]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[0, 3, 20]} receiveShadow>
        <boxGeometry args={[60, 6, 0.3]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[-30, 3, -2]} receiveShadow>
        <boxGeometry args={[0.3, 6, 44]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[30, 3, -2]} receiveShadow>
        <boxGeometry args={[0.3, 6, 44]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>

      <mesh position={[-6.5, 3, -5]} receiveShadow>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[6.5, 3, -5]} receiveShadow>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[0, 3, -10]} receiveShadow>
        <boxGeometry args={[13, 6, 0.2]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>

      <mesh position={[-6.5, 3, 5]} receiveShadow>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[6.5, 3, 5]} receiveShadow>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>

      <mesh position={[-18, 3, -2]} receiveShadow>
        <boxGeometry args={[0.2, 6, 16]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[-18, 3, -10]} receiveShadow>
        <boxGeometry args={[24, 6, 0.2]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>

      <mesh position={[18, 3, -2]} receiveShadow>
        <boxGeometry args={[0.2, 6, 16]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
    </group>
  );
}

function Desk({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#8B5E3C" />
      </mesh>
      {[[-0.7, 0.375, -0.3], [0.7, 0.375, -0.3], [-0.7, 0.375, 0.3], [0.7, 0.375, 0.3]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.05, 0.75, 0.05]} />
          <meshStandardMaterial color="#6B4226" />
        </mesh>
      ))}
      <mesh position={[0, 0.9, -0.1]} castShadow>
        <boxGeometry args={[0.5, 0.35, 0.02]} />
        <meshStandardMaterial color="#2a2a2a" emissive="#1a3a5a" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.78, 0.1]} castShadow>
        <boxGeometry args={[0.35, 0.02, 0.15]} />
        <meshStandardMaterial color="#333" />
      </mesh>
    </group>
  );
}

function Chair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.5, 0.05, 0.5]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 0.7, -0.22]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.05]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.45]} />
        <meshStandardMaterial color="#666" />
      </mesh>
      {[[-0.15, 0, -0.15], [0.15, 0, -0.15], [-0.15, 0, 0.15], [0.15, 0, 0.15]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.04]} />
          <meshStandardMaterial color="#444" />
        </mesh>
      ))}
    </group>
  );
}

function MeetingTable() {
  return (
    <group position={[0, 0, -5]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[4, 0.08, 2]} />
        <meshStandardMaterial color="#5c3a1e" />
      </mesh>
      {[[-1.8, 0.375, -0.8], [1.8, 0.375, -0.8], [-1.8, 0.375, 0.8], [1.8, 0.375, 0.8]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.08, 0.75, 0.08]} />
          <meshStandardMaterial color="#4a2a0e" />
        </mesh>
      ))}
      <Chair position={[-1.2, 0, -1.5]} rotation={0} />
      <Chair position={[0, 0, -1.5]} rotation={0} />
      <Chair position={[1.2, 0, -1.5]} rotation={0} />
      <Chair position={[-1.2, 0, 1.5]} rotation={Math.PI} />
      <Chair position={[0, 0, 1.5]} rotation={Math.PI} />
      <Chair position={[1.2, 0, 1.5]} rotation={Math.PI} />
    </group>
  );
}

function InterviewSetup() {
  return (
    <group position={[0, 0, 8]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[2.5, 0.06, 1.2]} />
        <meshStandardMaterial color="#7a5a3a" />
      </mesh>
      {[[-1.1, 0.375, -0.5], [1.1, 0.375, -0.5], [-1.1, 0.375, 0.5], [1.1, 0.375, 0.5]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.06, 0.75, 0.06]} />
          <meshStandardMaterial color="#5a3a1a" />
        </mesh>
      ))}
      <Chair position={[0, 0, -1.2]} rotation={0} />
      <Chair position={[0, 0, 1.2]} rotation={Math.PI} />
      <mesh position={[-2.5, 1.5, 0]} castShadow>
        <boxGeometry args={[0.05, 2, 1.5]} />
        <meshStandardMaterial color="#f5f0e8" />
      </mesh>
      <mesh position={[-2.45, 2.2, 0]}>
        <boxGeometry args={[0.02, 0.3, 0.3]} />
        <meshStandardMaterial color="#cc3333" />
      </mesh>
      <mesh position={[-2.45, 1.8, -0.3]}>
        <boxGeometry args={[0.02, 0.2, 0.2]} />
        <meshStandardMaterial color="#3366cc" />
      </mesh>
      <mesh position={[-2.45, 1.4, 0.2]}>
        <boxGeometry args={[0.02, 0.25, 0.25]} />
        <meshStandardMaterial color="#33aa55" />
      </mesh>
    </group>
  );
}

function BreakRoom() {
  return (
    <group position={[-24, 0, -5]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#ddd" />
      </mesh>
      {[[-0.65, 0.375, -0.3], [0.65, 0.375, -0.3], [-0.65, 0.375, 0.3], [0.65, 0.375, 0.3]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.04, 0.75, 0.04]} />
          <meshStandardMaterial color="#999" />
        </mesh>
      ))}

      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.3]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[0, 1.3, 0.16]}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#cc3333" emissive="#cc0000" emissiveIntensity={0.5} />
      </mesh>

      <mesh position={[-2, 0.4, -2]} castShadow>
        <boxGeometry args={[1.8, 0.8, 0.8]} />
        <meshStandardMaterial color="#556677" />
      </mesh>

      <mesh position={[2, 0.4, 0]} castShadow>
        <boxGeometry args={[2, 0.05, 1]} />
        <meshStandardMaterial color="#8b7a5a" />
      </mesh>
      {[[-0.8, 0.2, -0.4], [0.8, 0.2, -0.4], [-0.8, 0.2, 0.4], [0.8, 0.2, 0.4]].map((pos, i) => (
        <mesh key={i} position={[pos[0] + 2, pos[1], pos[2]]} castShadow>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
          <meshStandardMaterial color="#6a5a3a" />
        </mesh>
      ))}
      <Chair position={[1, 0, 0]} rotation={Math.PI / 2} />
      <Chair position={[3, 0, 0]} rotation={-Math.PI / 2} />

      <mesh position={[0, 0.78, 2]}>
        <cylinderGeometry args={[0.08, 0.06, 0.12, 8]} />
        <meshStandardMaterial color="#ddb88a" />
      </mesh>

      <mesh position={[-3, 2.5, -3.5]} castShadow>
        <boxGeometry args={[2, 1.2, 0.05]} />
        <meshStandardMaterial color="#334455" />
      </mesh>
    </group>
  );
}

function HRHallway() {
  return (
    <group position={[24, 0, -5]}>
      <mesh position={[0, 2.5, -3.5]} castShadow>
        <boxGeometry args={[3, 1.5, 0.05]} />
        <meshStandardMaterial color="#f5f0e8" />
      </mesh>
      <mesh position={[0, 2.8, -3.45]}>
        <boxGeometry args={[2.5, 0.3, 0.02]} />
        <meshStandardMaterial color="#2a4a6a" />
      </mesh>

      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, 0, i * 2.5 - 2]}>
          <mesh position={[-2, 0.4, 0]} castShadow>
            <boxGeometry args={[1, 0.8, 0.4]} />
            <meshStandardMaterial color="#3a3a3a" />
          </mesh>
        </group>
      ))}

      <mesh position={[2, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#7a5a3a" />
      </mesh>
      <Chair position={[2, 0, 1]} rotation={Math.PI} />
      <Chair position={[2, 0, -1]} rotation={0} />
    </group>
  );
}

function CoffeeMachine() {
  return (
    <group position={[-12, 0, 0]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1, 0.05, 0.6]} />
        <meshStandardMaterial color="#ddd" />
      </mesh>
      {[[-0.4, 0.375, -0.25], [0.4, 0.375, -0.25], [-0.4, 0.375, 0.25], [0.4, 0.375, 0.25]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.04, 0.75, 0.04]} />
          <meshStandardMaterial color="#999" />
        </mesh>
      ))}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.3]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[0, 1.3, 0.16]}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#cc3333" emissive="#cc0000" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function CeilingLights() {
  const phase = useGameStore((s) => s.phase);
  const day = useGameStore((s) => s.day);

  const timeOfDay = phase === "desk" ? 0.3 : phase === "meeting" ? 0.5 : phase === "interview" ? 0.7 : 0.9;
  const warmth = 0.3 + timeOfDay * 0.3;

  const positions: [number, number, number][] = useMemo(
    () => [
      [-10, 5.8, -5], [0, 5.8, -5], [10, 5.8, -5],
      [-10, 5.8, 5], [0, 5.8, 5], [10, 5.8, 5],
      [-10, 5.8, 0], [0, 5.8, 0], [10, 5.8, 0],
      [-24, 5.8, -5], [24, 5.8, -5],
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 6, -2]}>
        <boxGeometry args={[60, 0.1, 50]} />
        <meshStandardMaterial color="#f0ece4" />
      </mesh>
      {positions.map((pos, i) => (
        <group key={i}>
          <mesh position={pos}>
            <boxGeometry args={[2, 0.05, 0.4]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffee" emissiveIntensity={0.3 + warmth * 0.2} />
          </mesh>
          <pointLight position={[pos[0], pos[1] - 0.1, pos[2]]} intensity={0.25 + warmth * 0.1} distance={8} color="#fffde8" />
        </group>
      ))}
    </group>
  );
}

function Whiteboard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[2.5, 1.5, 0.05]} />
        <meshStandardMaterial color="#f8f8f8" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[2.3, 1.3, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.3, 8]} />
        <meshStandardMaterial color="#8B5E3C" />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#2d5a27" />
      </mesh>
    </group>
  );
}

function DeskLamp({ position }: { position: [number, number, number] }) {
  const phase = useGameStore((s) => s.phase);
  const intensity = phase === "desk" ? 1.5 : 0.3;

  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.02, 8]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.4, 8]} />
        <meshStandardMaterial color="#666" />
      </mesh>
      <mesh position={[0, 0.4, 0]} castShadow>
        <coneGeometry args={[0.12, 0.1, 8]} />
        <meshStandardMaterial color="#f5e6c8" emissive="#ffeeaa" emissiveIntensity={intensity * 0.3} />
      </mesh>
      <pointLight position={[0, 0.35, 0]} intensity={intensity} distance={3} color="#ffe8b0" />
    </group>
  );
}

function CatBowl() {
  return (
    <group position={[-23, 0, -1]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.08, 12]} />
        <meshStandardMaterial color="#8888aa" />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
        <meshStandardMaterial color="#aabbcc" />
      </mesh>
    </group>
  );
}

function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 80;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 50;
      arr[i * 3 + 1] = Math.random() * 5 + 0.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const y = (pos as THREE.BufferAttribute).getY(i);
        (pos as THREE.BufferAttribute).setY(i, y + Math.sin(Date.now() * 0.001 + i) * delta * 0.1);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#e8dcc8" transparent opacity={0.4} />
    </points>
  );
}

function DayNightLighting() {
  const phase = useGameStore((s) => s.phase);
  const timeOfDay = phase === "desk" ? 0.3 : phase === "meeting" ? 0.5 : phase === "interview" ? 0.7 : phase === "wrapup" ? 0.9 : 0.5;
  const ambientIntensity = 0.2 + (1 - Math.abs(timeOfDay - 0.5) * 2) * 0.15;
  const sunIntensity = 0.3 + (1 - timeOfDay) * 0.3;
  const sunColor = timeOfDay < 0.5 ? "#fff8e0" : timeOfDay < 0.8 ? "#ffe0b0" : "#ffb070";

  return (
    <>
      <ambientLight intensity={ambientIntensity} />
      <directionalLight position={[10 - timeOfDay * 5, 10, 5]} intensity={sunIntensity} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} color={sunColor} />
    </>
  );
}

export function OfficeEnvironment() {
  return (
    <group>
      <Floor />
      <Walls />
      <CeilingLights />

      <Desk position={[-3, 0, 12]} />
      <Desk position={[-1, 0, 12]} />
      <Desk position={[1, 0, 12]} />
      <Desk position={[3, 0, 12]} />
      <DeskLamp position={[-3, 0.77, 11.7]} />
      <DeskLamp position={[1, 0.77, 11.7]} />

      <Chair position={[-3, 0, 13.2]} rotation={Math.PI} />
      <Chair position={[-1, 0, 13.2]} rotation={Math.PI} />
      <Chair position={[1, 0, 13.2]} rotation={Math.PI} />
      <Chair position={[3, 0, 13.2]} rotation={Math.PI} />

      <MeetingTable />
      <Whiteboard position={[0, 3, -9.8]} />

      <InterviewSetup />

      <BreakRoom />
      <HRHallway />
      <CatBowl />

      <CoffeeMachine />
      <Plant position={[-5, 0, 0]} />
      <Plant position={[5, 0, 0]} />
      <Plant position={[-29, 0, -23]} />
      <Plant position={[29, 0, 19]} />
      <Plant position={[-18, 0, -9]} />
      <Plant position={[18, 0, -9]} />

      <FloatingParticles />
      <DayNightLighting />
    </group>
  );
}
