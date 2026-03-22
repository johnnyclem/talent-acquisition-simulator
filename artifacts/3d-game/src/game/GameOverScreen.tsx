import { useGameStore } from "./store";

export function GameOverScreen() {
  const phase = useGameStore((s) => s.phase);
  const employees = useGameStore((s) => s.employees);
  const targetEmployees = useGameStore((s) => s.targetEmployees);
  const hrViolations = useGameStore((s) => s.hrViolations);
  const legalScore = useGameStore((s) => s.legalScore);
  const week = useGameStore((s) => s.week);
  const startGame = useGameStore((s) => s.startGame);

  if (phase !== "gameover") return null;

  const isWin = employees >= targetEmployees;
  const isLawsuit = hrViolations >= 3 || legalScore <= 0;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: isWin
          ? "linear-gradient(180deg, rgba(10,30,10,0.95) 0%, rgba(20,40,20,0.95) 100%)"
          : "linear-gradient(180deg, rgba(30,10,10,0.95) 0%, rgba(40,15,15,0.95) 100%)",
        zIndex: 100,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 500, padding: 32 }}>
        {isWin ? (
          <>
            <h1 style={{ fontSize: 42, color: "#8c8", marginBottom: 16, letterSpacing: 4 }}>CONGRATULATIONS</h1>
            <p style={{ color: "#6a8a6a", fontSize: 16, lineHeight: 1.8, marginBottom: 32 }}>
              You grew Quiet Valley Tech from 12 to {employees} employees in {week} weeks.
              <br />
              The bowl is full.
            </p>
          </>
        ) : isLawsuit ? (
          <>
            <h1 style={{ fontSize: 42, color: "#c88", marginBottom: 16, letterSpacing: 4 }}>GAME OVER</h1>
            <p
              style={{
                color: "#9a7a6a",
                fontSize: 18,
                marginBottom: 16,
                fontStyle: "italic",
              }}
            >
              "The bowl spilled."
            </p>
            <p style={{ color: "#8a6a5a", fontSize: 14, lineHeight: 1.8, marginBottom: 32 }}>
              {hrViolations >= 3
                ? "Three HR violations. Legal is on the phone. Your desk is being packed."
                : "Your legal score hit zero. The lawyers are here. It's not a meeting you'll enjoy."}
              <br />
              <br />
              Employees hired: {employees}/{targetEmployees}
              <br />
              Weeks survived: {week}
            </p>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: 42, color: "#aa8", marginBottom: 16, letterSpacing: 4 }}>TIME'S UP</h1>
            <p style={{ color: "#8a7a5a", fontSize: 14, lineHeight: 1.8, marginBottom: 32 }}>
              You ran out of time. The board isn't happy.
              <br />
              Employees: {employees}/{targetEmployees}
            </p>
          </>
        )}

        <button
          onClick={startGame}
          style={{
            background: "none",
            border: "1px solid #666",
            color: "#ccc",
            padding: "12px 40px",
            fontSize: 14,
            letterSpacing: 2,
            cursor: "pointer",
            textTransform: "uppercase",
            fontFamily: "'Courier New', monospace",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#333";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "none";
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
