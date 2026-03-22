import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, type GamePhase } from "./store";

const CAMERA_CONFIGS: Record<GamePhase, { position: [number, number, number]; target: [number, number, number] }> = {
  title: { position: [0, 8, 20], target: [0, 2, 0] },
  desk: { position: [0, 3, 16], target: [0, 1, 12] },
  meeting: { position: [0, 3.5, -2], target: [0, 1.5, -5] },
  interview: { position: [0, 3, 11], target: [0, 1.5, 8] },
  wrapup: { position: [0, 5, 15], target: [0, 2, 5] },
  gameover: { position: [0, 10, 25], target: [0, 0, 0] },
};

export function CameraController() {
  const { camera } = useThree();
  const phase = useGameStore((s) => s.phase);
  const targetPos = useRef(new THREE.Vector3(0, 8, 20));
  const targetLook = useRef(new THREE.Vector3(0, 2, 0));
  const currentLook = useRef(new THREE.Vector3(0, 2, 0));

  useEffect(() => {
    const config = CAMERA_CONFIGS[phase];
    if (config) {
      targetPos.current.set(...config.position);
      targetLook.current.set(...config.target);
    }
  }, [phase]);

  useFrame((_, delta) => {
    const speed = 2 * delta;
    camera.position.lerp(targetPos.current, speed);
    currentLook.current.lerp(targetLook.current, speed);
    camera.lookAt(currentLook.current);
  });

  return null;
}
