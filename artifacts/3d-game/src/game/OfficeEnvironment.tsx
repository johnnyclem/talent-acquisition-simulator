import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "./store";

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[60, 50]} />
      <meshStandardMaterial color="#c8bfb4" />
    </mesh>
  );
}

function FloorTiles() {
  const tiles: React.JSX.Element[] = [];
  for (let x = -24; x <= 24; x += 8) {
    for (let z = -20; z <= 16; z += 8) {
      tiles.push(
        <mesh key={`${x}-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.001, z]}>
          <planeGeometry args={[7.8, 7.8]} />
          <meshStandardMaterial color={(x + z) % 16 === 0 ? "#d4ccc2" : "#c0b8ae"} />
        </mesh>
      );
    }
  }
  return <group>{tiles}</group>;
}

function Walls() {
  const wallColor = "#f0ebe4";
  const accentStripe = "#e0d8ce";
  return (
    <group>
      <mesh position={[0, 3, -24]} receiveShadow>
        <boxGeometry args={[60, 6, 0.3]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[0, 0.5, -23.8]} receiveShadow>
        <boxGeometry args={[60, 1, 0.1]} />
        <meshStandardMaterial color={accentStripe} />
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

      {[-10, 0, 10].map((x) => (
        <group key={x}>
          <mesh position={[x, 4, -23.85]}>
            <boxGeometry args={[3, 3.5, 0.05]} />
            <meshStandardMaterial color="#d6e8f0" transparent opacity={0.4} />
          </mesh>
          <mesh position={[x, 4, -23.82]}>
            <boxGeometry args={[3.1, 3.6, 0.02]} />
            <meshStandardMaterial color="#aab8c0" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Desk({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#c49a6c" />
      </mesh>
      {[[-0.7, 0.375, -0.3], [0.7, 0.375, -0.3], [-0.7, 0.375, 0.3], [0.7, 0.375, 0.3]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.05, 0.75, 0.05]} />
          <meshStandardMaterial color="#a07848" />
        </mesh>
      ))}
      <mesh position={[0, 0.9, -0.1]} castShadow>
        <boxGeometry args={[0.5, 0.35, 0.02]} />
        <meshStandardMaterial color="#1a1a2e" emissive="#3a6aaa" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 0.1]} castShadow>
        <boxGeometry args={[0.35, 0.02, 0.15]} />
        <meshStandardMaterial color="#555" />
      </mesh>
    </group>
  );
}

function Chair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.5, 0.05, 0.5]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[0, 0.7, -0.22]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.05]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.45]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      {[[-0.15, 0, -0.15], [0.15, 0, -0.15], [-0.15, 0, 0.15], [0.15, 0, 0.15]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.04]} />
          <meshStandardMaterial color="#666" />
        </mesh>
      ))}
    </group>
  );
}

interface PersonProps {
  position: [number, number, number];
  rotation?: number;
  bodyColor: string;
  skinColor?: string;
  hairColor?: string;
  seated?: boolean;
  label?: string;
}

function Person({ position, rotation = 0, bodyColor, skinColor = "#e8c4a0", hairColor = "#3a2a1a", seated = false }: PersonProps) {
  const yOffset = seated ? -0.35 : 0;

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.85 + yOffset, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.5, 4, 8]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>

      <mesh position={[0, 1.35 + yOffset, 0]} castShadow>
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshStandardMaterial color={skinColor} />
      </mesh>

      <mesh position={[0, 1.45 + yOffset, -0.02]} castShadow>
        <sphereGeometry args={[0.14, 8, 4]} />
        <meshStandardMaterial color={hairColor} />
      </mesh>

      {seated ? null : (
        <>
          <mesh position={[-0.08, 0.2, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.35, 4, 6]} />
            <meshStandardMaterial color="#2a3040" />
          </mesh>
          <mesh position={[0.08, 0.2, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.35, 4, 6]} />
            <meshStandardMaterial color="#2a3040" />
          </mesh>
        </>
      )}

      <mesh position={[-0.28, 0.9 + yOffset, 0]} castShadow rotation={[0, 0, 0.15]}>
        <capsuleGeometry args={[0.05, 0.3, 4, 6]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>
      <mesh position={[0.28, 0.9 + yOffset, 0]} castShadow rotation={[0, 0, -0.15]}>
        <capsuleGeometry args={[0.05, 0.3, 4, 6]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>
    </group>
  );
}

function AnimatedPerson({ position, rotation = 0, bodyColor, skinColor = "#e8c4a0", hairColor = "#3a2a1a", seated = false, animSpeed = 1 }: PersonProps & { animSpeed?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * animSpeed) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <Person position={position} rotation={rotation} bodyColor={bodyColor} skinColor={skinColor} hairColor={hairColor} seated={seated} />
    </group>
  );
}

function MeetingTable() {
  return (
    <group position={[0, 0, -5]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[4, 0.08, 2]} />
        <meshStandardMaterial color="#8a6840" />
      </mesh>
      {[[-1.8, 0.375, -0.8], [1.8, 0.375, -0.8], [-1.8, 0.375, 0.8], [1.8, 0.375, 0.8]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.08, 0.75, 0.08]} />
          <meshStandardMaterial color="#6a4828" />
        </mesh>
      ))}

      <Chair position={[-1.2, 0, -1.5]} rotation={0} />
      <Chair position={[0, 0, -1.5]} rotation={0} />
      <Chair position={[1.2, 0, -1.5]} rotation={0} />
      <Chair position={[-1.2, 0, 1.5]} rotation={Math.PI} />
      <Chair position={[0, 0, 1.5]} rotation={Math.PI} />
      <Chair position={[1.2, 0, 1.5]} rotation={Math.PI} />

      <Person position={[-1.2, 0, -1.5]} rotation={0} bodyColor="#c62828" skinColor="#e8c4a0" hairColor="#e0c878" seated label="Dana" />
      <Person position={[0, 0, -1.5]} rotation={0} bodyColor="#1565c0" skinColor="#d4a574" hairColor="#1a1a1a" seated label="Marcus" />
      <Person position={[1.2, 0, -1.5]} rotation={0} bodyColor="#2e7d32" skinColor="#c88a5c" hairColor="#1a0a0a" seated label="Priya" />

      <CoffeeMug position={[-1.5, 0.8, -0.3]} color="#cc4444" />
      <CoffeeMug position={[0.3, 0.8, -0.4]} color="#4466aa" />
      <PaperStack position={[0.8, 0.8, 0.2]} />
      <Laptop position={[-0.5, 0.8, 0.3]} />
    </group>
  );
}

function InterviewSetup() {
  return (
    <group position={[0, 0, 8]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[2.5, 0.06, 1.2]} />
        <meshStandardMaterial color="#a0805a" />
      </mesh>
      {[[-1.1, 0.375, -0.5], [1.1, 0.375, -0.5], [-1.1, 0.375, 0.5], [1.1, 0.375, 0.5]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.06, 0.75, 0.06]} />
          <meshStandardMaterial color="#7a5a3a" />
        </mesh>
      ))}
      <Chair position={[0, 0, -1.2]} rotation={0} />
      <Chair position={[0, 0, 1.2]} rotation={Math.PI} />

      <Person position={[0, 0, -1.2]} rotation={0} bodyColor="#546e7a" skinColor="#d4a574" hairColor="#4a3020" seated label="Candidate" />

      <PaperStack position={[-0.5, 0.78, -0.2]} />
      <CoffeeMug position={[0.6, 0.78, -0.3]} color="#55aa55" />
      <WaterBottle position={[-0.8, 0.78, 0.1]} />

      <mesh position={[-2.5, 1.5, 0]} castShadow>
        <boxGeometry args={[0.05, 2, 1.5]} />
        <meshStandardMaterial color="#f8f4ee" />
      </mesh>
      <mesh position={[-2.45, 2.2, 0]}>
        <boxGeometry args={[0.02, 0.3, 0.3]} />
        <meshStandardMaterial color="#e05555" />
      </mesh>
      <mesh position={[-2.45, 1.8, -0.3]}>
        <boxGeometry args={[0.02, 0.2, 0.2]} />
        <meshStandardMaterial color="#5588dd" />
      </mesh>
      <mesh position={[-2.45, 1.4, 0.2]}>
        <boxGeometry args={[0.02, 0.25, 0.25]} />
        <meshStandardMaterial color="#55bb77" />
      </mesh>
    </group>
  );
}

function BreakRoom() {
  return (
    <group position={[-24, 0, -5]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#e8e4de" />
      </mesh>
      {[[-0.65, 0.375, -0.3], [0.65, 0.375, -0.3], [-0.65, 0.375, 0.3], [0.65, 0.375, 0.3]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.04, 0.75, 0.04]} />
          <meshStandardMaterial color="#bbb" />
        </mesh>
      ))}

      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.3]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>
      <mesh position={[0, 1.3, 0.16]}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#44dd44" emissive="#22cc22" emissiveIntensity={0.8} />
      </mesh>

      <mesh position={[-2, 0.4, -2]} castShadow>
        <boxGeometry args={[1.8, 0.8, 0.8]} />
        <meshStandardMaterial color="#6688aa" />
      </mesh>

      <AnimatedPerson position={[-2, 0.35, -1.2]} rotation={Math.PI} bodyColor="#8e6baa" skinColor="#f0d0a8" hairColor="#c8a050" seated animSpeed={0.8} />

      <mesh position={[2, 0.4, 0]} castShadow>
        <boxGeometry args={[2, 0.05, 1]} />
        <meshStandardMaterial color="#b09060" />
      </mesh>
      {[[-0.8, 0.2, -0.4], [0.8, 0.2, -0.4], [-0.8, 0.2, 0.4], [0.8, 0.2, 0.4]].map((pos, i) => (
        <mesh key={i} position={[pos[0] + 2, pos[1], pos[2]]} castShadow>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
          <meshStandardMaterial color="#8a6a40" />
        </mesh>
      ))}
      <Chair position={[1, 0, 0]} rotation={Math.PI / 2} />
      <Chair position={[3, 0, 0]} rotation={-Math.PI / 2} />

      <Person position={[1, 0, 0]} rotation={Math.PI / 2} bodyColor="#e88844" skinColor="#c88a5c" hairColor="#1a1a1a" seated />
      <Person position={[3, 0, 0]} rotation={-Math.PI / 2} bodyColor="#44aa88" skinColor="#e8c4a0" hairColor="#8a5030" seated />

      <CoffeeMug position={[1.5, 0.43, 0.1]} color="#dd8844" />
      <CoffeeMug position={[2.5, 0.43, -0.1]} color="#88bb44" />

      <mesh position={[-3, 2.5, -3.5]} castShadow>
        <boxGeometry args={[2, 1.2, 0.05]} />
        <meshStandardMaterial color="#445566" />
      </mesh>
      <mesh position={[-3, 2.5, -3.47]}>
        <boxGeometry args={[1.8, 1, 0.01]} />
        <meshStandardMaterial color="#2a3a4a" emissive="#3388cc" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function HRHallway() {
  return (
    <group position={[24, 0, -5]}>
      <mesh position={[0, 2.5, -3.5]} castShadow>
        <boxGeometry args={[3, 1.5, 0.05]} />
        <meshStandardMaterial color="#f0ebe4" />
      </mesh>
      <mesh position={[0, 2.8, -3.45]}>
        <boxGeometry args={[2.5, 0.3, 0.02]} />
        <meshStandardMaterial color="#4477aa" />
      </mesh>
      <mesh position={[0, 2.3, -3.45]}>
        <boxGeometry args={[2, 0.6, 0.01]} />
        <meshStandardMaterial color="#f8f4ee" />
      </mesh>

      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, 0, i * 2.5 - 2]}>
          <mesh position={[-2, 0.4, 0]} castShadow>
            <boxGeometry args={[1, 0.8, 0.4]} />
            <meshStandardMaterial color="#4a4a4a" />
          </mesh>
          <mesh position={[-2, 0.85, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.35]} />
            <meshStandardMaterial color="#5a5a5a" />
          </mesh>
        </group>
      ))}

      <AnimatedPerson position={[3, 0, -2]} rotation={-Math.PI / 4} bodyColor="#cc7744" skinColor="#e8c4a0" hairColor="#d4a050" animSpeed={1.2} />
      <AnimatedPerson position={[3.5, 0, 1]} rotation={Math.PI / 3} bodyColor="#4488aa" skinColor="#d4a574" hairColor="#2a1a0a" animSpeed={0.9} />

      <mesh position={[2, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#a0805a" />
      </mesh>
      <Chair position={[2, 0, 1]} rotation={Math.PI} />
      <Chair position={[2, 0, -1]} rotation={0} />

      <WaterCooler position={[-3, 0, 3]} />
    </group>
  );
}

function CoffeeMachine() {
  return (
    <group position={[-12, 0, 0]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1, 0.05, 0.6]} />
        <meshStandardMaterial color="#e8e4de" />
      </mesh>
      {[[-0.4, 0.375, -0.25], [0.4, 0.375, -0.25], [-0.4, 0.375, 0.25], [0.4, 0.375, 0.25]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.04, 0.75, 0.04]} />
          <meshStandardMaterial color="#bbb" />
        </mesh>
      ))}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.3]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>
      <mesh position={[0, 1.3, 0.16]}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#44dd44" emissive="#22cc22" emissiveIntensity={0.8} />
      </mesh>
      <CoffeeMug position={[0.3, 0.78, 0.1]} color="#cc6633" />

      <AnimatedPerson position={[0.8, 0, 0.5]} rotation={-Math.PI / 2} bodyColor="#7a5090" skinColor="#f0d0a8" hairColor="#c0a040" animSpeed={0.6} />
    </group>
  );
}

function CoffeeMug({ position, color = "#cc4444" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.08, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.025, 0.008, 6, 8, Math.PI]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function PaperStack({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 0.01, 0.02, 0.03].map((y, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 0.02, y, (Math.random() - 0.5) * 0.02]} rotation={[0, (Math.random() - 0.5) * 0.1, 0]}>
          <boxGeometry args={[0.18, 0.005, 0.25]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#f8f4ee" : "#f0ebe4"} />
        </mesh>
      ))}
    </group>
  );
}

function Laptop({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]} castShadow>
        <boxGeometry args={[0.3, 0.015, 0.2]} />
        <meshStandardMaterial color="#c0c0c0" />
      </mesh>
      <mesh position={[0, 0.12, -0.09]} rotation={[-0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.3, 0.2, 0.008]} />
        <meshStandardMaterial color="#c0c0c0" />
      </mesh>
      <mesh position={[0, 0.125, -0.085]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.26, 0.16, 0.005]} />
        <meshStandardMaterial color="#1a1a2e" emissive="#4488cc" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function WaterBottle({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.15, 8]} />
        <meshStandardMaterial color="#88ccee" transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.02, 8]} />
        <meshStandardMaterial color="#4488aa" />
      </mesh>
    </group>
  );
}

function WaterCooler({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.35, 1, 0.35]} />
        <meshStandardMaterial color="#e0e0e0" />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.4, 12]} />
        <meshStandardMaterial color="#88bbdd" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0.15, 0.55, 0.18]}>
        <boxGeometry args={[0.03, 0.03, 0.02]} />
        <meshStandardMaterial color="#cc4444" />
      </mesh>
      <mesh position={[0.15, 0.5, 0.18]}>
        <boxGeometry args={[0.03, 0.03, 0.02]} />
        <meshStandardMaterial color="#4488cc" />
      </mesh>
    </group>
  );
}

function CeilingLights() {
  const positions: [number, number, number][] = useMemo(
    () => [
      [-10, 5.8, -5], [0, 5.8, -5], [10, 5.8, -5],
      [-10, 5.8, 5], [0, 5.8, 5], [10, 5.8, 5],
      [-24, 5.8, -5], [24, 5.8, -5],
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 6, -2]}>
        <boxGeometry args={[60, 0.1, 50]} />
        <meshStandardMaterial color="#f4f0ea" />
      </mesh>
      {positions.map((pos, i) => (
        <group key={i}>
          <mesh position={pos}>
            <boxGeometry args={[2, 0.05, 0.4]} />
            <meshStandardMaterial color="#ffffff" emissive="#fffff0" emissiveIntensity={0.6} />
          </mesh>
          {i < 4 && (
            <pointLight position={[pos[0], pos[1] - 0.1, pos[2]]} intensity={0.4} distance={12} color="#fff8e8" />
          )}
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
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[2.3, 1.3, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.5, 0.2, 0.04]}>
        <boxGeometry args={[0.8, 0.02, 0.005]} />
        <meshStandardMaterial color="#3366cc" />
      </mesh>
      <mesh position={[-0.3, 0.0, 0.04]}>
        <boxGeometry args={[0.6, 0.02, 0.005]} />
        <meshStandardMaterial color="#3366cc" />
      </mesh>
      <mesh position={[0.5, -0.1, 0.04]}>
        <boxGeometry args={[0.5, 0.5, 0.005]} />
        <meshStandardMaterial color="#cc3333" transparent opacity={0.15} />
      </mesh>
      <mesh position={[0.5, 0.3, 0.04]}>
        <boxGeometry args={[0.4, 0.3, 0.005]} />
        <meshStandardMaterial color="#33aa55" transparent opacity={0.15} />
      </mesh>
      {[[-1.0, -0.7, "#cc3333"], [-0.9, -0.7, "#3366cc"], [-0.8, -0.7, "#33aa55"], [-0.7, -0.7, "#333333"]].map(([x, y, c], i) => (
        <mesh key={i} position={[Number(x), Number(y), 0.035]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.08, 6]} />
          <meshStandardMaterial color={c as string} />
        </mesh>
      ))}
    </group>
  );
}

function Plant({ position, size = 1 }: { position: [number, number, number]; size?: number }) {
  return (
    <group position={position} scale={[size, size, size]}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.3, 8]} />
        <meshStandardMaterial color="#aa7744" />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.08, 8]} />
        <meshStandardMaterial color="#5a3a1a" />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <sphereGeometry args={[0.25, 8, 8]} />
        <meshStandardMaterial color="#4a8a3a" />
      </mesh>
      <mesh position={[0.1, 0.75, 0.08]} castShadow>
        <sphereGeometry args={[0.15, 6, 6]} />
        <meshStandardMaterial color="#5aaa44" />
      </mesh>
      <mesh position={[-0.08, 0.72, -0.06]} castShadow>
        <sphereGeometry args={[0.12, 6, 6]} />
        <meshStandardMaterial color="#3a7a2a" />
      </mesh>
    </group>
  );
}

function TallPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.15, 0.4, 8]} />
        <meshStandardMaterial color="#aa7744" />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.1, 8]} />
        <meshStandardMaterial color="#5a3a1a" />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 6]} />
        <meshStandardMaterial color="#3a6a2a" />
      </mesh>
      {[0, 1.2, 2.4, 3.6, 4.8].map((angle, i) => (
        <mesh key={i} position={[Math.cos(angle) * 0.2, 0.8 + i * 0.12, Math.sin(angle) * 0.2]} castShadow>
          <sphereGeometry args={[0.12 - i * 0.015, 6, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#4a8a3a" : "#5aaa44"} />
        </mesh>
      ))}
    </group>
  );
}

function DeskLamp({ position }: { position: [number, number, number] }) {
  const phase = useGameStore((s) => s.phase);
  const intensity = phase === "desk" ? 2 : 0.5;

  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.02, 8]} />
        <meshStandardMaterial color="#444" />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.4, 8]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      <mesh position={[0, 0.4, 0]} castShadow>
        <coneGeometry args={[0.12, 0.1, 8]} />
        <meshStandardMaterial color="#f5e6c8" emissive="#ffeeaa" emissiveIntensity={intensity * 0.4} />
      </mesh>
      <pointLight position={[0, 0.35, 0]} intensity={intensity} distance={4} color="#fff0d0" />
    </group>
  );
}

function WallArt({ position, color = "#4477aa" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.8, 0.03]} />
        <meshStandardMaterial color="#f0ebe4" />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[1, 0.6, 0.01]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-0.2, 0.1, 0.025]}>
        <circleGeometry args={[0.12, 8]} />
        <meshStandardMaterial color="#ffcc44" />
      </mesh>
      <mesh position={[0.15, -0.05, 0.025]}>
        <boxGeometry args={[0.3, 0.2, 0.005]} />
        <meshStandardMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

function CatBowl() {
  return (
    <group position={[-23, 0, -1]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.08, 12]} />
        <meshStandardMaterial color="#aaaacc" />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
        <meshStandardMaterial color="#bbccdd" />
      </mesh>
    </group>
  );
}

function OfficeCat() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const t = clock.getElapsedTime();
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.3;
      groupRef.current.children[2].position.y = 0.22 + Math.sin(t * 2) * 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[-22, 0, -2]}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.15, 4, 6]} />
        <meshStandardMaterial color="#e0a050" />
      </mesh>
      <mesh position={[0, 0.28, 0.1]} castShadow>
        <sphereGeometry args={[0.07, 6, 6]} />
        <meshStandardMaterial color="#e0a050" />
      </mesh>
      <mesh position={[0, 0.22, -0.15]}>
        <capsuleGeometry args={[0.02, 0.12, 4, 4]} />
        <meshStandardMaterial color="#e0a050" />
      </mesh>
      {[[-0.03, 0.34, 0.12], [0.03, 0.34, 0.12]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <coneGeometry args={[0.02, 0.04, 4]} />
          <meshStandardMaterial color="#d09040" />
        </mesh>
      ))}
    </group>
  );
}

function OpenFloorDesks() {
  const deskPositions: [number, number, number][] = [
    [12, 0, 2], [14, 0, 2], [12, 0, 5], [14, 0, 5],
    [-12, 0, 5], [-14, 0, 5], [-12, 0, 8], [-14, 0, 8],
  ];

  const sittingPeople: { pos: [number, number, number]; rot: number; body: string; skin: string; hair: string }[] = [
    { pos: [12, 0, 3.2], rot: Math.PI, body: "#4488aa", skin: "#e8c4a0", hair: "#3a2a1a" },
    { pos: [14, 0, 3.2], rot: Math.PI, body: "#aa4488", skin: "#d4a574", hair: "#1a1a1a" },
    { pos: [-12, 0, 6.2], rot: Math.PI, body: "#44aa66", skin: "#f0d0a8", hair: "#8a5030" },
    { pos: [-14, 0, 6.2], rot: Math.PI, body: "#aa6644", skin: "#c88a5c", hair: "#2a1a0a" },
  ];

  return (
    <group>
      {deskPositions.map((pos, i) => (
        <Desk key={i} position={pos} />
      ))}
      {deskPositions.map((pos, i) => (
        <Chair key={`c-${i}`} position={[pos[0], pos[1], pos[2] + 1.2]} rotation={Math.PI} />
      ))}
      {sittingPeople.map((p, i) => (
        <Person key={`p-${i}`} position={p.pos} rotation={p.rot} bodyColor={p.body} skinColor={p.skin} hairColor={p.hair} seated />
      ))}
    </group>
  );
}

function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 100;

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
        (pos as THREE.BufferAttribute).setY(i, y + Math.sin(Date.now() * 0.001 + i) * delta * 0.15);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#f0e8d8" transparent opacity={0.5} />
    </points>
  );
}

function DayNightLighting() {
  return (
    <>
      <ambientLight intensity={0.6} color="#f8f4f0" />
      <directionalLight position={[8, 12, 5]} intensity={0.8} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} color="#fff8e8" />
      <directionalLight position={[-5, 8, -3]} intensity={0.3} color="#e8f0ff" />
      <hemisphereLight args={["#e0e8f0", "#c0b8a8", 0.4]} />
    </>
  );
}

export function OfficeEnvironment() {
  return (
    <group>
      <Floor />
      <FloorTiles />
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

      <PaperStack position={[-3, 0.78, 11.8]} />
      <PaperStack position={[1, 0.78, 12.2]} />
      <CoffeeMug position={[-0.5, 0.78, 11.8]} color="#cc6633" />
      <CoffeeMug position={[3.5, 0.78, 12.2]} color="#4488aa" />
      <Laptop position={[-1, 0.78, 12.15]} />

      <MeetingTable />
      <Whiteboard position={[0, 3, -9.8]} />

      <InterviewSetup />

      <BreakRoom />
      <HRHallway />
      <CatBowl />
      <OfficeCat />

      <CoffeeMachine />

      <OpenFloorDesks />

      <Plant position={[-5, 0, 0]} />
      <Plant position={[5, 0, 0]} />
      <Plant position={[-29, 0, -23]} size={1.2} />
      <Plant position={[29, 0, 19]} />
      <Plant position={[-18, 0, -9]} />
      <Plant position={[18, 0, -9]} />
      <TallPlant position={[-6, 0, -10]} />
      <TallPlant position={[6, 0, -10]} />
      <TallPlant position={[-6, 0, 5]} />
      <TallPlant position={[6, 0, 5]} />

      <WallArt position={[20, 3, -23.8]} color="#cc5544" />
      <WallArt position={[-20, 3, -23.8]} color="#4488aa" />
      <WallArt position={[0, 3, 19.8]} color="#44aa66" />

      <FloatingParticles />
      <DayNightLighting />
    </group>
  );
}
