import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, type GamePhase } from "./store";

const CAMERA_CONFIGS: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  title: { position: [0, 8, 20], target: [0, 2, 0] },
  desk: { position: [0, 3, 16], target: [0, 1, 12] },
  meeting: { position: [0, 3.5, -2], target: [0, 1.5, -5] },
  interview: { position: [0, 3, 11], target: [0, 1.5, 8] },
  wrapup: { position: [0, 5, 15], target: [0, 2, 5] },
  gameover: { position: [0, 10, 25], target: [0, 0, 0] },
  paused: { position: [0, 12, 18], target: [0, 0, 0] },
};

export function CameraController() {
  const { camera } = useThree();
  const phase = useGameStore((s) => s.phase);
  const previousPhase = useGameStore((s) => s.previousPhase);
  const targetPos = useRef(new THREE.Vector3(0, 8, 20));
  const targetLook = useRef(new THREE.Vector3(0, 2, 0));
  const currentLook = useRef(new THREE.Vector3(0, 2, 0));
  const shakeIntensity = useRef(0);
  const shakeDecay = useRef(0);

  useEffect(() => {
    const p = phase === "paused" ? previousPhase : phase;
    const config = CAMERA_CONFIGS[p] || CAMERA_CONFIGS.title;
    if (config) {
      targetPos.current.set(...config.position);
      targetLook.current.set(...config.target);
    }
  }, [phase, previousPhase]);

  useFrame((_, delta) => {
    const speed = 2 * delta;
    camera.position.lerp(targetPos.current, speed);
    currentLook.current.lerp(targetLook.current, speed);

    if (shakeIntensity.current > 0.01) {
      camera.position.x += (Math.random() - 0.5) * shakeIntensity.current;
      camera.position.y += (Math.random() - 0.5) * shakeIntensity.current * 0.5;
      shakeIntensity.current *= 1 - shakeDecay.current * delta;
    }

    camera.lookAt(currentLook.current);
  });

  useEffect(() => {
    const handleShake = () => {
      shakeIntensity.current = 0.15;
      shakeDecay.current = 5;
    };
    window.addEventListener("camera-shake", handleShake);
    return () => window.removeEventListener("camera-shake", handleShake);
  }, []);

  return null;
}
