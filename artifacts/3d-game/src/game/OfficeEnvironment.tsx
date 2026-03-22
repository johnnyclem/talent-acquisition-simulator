import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "./store";

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[40, 30]} />
      <meshStandardMaterial color="#8b8680" />
    </mesh>
  );
}

function Walls() {
  const wallColor = "#e8e0d8";
  return (
    <group>
      <mesh position={[0, 3, -15]} receiveShadow>
        <boxGeometry args={[40, 6, 0.3]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[0, 3, 15]} receiveShadow>
        <boxGeometry args={[40, 6, 0.3]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[-20, 3, 0]} receiveShadow>
        <boxGeometry args={[0.3, 6, 30]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[20, 3, 0]} receiveShadow>
        <boxGeometry args={[0.3, 6, 30]} />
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
  const positions: [number, number, number][] = useMemo(
    () => [
      [-10, 5.8, -5],
      [0, 5.8, -5],
      [10, 5.8, -5],
      [-10, 5.8, 5],
      [0, 5.8, 5],
      [10, 5.8, 5],
      [-10, 5.8, 0],
      [0, 5.8, 0],
      [10, 5.8, 0],
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 6, 0]}>
        <boxGeometry args={[40, 0.1, 30]} />
        <meshStandardMaterial color="#f0ece4" />
      </mesh>
      {positions.map((pos, i) => (
        <group key={i}>
          <mesh position={pos}>
            <boxGeometry args={[2, 0.05, 0.4]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffee"
              emissiveIntensity={0.4}
            />
          </mesh>
          <pointLight position={[pos[0], pos[1] - 0.1, pos[2]]} intensity={0.3} distance={8} color="#fffde8" />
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
        <meshStandardMaterial
          color="#f5e6c8"
          emissive="#ffeeaa"
          emissiveIntensity={intensity * 0.3}
        />
      </mesh>
      <pointLight position={[0, 0.35, 0]} intensity={intensity} distance={3} color="#ffe8b0" />
    </group>
  );
}

function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 50;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = Math.random() * 5 + 0.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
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
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#e8dcc8" transparent opacity={0.4} />
    </points>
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

      <CoffeeMachine />
      <Plant position={[-5, 0, 0]} />
      <Plant position={[5, 0, 0]} />
      <Plant position={[-19, 0, -14]} />
      <Plant position={[19, 0, 14]} />

      <FloatingParticles />

      <ambientLight intensity={0.3} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={0.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
    </group>
  );
}
