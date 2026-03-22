import { useState } from "react";
import { useGameStore } from "./store";
import { getEnding, LORE_ENTRIES } from "./data";

function AchievementsPanel({ onClose }: { onClose: () => void }) {
  const achievements = useGameStore((s) => s.achievements);

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #333", maxHeight: "80vh", overflowY: "auto" }}>
        <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 20 }}>Achievements</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {achievements.map((a) => (
            <div key={a.id} style={{ display: "flex", gap: 12, padding: "10px 14px", background: a.unlocked ? "#1a3a1a" : "#12121e", borderRadius: 6, border: `1px solid ${a.unlocked ? "#3a6a3a" : "#2a2a2a"}`, opacity: a.unlocked ? 1 : 0.5 }}>
              <div style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: a.unlocked ? "#2a4a2a" : "#1a1a1a", borderRadius: 4, fontSize: 16, color: a.unlocked ? "#8c8" : "#444" }}>{a.icon}</div>
              <div>
                <div style={{ color: a.unlocked ? "#ddd" : "#666", fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                <div style={{ color: a.unlocked ? "#888" : "#444", fontSize: 11 }}>{a.description}</div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={onClose} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Close</button>
      </div>
    </div>
  );
}

function LoreCodex({ onClose }: { onClose: () => void }) {
  const week = useGameStore((s) => s.week);
  const unlockedLore = LORE_ENTRIES.filter((l) => l.unlockWeek <= week);

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #333", maxHeight: "80vh", overflowY: "auto" }}>
        <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 20 }}>Quiet Valley Codex</h3>
        {unlockedLore.length === 0 ? (
          <div style={{ color: "#666", textAlign: "center", padding: 20 }}>Complete more weeks to unlock lore entries.</div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {unlockedLore.map((l) => (
              <div key={l.id} style={{ padding: 16, background: "#12121e", borderRadius: 8, border: "1px solid #2a2a3e" }}>
                <div style={{ color: "#c8a878", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{l.title}</div>
                <div style={{ color: "#aaa", fontSize: 12, lineHeight: 1.6 }}>{l.text}</div>
              </div>
            ))}
          </div>
        )}
        <button onClick={onClose} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Close</button>
      </div>
    </div>
  );
}

function CreditsScreen({ onClose }: { onClose: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.9)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ textAlign: "center", maxWidth: 400, padding: 32 }}>
        <h2 style={{ color: "#e8d5b8", fontSize: 28, marginBottom: 32, letterSpacing: 4 }}>CREDITS</h2>
        <div style={{ color: "#c4a882", fontSize: 14, lineHeight: 2.5 }}>
          <div>A game about hiring.</div>
          <div style={{ height: 20 }} />
          <div style={{ color: "#8a7560" }}>Game Design & Development</div>
          <div>Quiet Valley Studios</div>
          <div style={{ height: 20 }} />
          <div style={{ color: "#8a7560" }}>Special Thanks</div>
          <div>Every recruiter who left</div>
          <div>the bowl half-full.</div>
          <div style={{ height: 20 }} />
          <div style={{ color: "#8a7560" }}>Dedicated To</div>
          <div>The ones who keep trying.</div>
          <div style={{ height: 40 }} />
          <div style={{ color: "#6a5a44", fontSize: 11 }}>QUIET VALLEY TECH &bull; EST. 2024</div>
        </div>
        <button onClick={onClose} style={{ marginTop: 32, padding: "10px 32px", background: "none", border: "1px solid #555", color: "#aaa", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
          Back
        </button>
      </div>
    </div>
  );
}

