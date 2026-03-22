import { useGameStore } from "./store";
import { stopAudio } from "./aiDialogue";

export function HUD() {
  const phase = useGameStore((s) => s.phase);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const employees = useGameStore((s) => s.employees);
  const legalScore = useGameStore((s) => s.legalScore);
  const morale = useGameStore((s) => s.morale);
  const budget = useGameStore((s) => s.budget);
  const companyName = useGameStore((s) => s.companyName);
  const setPhase = useGameStore((s) => s.setPhase);
  const hrViolations = useGameStore((s) => s.hrViolations);
  const newGamePlus = useGameStore((s) => s.newGamePlus);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const audioVolume = useGameStore((s) => s.audioVolume);
  const setAudioMuted = useGameStore((s) => s.setAudioMuted);
  const setAudioVolume = useGameStore((s) => s.setAudioVolume);

  if (phase === "title" || phase === "gameover") return null;

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const phaseLabels: Record<string, string> = {
    desk: "Morning - Pipeline",
    meeting: "Mid-day - Meeting",
    interview: "Afternoon - Interviews",
    wrapup: "Evening - Wrap-up",
    paused: "PAUSED",
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 48,
        background: "rgba(15,15,25,0.9)",
        borderBottom: "1px solid #2a2a3e",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        zIndex: 90,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ color: "#8a7560", fontSize: 12, letterSpacing: 2, textTransform: "uppercase" }}>
          {companyName}
        </span>
        {newGamePlus && <span style={{ color: "#c8a878", fontSize: 10, background: "#3a2a1a", padding: "2px 6px", borderRadius: 3 }}>NG+</span>}
        <span style={{ color: "#444", fontSize: 12 }}>|</span>
        <span style={{ color: "#aaa", fontSize: 12 }}>
          Week {week} - {dayNames[day - 1] || "Mon"}
        </span>
      </div>

      <div style={{ color: "#c4a882", fontSize: 12, letterSpacing: 1 }}>
        {phaseLabels[phase] || phase}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: "#5af", fontSize: 13, fontWeight: "bold" }}>{employees}</div>
          <div style={{ color: "#555", fontSize: 8 }}>TEAM</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: legalScore > 80 ? "#5a5" : legalScore > 50 ? "#aa5" : "#a55", fontSize: 13, fontWeight: "bold" }}>{legalScore}%</div>
          <div style={{ color: "#555", fontSize: 8 }}>LEGAL</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: morale > 60 ? "#5a5" : morale > 40 ? "#aa5" : "#a55", fontSize: 13, fontWeight: "bold" }}>{morale}%</div>
          <div style={{ color: "#555", fontSize: 8 }}>MORALE</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: budget > 200000 ? "#5af" : "#a55", fontSize: 13, fontWeight: "bold" }}>${(budget / 1000).toFixed(0)}K</div>
          <div style={{ color: "#555", fontSize: 8 }}>BUDGET</div>
        </div>
        {hrViolations > 0 && (
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#a55", fontSize: 13, fontWeight: "bold" }}>{hrViolations}/3</div>
            <div style={{ color: "#555", fontSize: 8 }}>HR</div>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button
            onClick={() => { const next = !audioMuted; setAudioMuted(next); if (next) stopAudio(); }}
            style={{
              background: "none",
              border: "1px solid #444",
              color: audioMuted ? "#a55" : "#5a5",
              padding: "4px 8px",
              fontSize: 10,
              cursor: "pointer",
              borderRadius: 4,
              fontFamily: "'Courier New', monospace",
            }}
            title={audioMuted ? "Unmute voice acting" : "Mute voice acting"}
          >
            {audioMuted ? "\u2716" : "\u266A"}
          </button>
          {!audioMuted && (
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audioVolume * 100)}
              onChange={(e) => setAudioVolume(parseInt(e.target.value) / 100)}
              style={{ width: 50, height: 4, accentColor: "#5a5", cursor: "pointer" }}
              title={`Volume: ${Math.round(audioVolume * 100)}%`}
            />
          )}
        </div>
        <button
          onClick={() => setPhase(phase === "paused" ? useGameStore.getState().previousPhase : "paused")}
          style={{
            background: "none",
            border: "1px solid #444",
            color: "#888",
            padding: "4px 10px",
            fontSize: 10,
            cursor: "pointer",
            borderRadius: 4,
            fontFamily: "'Courier New', monospace",
          }}
        >
          {phase === "paused" ? "RESUME" : "PAUSE"}
        </button>
      </div>
    </div>
  );
}
