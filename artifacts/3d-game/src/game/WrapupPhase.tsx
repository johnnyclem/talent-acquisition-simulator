import { useGameStore } from "./store";

export function WrapupPhase() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const advanceDay = useGameStore((s) => s.advanceDay);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const employees = useGameStore((s) => s.employees);
  const targetEmployees = useGameStore((s) => s.targetEmployees);
  const legalScore = useGameStore((s) => s.legalScore);
  const morale = useGameStore((s) => s.morale);
  const budget = useGameStore((s) => s.budget);
  const hrViolations = useGameStore((s) => s.hrViolations);
  const candidates = useGameStore((s) => s.candidates);

  if (phase !== "wrapup") return null;

  const hired = candidates.filter((c) => c.status === "hired").length;
  const rejected = candidates.filter((c) => c.status === "rejected").length;
  const inPipeline = candidates.filter((c) => c.status === "qualified" || c.status === "new").length;

  const isGameOver = hrViolations >= 3 || legalScore <= 0;
  const isWin = employees >= targetEmployees;

  const nextDay = () => {
    if (isGameOver) {
      setPhase("gameover");
      return;
    }
    if (isWin) {
      setPhase("gameover");
      return;
    }
    advanceDay();
    setPhase("desk");
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.8)",
        zIndex: 50,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div
        style={{
          background: "#1a1a2e",
          borderRadius: 12,
          padding: 32,
          maxWidth: 550,
          width: "90%",
          border: "1px solid #333",
        }}
      >
        <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 4 }}>End of Day</h2>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>
          Week {week}, Day {day}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
          <MetricCard label="Employees" value={`${employees}/${targetEmployees}`} color={employees > targetEmployees * 0.5 ? "#4a8a4a" : "#8a8a2a"} />
          <MetricCard label="Legal Score" value={`${legalScore}%`} color={legalScore > 80 ? "#4a8a4a" : legalScore > 50 ? "#8a8a2a" : "#8a3a3a"} />
          <MetricCard label="Morale" value={`${morale}%`} color={morale > 60 ? "#4a8a4a" : "#8a8a2a"} />
          <MetricCard label="Budget" value={`$${(budget / 1000).toFixed(0)}K`} color={budget > 200000 ? "#4a8a4a" : "#8a3a3a"} />
        </div>

        <div
          style={{
            background: "#12121e",
            borderRadius: 8,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <div style={{ color: "#888", fontSize: 12, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>
            Pipeline Summary
          </div>
          <div style={{ display: "flex", justifyContent: "space-around" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#5af", fontSize: 24, fontWeight: "bold" }}>{hired}</div>
              <div style={{ color: "#666", fontSize: 11 }}>Hired</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#a55", fontSize: 24, fontWeight: "bold" }}>{rejected}</div>
              <div style={{ color: "#666", fontSize: 11 }}>Rejected</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#aa5", fontSize: 24, fontWeight: "bold" }}>{inPipeline}</div>
              <div style={{ color: "#666", fontSize: 11 }}>In Pipeline</div>
            </div>
          </div>
        </div>

        {hrViolations > 0 && (
          <div
            style={{
              background: "#2a1a1a",
              borderRadius: 8,
              padding: 12,
              marginBottom: 20,
              border: "1px solid #4a2a2a",
            }}
          >
            <div style={{ color: "#a55", fontSize: 13 }}>
              &#9888; HR Violations: {hrViolations}/3
              {hrViolations >= 2 && " - One more and it's game over!"}
            </div>
          </div>
        )}

        <button
          onClick={nextDay}
          style={{
            width: "100%",
            padding: "12px 24px",
            background: isGameOver ? "#4a1a1a" : isWin ? "#1a4a1a" : "#2a4a6a",
            border: isGameOver ? "1px solid #6a3a3a" : isWin ? "1px solid #3a6a3a" : "1px solid #4a6a8a",
            color: isGameOver ? "#c88" : isWin ? "#8c8" : "#acd",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 14,
            fontFamily: "'Courier New', monospace",
          }}
        >
          {isGameOver ? "Face the Consequences..." : isWin ? "Celebrate! You did it!" : `Start Day ${day >= 5 ? 1 : day + 1} →`}
        </button>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div
      style={{
        background: "#12121e",
        borderRadius: 8,
        padding: 16,
        textAlign: "center",
      }}
    >
      <div style={{ color, fontSize: 22, fontWeight: "bold" }}>{value}</div>
      <div style={{ color: "#666", fontSize: 11, marginTop: 4 }}>{label}</div>
    </div>
  );
}