export function GameOverScreen() {
  const phase = useGameStore((s) => s.phase);
  const employees = useGameStore((s) => s.employees);
  const hrViolations = useGameStore((s) => s.hrViolations);
  const legalScore = useGameStore((s) => s.legalScore);
  const week = useGameStore((s) => s.week);
  const startGame = useGameStore((s) => s.startGame);
  const weeklyScores = useGameStore((s) => s.weeklyScores);
  const newGamePlus = useGameStore((s) => s.newGamePlus);

  const [showAchievements, setShowAchievements] = useState(false);
  const [showLore, setShowLore] = useState(false);
  const [showCredits, setShowCredits] = useState(false);

  if (phase !== "gameover") return null;

  const ending = getEnding(employees, legalScore, hrViolations);
  const isWin = ending.id === "perfect" || ending.id === "good";
  const avgScore = weeklyScores.length > 0 ? Math.round(weeklyScores.reduce((a, b) => a + b, 0) / weeklyScores.length) : 0;

  if (showAchievements) return <AchievementsPanel onClose={() => setShowAchievements(false)} />;
  if (showLore) return <LoreCodex onClose={() => setShowLore(false)} />;
  if (showCredits) return <CreditsScreen onClose={() => setShowCredits(false)} />;

  const gradientBg = ending.id === "perfect"
    ? "linear-gradient(180deg, rgba(10,30,10,0.95) 0%, rgba(20,40,20,0.95) 100%)"
    : ending.id === "good"
      ? "linear-gradient(180deg, rgba(15,25,15,0.95) 0%, rgba(25,35,25,0.95) 100%)"
      : ending.id === "decent"
        ? "linear-gradient(180deg, rgba(25,20,10,0.95) 0%, rgba(35,30,15,0.95) 100%)"
        : "linear-gradient(180deg, rgba(30,10,10,0.95) 0%, rgba(40,15,15,0.95) 100%)";

  const titleColor = ending.id === "perfect" ? "#8c8" : ending.id === "good" ? "#9c9" : ending.id === "decent" ? "#cc9" : "#c88";

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: gradientBg, zIndex: 100, fontFamily: "'Courier New', monospace" }}>
      <div style={{ textAlign: "center", maxWidth: 550, padding: 32 }}>
        <h1 style={{ fontSize: 36, color: titleColor, marginBottom: 8, letterSpacing: 4, textTransform: "uppercase" }}>{ending.title}</h1>

        <p style={{ color: "#9a8a74", fontSize: 15, lineHeight: 1.8, marginBottom: 24, fontStyle: "italic" }}>
          {ending.description}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 32, background: "rgba(0,0,0,0.3)", borderRadius: 8, padding: 20 }}>
          <div><div style={{ color: "#5af", fontSize: 24, fontWeight: "bold" }}>{employees}</div><div style={{ color: "#666", fontSize: 10 }}>Employees</div></div>
          <div><div style={{ color: legalScore > 50 ? "#5a5" : "#a55", fontSize: 24, fontWeight: "bold" }}>{legalScore}%</div><div style={{ color: "#666", fontSize: 10 }}>Legal Score</div></div>
          <div><div style={{ color: "#aa8", fontSize: 24, fontWeight: "bold" }}>{week}</div><div style={{ color: "#666", fontSize: 10 }}>Weeks</div></div>
          <div><div style={{ color: "#5af", fontSize: 24, fontWeight: "bold" }}>{avgScore}</div><div style={{ color: "#666", fontSize: 10 }}>Avg Score</div></div>
          <div><div style={{ color: hrViolations > 0 ? "#a55" : "#5a5", fontSize: 24, fontWeight: "bold" }}>{hrViolations}</div><div style={{ color: "#666", fontSize: 10 }}>HR Violations</div></div>
          <div><div style={{ color: "#aa8", fontSize: 24, fontWeight: "bold" }}>{newGamePlus ? "NG+" : "Normal"}</div><div style={{ color: "#666", fontSize: 10 }}>Mode</div></div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
          <button onClick={() => startGame()} style={{ background: "none", border: "1px solid #666", color: "#ccc", padding: "12px 40px", fontSize: 14, letterSpacing: 2, cursor: "pointer", textTransform: "uppercase", fontFamily: "'Courier New', monospace", width: 280 }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#333"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}>
            Play Again
          </button>

          {isWin && (
            <button onClick={() => startGame(true)} style={{ background: "none", border: "1px solid #5a4a3a", color: "#c8a878", padding: "10px 40px", fontSize: 12, letterSpacing: 2, cursor: "pointer", textTransform: "uppercase", fontFamily: "'Courier New', monospace", width: 280 }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#2a2a1a"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}>
              New Game+
            </button>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setShowAchievements(true)} style={{ background: "none", border: "1px solid #444", color: "#888", padding: "8px 20px", fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>Achievements</button>
            <button onClick={() => setShowLore(true)} style={{ background: "none", border: "1px solid #444", color: "#888", padding: "8px 20px", fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>Codex</button>
            <button onClick={() => setShowCredits(true)} style={{ background: "none", border: "1px solid #444", color: "#888", padding: "8px 20px", fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>Credits</button>
          </div>
        </div>
      </div>
    </div>
  );
}
