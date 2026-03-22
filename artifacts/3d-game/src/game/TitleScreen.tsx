import { useGameStore } from "./store";

export function TitleScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const phase = useGameStore((s) => s.phase);

  if (phase !== "title") return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, rgba(20,15,10,0.95) 0%, rgba(40,30,20,0.9) 100%)",
        zIndex: 100,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 600 }}>
        <h1
          style={{
            fontSize: 48,
            color: "#e8d5b8",
            letterSpacing: 4,
            marginBottom: 8,
            textTransform: "uppercase",
            fontWeight: 300,
          }}
        >
          Talent Acquisition
        </h1>
        <h2
          style={{
            fontSize: 24,
            color: "#c4a882",
            letterSpacing: 8,
            marginBottom: 40,
            textTransform: "uppercase",
            fontWeight: 300,
          }}
        >
          Simulator
        </h2>

        <div
          style={{
            width: 60,
            height: 1,
            background: "#8a7560",
            margin: "0 auto 40px",
          }}
        />

        <p
          style={{
            color: "#9a8a74",
            fontSize: 14,
            lineHeight: 1.8,
            marginBottom: 50,
            maxWidth: 450,
            margin: "0 auto 50px",
          }}
        >
          Grow Quiet Valley Tech from 12 to 200 employees. <br />
          Post jobs. Survive meetings. Cross-examine candidates. <br />
          Don't spill the bowl.
        </p>

        <button
          onClick={startGame}
          style={{
            background: "none",
            border: "1px solid #8a7560",
            color: "#e8d5b8",
            padding: "14px 48px",
            fontSize: 16,
            letterSpacing: 3,
            cursor: "pointer",
            textTransform: "uppercase",
            fontFamily: "'Courier New', monospace",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#8a7560";
            e.currentTarget.style.color = "#1a1510";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "none";
            e.currentTarget.style.color = "#e8d5b8";
          }}
        >
          Begin Week 1
        </button>

        <p
          style={{
            color: "#6a5a44",
            fontSize: 11,
            marginTop: 40,
            letterSpacing: 2,
          }}
        >
          QUIET VALLEY TECH &bull; EST. 2024
        </p>
      </div>
    </div>
  );
}
