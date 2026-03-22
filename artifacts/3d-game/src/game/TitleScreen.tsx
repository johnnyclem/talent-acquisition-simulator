import { useState } from "react";
import { useGameStore } from "./store";

export function TitleScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const loadGame = useGameStore((s) => s.loadGame);
  const hasSave = useGameStore((s) => s.hasSave);
  const phase = useGameStore((s) => s.phase);
  const [showNGP, setShowNGP] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  if (phase !== "title") return null;

  const handleLoad = () => {
    const success = loadGame();
    if (!success) {
      setLoadFailed(true);
      setTimeout(() => setLoadFailed(false), 2000);
    }
  };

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
        <h1 style={{ fontSize: 48, color: "#e8d5b8", letterSpacing: 4, marginBottom: 8, textTransform: "uppercase", fontWeight: 300 }}>
          Talent Acquisition
        </h1>
        <h2 style={{ fontSize: 24, color: "#c4a882", letterSpacing: 8, marginBottom: 40, textTransform: "uppercase", fontWeight: 300 }}>
          Simulator
        </h2>

        <div style={{ width: 60, height: 1, background: "#8a7560", margin: "0 auto 40px" }} />

        <p style={{ color: "#9a8a74", fontSize: 14, lineHeight: 1.8, marginBottom: 50, maxWidth: 450, margin: "0 auto 50px" }}>
          Grow Quiet Valley Tech from 12 to 200 employees.
          <br />
          Post jobs. Survive meetings. Cross-examine candidates.
          <br />
          Don't spill the bowl.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
          <button
            onClick={() => startGame()}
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
              width: 280,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#8a7560"; e.currentTarget.style.color = "#1a1510"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#e8d5b8"; }}
          >
            Begin Week 1
          </button>

          {hasSave() && (
            <button
              onClick={handleLoad}
              style={{
                background: "none",
                border: "1px solid #5a5a6a",
                color: "#aaa",
                padding: "10px 48px",
                fontSize: 13,
                letterSpacing: 2,
                cursor: "pointer",
                textTransform: "uppercase",
                fontFamily: "'Courier New', monospace",
                width: 280,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#3a3a4a"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
            >
              Continue Save
            </button>
          )}

          <button
            onClick={() => setShowNGP(!showNGP)}
            style={{
              background: "none",
              border: "1px solid #4a3a2a",
              color: "#8a7560",
              padding: "8px 48px",
              fontSize: 11,
              letterSpacing: 2,
              cursor: "pointer",
              textTransform: "uppercase",
              fontFamily: "'Courier New', monospace",
              width: 280,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#2a2a2a"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
          >
            New Game+
          </button>

          {showNGP && (
            <div style={{ background: "#1a1a1a", border: "1px solid #3a3a3a", borderRadius: 8, padding: 16, maxWidth: 350, marginTop: 8 }}>
              <p style={{ color: "#aa8866", fontSize: 12, lineHeight: 1.6, marginBottom: 12 }}>
                Harder candidates, smaller budget ($400K), but you keep your perks and achievements.
              </p>
              <button
                onClick={() => startGame(true)}
                style={{
                  background: "#3a2a1a",
                  border: "1px solid #6a5a4a",
                  color: "#c8a878",
                  padding: "8px 24px",
                  fontSize: 12,
                  cursor: "pointer",
                  fontFamily: "'Courier New', monospace",
                  borderRadius: 4,
                }}
              >
                Start New Game+
              </button>
            </div>
          )}

          {loadFailed && (
            <div style={{ color: "#a55", fontSize: 12, marginTop: 8 }}>No save file found.</div>
          )}
        </div>

        <p style={{ color: "#6a5a44", fontSize: 11, marginTop: 40, letterSpacing: 2 }}>
          QUIET VALLEY TECH &bull; EST. 2024
        </p>
      </div>
    </div>
  );
}
