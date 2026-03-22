import { useGameStore } from "./store";

export function HUD() {
  const phase = useGameStore((s) => s.phase);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const employees = useGameStore((s) => s.employees);
  const legalScore = useGameStore((s) => s.legalScore);
  const companyName = useGameStore((s) => s.companyName);

  if (phase === "title" || phase === "gameover") return null;

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const phaseLabels: Record<string, string> = {
    desk: "Morning - Pipeline",
    meeting: "Mid-day - Meeting",
    interview: "Afternoon - Interviews",
    wrapup: "Evening - Wrap-up",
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
        <span style={{ color: "#444", fontSize: 12 }}>|</span>
        <span style={{ color: "#aaa", fontSize: 12 }}>
          Week {week} - {dayNames[day - 1] || "Mon"}
        </span>
      </div>

      <div style={{ color: "#c4a882", fontSize: 12, letterSpacing: 1 }}>
        {phaseLabels[phase] || phase}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ color: "#5af", fontSize: 14, fontWeight: "bold" }}>{employees}</div>
          <div style={{ color: "#555", fontSize: 9 }}>TEAM</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              color: legalScore > 80 ? "#5a5" : legalScore > 50 ? "#aa5" : "#a55",
              fontSize: 14,
              fontWeight: "bold",
            }}
          >
            {legalScore}%
          </div>
          <div style={{ color: "#555", fontSize: 9 }}>LEGAL</div>
        </div>
      </div>
    </div>
  );
}
