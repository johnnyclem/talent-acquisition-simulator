import { useState } from "react";
import { useGameStore } from "./store";
import { LORE_ENTRIES } from "./data";

export function PauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const previousPhase = useGameStore((s) => s.previousPhase);
  const setPhase = useGameStore((s) => s.setPhase);
  const saveGame = useGameStore((s) => s.saveGame);
  const startGame = useGameStore((s) => s.startGame);
  const perks = useGameStore((s) => s.perks);
  const achievements = useGameStore((s) => s.achievements);
  const week = useGameStore((s) => s.week);

  const [tab, setTab] = useState<"menu" | "perks" | "achievements" | "lore">("menu");

  if (phase !== "paused") return null;

  const unlockedPerks = perks.filter((p) => p.unlocked);
  const unlockedAchievements = achievements.filter((a) => a.unlocked);
  const unlockedLore = LORE_ENTRIES.filter((l) => l.unlockWeek <= week);

  const resume = () => setPhase(previousPhase);

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #333", maxHeight: "80vh", overflowY: "auto" }}>
        {tab === "menu" && (
          <>
            <h2 style={{ color: "#e8d5b8", fontSize: 24, textAlign: "center", marginBottom: 32, letterSpacing: 4 }}>PAUSED</h2>
            <div style={{ display: "grid", gap: 10 }}>
              <button onClick={resume} style={{ padding: "14px", background: "#2a4a6a", border: "1px solid #4a6a8a", color: "#acd", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>Resume</button>
              <button onClick={() => { saveGame(); resume(); }} style={{ padding: "14px", background: "#1a3a1a", border: "1px solid #3a6a3a", color: "#8c8", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>Save & Resume</button>
              <button onClick={() => setTab("perks")} style={{ padding: "14px", background: "#12121e", border: "1px solid #333", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
                Perks ({unlockedPerks.length}/{perks.length})
              </button>
              <button onClick={() => setTab("achievements")} style={{ padding: "14px", background: "#12121e", border: "1px solid #333", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
                Achievements ({unlockedAchievements.length}/{achievements.length})
              </button>
              <button onClick={() => setTab("lore")} style={{ padding: "14px", background: "#12121e", border: "1px solid #333", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
                Codex ({unlockedLore.length}/{LORE_ENTRIES.length})
              </button>
              <button onClick={() => { if (window.confirm("Return to title? Unsaved progress will be lost.")) { setPhase("title"); } }} style={{ padding: "14px", background: "#2a1a1a", border: "1px solid #4a3a3a", color: "#c88", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace", marginTop: 8 }}>
                Quit to Title
              </button>
            </div>
          </>
        )}

        {tab === "perks" && (
          <>
            <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 20 }}>Perks</h3>
            <div style={{ display: "grid", gap: 8 }}>
              {perks.map((p) => (
                <div key={p.id} style={{ padding: "10px 14px", background: p.unlocked ? "#1a3a1a" : "#12121e", borderRadius: 6, border: `1px solid ${p.unlocked ? "#3a6a3a" : "#2a2a2a"}`, opacity: p.unlocked ? 1 : 0.5 }}>
                  <div style={{ color: p.unlocked ? "#ddd" : "#666", fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ color: p.unlocked ? "#888" : "#444", fontSize: 11 }}>{p.description}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setTab("menu")} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Back</button>
          </>
        )}

        {tab === "achievements" && (
          <>
            <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 20 }}>Achievements</h3>
            <div style={{ display: "grid", gap: 8 }}>
              {achievements.map((a) => (
                <div key={a.id} style={{ display: "flex", gap: 12, padding: "10px 14px", background: a.unlocked ? "#1a3a1a" : "#12121e", borderRadius: 6, opacity: a.unlocked ? 1 : 0.5 }}>
                  <div style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", background: a.unlocked ? "#2a4a2a" : "#1a1a1a", borderRadius: 4, fontSize: 14, color: a.unlocked ? "#8c8" : "#444" }}>{a.icon}</div>
                  <div>
                    <div style={{ color: a.unlocked ? "#ddd" : "#666", fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                    <div style={{ color: a.unlocked ? "#888" : "#444", fontSize: 11 }}>{a.description}</div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setTab("menu")} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Back</button>
          </>
        )}

        {tab === "lore" && (
          <>
            <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 20 }}>Quiet Valley Codex</h3>
            {unlockedLore.length === 0 ? (
              <div style={{ color: "#666", textAlign: "center", padding: 20 }}>Complete more weeks to unlock lore.</div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {unlockedLore.map((l) => (
                  <div key={l.id} style={{ padding: 14, background: "#12121e", borderRadius: 8, border: "1px solid #2a2a3e" }}>
                    <div style={{ color: "#c8a878", fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{l.title}</div>
                    <div style={{ color: "#aaa", fontSize: 11, lineHeight: 1.6 }}>{l.text}</div>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setTab("menu")} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Back</button>
          </>
        )}
      </div>
    </div>
  );
}
