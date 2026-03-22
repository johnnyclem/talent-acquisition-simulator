import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { OfficeEnvironment } from "./OfficeEnvironment";
import { CameraController } from "./CameraController";
import { TitleScreen } from "./TitleScreen";
import { DeskPhase } from "./DeskPhase";
import { MeetingPhase } from "./MeetingPhase";
import { InterviewPhase } from "./InterviewPhase";
import { WrapupPhase } from "./WrapupPhase";
import { GameOverScreen } from "./GameOverScreen";
import { HUD } from "./HUD";
import { PauseMenu } from "./PauseMenu";
import { useGameStore } from "./store";

function ScreenFade() {
  const screenFade = useGameStore((s) => s.screenFade);
  if (screenFade <= 0) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: `rgba(0,0,0,${screenFade})`, zIndex: 95, pointerEvents: "none", transition: "opacity 0.5s" }} />
  );
}

function WebGLFallback() {
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0a0a14 0%, #1a1520 50%, #0a0a14 100%)", zIndex: 0 }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 80%, rgba(100,80,60,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(60,80,100,0.05) 0%, transparent 50%)" }} />
    </div>
  );
}

export function Game() {
  const [webglFailed, setWebglFailed] = useState(false);

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a14", overflow: "hidden" }}>
      {!webglFailed ? (
        <Canvas
          shadows
          camera={{ position: [0, 8, 20], fov: 50 }}
          style={{ position: "absolute", inset: 0 }}
          onCreated={() => {}}
          fallback={<WebGLFallback />}
          onError={() => setWebglFailed(true)}
        >
          <CameraController />
          <OfficeEnvironment />
          <fog attach="fog" args={["#0a0a14", 15, 40]} />
        </Canvas>
      ) : (
        <WebGLFallback />
      )}

      <ScreenFade />
      <TitleScreen />
      <HUD />
      <DeskPhase />
      <MeetingPhase />
      <InterviewPhase />
      <WrapupPhase />
      <GameOverScreen />
      <PauseMenu />
    </div>
  );
}
