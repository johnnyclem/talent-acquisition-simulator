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
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #d8dce4 0%, #e4e0dc 50%, #d8dce4 100%)", zIndex: 0 }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 80%, rgba(180,160,140,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(140,160,180,0.1) 0%, transparent 50%)" }} />
    </div>
  );
}

export function Game() {
  const [webglFailed, setWebglFailed] = useState(false);

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#d8dce4", overflow: "hidden" }}>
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
          <fog attach="fog" args={["#d8dce4", 25, 55]} />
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
