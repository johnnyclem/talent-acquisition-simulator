import { useState, useEffect } from "react";
import { useGameStore, type LegalEvent } from "./store";
import { LEGAL_EVENTS, calculateWeeklyScore, generateCandidates } from "./data";

function LegalEventModal({ event, onResolve }: { event: LegalEvent; onResolve: (choiceIndex: number) => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#2a1a1a", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #6a3a3a" }}>
        <div style={{ color: "#a55", fontSize: 11, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Legal Event</div>
        <h3 style={{ color: "#c88", fontSize: 18, marginBottom: 8 }}>{event.title}</h3>
        <p style={{ color: "#aaa", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>{event.description}</p>
        <div style={{ display: "grid", gap: 8 }}>
          {event.choices.map((choice, i) => (
            <button key={i} onClick={() => onResolve(i)} style={{ padding: "12px 16px", background: "#1a1a1a", border: "1px solid #4a3a3a", borderRadius: 6, cursor: "pointer", textAlign: "left", fontFamily: "'Courier New', monospace" }}>
              <div style={{ color: "#ddd", fontSize: 13 }}>{choice.text}</div>
              <div style={{ color: "#888", fontSize: 10, marginTop: 4 }}>
                {choice.legalChange !== 0 && <span style={{ color: choice.legalChange < 0 ? "#a55" : "#5a5" }}>Legal: {choice.legalChange > 0 ? "+" : ""}{choice.legalChange} </span>}
                {choice.moraleChange !== 0 && <span style={{ color: choice.moraleChange < 0 ? "#a55" : "#5a5" }}>Morale: {choice.moraleChange > 0 ? "+" : ""}{choice.moraleChange} </span>}
                {choice.budgetChange !== 0 && <span style={{ color: "#aa5" }}>Cost: ${Math.abs(choice.budgetChange).toLocaleString()}</span>}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PerkShop({ onClose }: { onClose: () => void }) {
  const perks = useGameStore((s) => s.perks);
  const budget = useGameStore((s) => s.budget);
  const unlockPerk = useGameStore((s) => s.unlockPerk);

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 550, width: "90%", border: "1px solid #333", maxHeight: "80vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ color: "#c8a878", fontSize: 18 }}>Perk Shop</h3>
          <div style={{ color: "#5af", fontSize: 14 }}>Budget: ${(budget / 1000).toFixed(0)}K</div>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {perks.map((perk) => (
            <div key={perk.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: perk.unlocked ? "#1a3a1a" : "#12121e", borderRadius: 8, border: `1px solid ${perk.unlocked ? "#3a6a3a" : "#333"}` }}>
              <div>
                <div style={{ color: perk.unlocked ? "#8c8" : "#ddd", fontSize: 14, fontWeight: 600 }}>{perk.name}</div>
                <div style={{ color: "#888", fontSize: 12, marginTop: 2 }}>{perk.description}</div>
              </div>
              {perk.unlocked ? (
                <span style={{ color: "#5a5", fontSize: 12 }}>Owned</span>
              ) : (
                <button onClick={() => unlockPerk(perk.id)} disabled={budget < perk.cost}
                  style={{ padding: "6px 16px", background: budget >= perk.cost ? "#2a4a6a" : "#2a2a2a", border: `1px solid ${budget >= perk.cost ? "#4a6a8a" : "#444"}`, color: budget >= perk.cost ? "#acd" : "#666", borderRadius: 4, cursor: budget >= perk.cost ? "pointer" : "not-allowed", fontSize: 12, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap" }}>
                  ${(perk.cost / 1000).toFixed(0)}K
                </button>
              )}
            </div>
          ))}
        </div>
        <button onClick={onClose} style={{ width: "100%", marginTop: 16, padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>
          Close Shop
        </button>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: "#12121e", borderRadius: 8, padding: 16, textAlign: "center" }}>
      <div style={{ color, fontSize: 22, fontWeight: "bold" }}>{value}</div>
      <div style={{ color: "#666", fontSize: 11, marginTop: 4 }}>{label}</div>
    </div>
  );
}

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
  const saveGame = useGameStore((s) => s.saveGame);
  const updateMetrics = useGameStore((s) => s.updateMetrics);
  const addWeeklyScore = useGameStore((s) => s.addWeeklyScore);
  const unlockAchievement = useGameStore((s) => s.unlockAchievement);
  const addCandidates = useGameStore((s) => s.addCandidates);

  const [showLegalEvent, setShowLegalEvent] = useState<LegalEvent | null>(null);
  const [showPerkShop, setShowPerkShop] = useState(false);
  const [eventChecked, setEventChecked] = useState(false);

  useEffect(() => {
    if (phase !== "wrapup" || eventChecked) return;
    setEventChecked(true);

    if (day === 5) {
      const weekEvent = LEGAL_EVENTS.find((e) => e.week === week);
      if (weekEvent && Math.random() < 0.7) {
        setShowLegalEvent(weekEvent);
      }

      const score = calculateWeeklyScore({ employees, legalScore, morale, hrViolations, candidates });
      addWeeklyScore(score);

      if (hrViolations === 0 && week >= 4) unlockAchievement("a5");
    }
  }, [phase, day, week, eventChecked, employees, legalScore, morale, hrViolations, candidates, addWeeklyScore, unlockAchievement]);

  useEffect(() => {
    if (phase === "wrapup") setEventChecked(false);
  }, [week, day]);

  if (phase !== "wrapup") return null;

  const hired = candidates.filter((c) => c.status === "hired").length;
  const rejected = candidates.filter((c) => c.status === "rejected").length;
  const inPipeline = candidates.filter((c) => c.status === "qualified" || c.status === "new").length;
  const isGameOver = hrViolations >= 3 || legalScore <= 0;
  const isWin = employees >= targetEmployees;
  const isEndOfWeek = day >= 5;

  const handleLegalResolve = (choiceIndex: number) => {
    if (!showLegalEvent) return;
    const choice = showLegalEvent.choices[choiceIndex];
    updateMetrics({
      legalScore: Math.max(0, legalScore + choice.legalChange),
      morale: Math.max(0, morale + choice.moraleChange),
      budget: budget + choice.budgetChange,
    });
    setShowLegalEvent(null);
  };

  const nextDay = () => {
    saveGame();

    if (isGameOver) {
      if (hrViolations >= 3 || legalScore <= 0) unlockAchievement("a7");
      setPhase("gameover");
      return;
    }
    if (isWin) {
      unlockAchievement("a8");
      setPhase("gameover");
      return;
    }

    if (isEndOfWeek) {
      const newCandidates = generateCandidates(Math.floor(Math.random() * 3) + 2, week + 1);
      addCandidates(newCandidates);
    }

    advanceDay();
    setPhase("desk");
  };

  if (showLegalEvent) return <LegalEventModal event={showLegalEvent} onResolve={handleLegalResolve} />;
  if (showPerkShop) return <PerkShop onClose={() => setShowPerkShop(false)} />;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 550, width: "90%", border: "1px solid #333" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <h2 style={{ color: "#e8d5b8", fontSize: 20 }}>End of Day</h2>
          {isEndOfWeek && <span style={{ color: "#c8a878", fontSize: 11, background: "#2a2a1a", padding: "4px 10px", borderRadius: 4 }}>End of Week {week}</span>}
        </div>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>Week {week}, Day {day}</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
          <MetricCard label="Employees" value={`${employees}/${targetEmployees}`} color={employees > targetEmployees * 0.5 ? "#4a8a4a" : "#8a8a2a"} />
          <MetricCard label="Legal Score" value={`${legalScore}%`} color={legalScore > 80 ? "#4a8a4a" : legalScore > 50 ? "#8a8a2a" : "#8a3a3a"} />
          <MetricCard label="Morale" value={`${morale}%`} color={morale > 60 ? "#4a8a4a" : "#8a8a2a"} />
          <MetricCard label="Budget" value={`$${(budget / 1000).toFixed(0)}K`} color={budget > 200000 ? "#4a8a4a" : "#8a3a3a"} />
        </div>

        <div style={{ background: "#12121e", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ color: "#888", fontSize: 12, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Pipeline Summary</div>
          <div style={{ display: "flex", justifyContent: "space-around" }}>
            <div style={{ textAlign: "center" }}><div style={{ color: "#5af", fontSize: 24, fontWeight: "bold" }}>{hired}</div><div style={{ color: "#666", fontSize: 11 }}>Hired</div></div>
            <div style={{ textAlign: "center" }}><div style={{ color: "#a55", fontSize: 24, fontWeight: "bold" }}>{rejected}</div><div style={{ color: "#666", fontSize: 11 }}>Rejected</div></div>
            <div style={{ textAlign: "center" }}><div style={{ color: "#aa5", fontSize: 24, fontWeight: "bold" }}>{inPipeline}</div><div style={{ color: "#666", fontSize: 11 }}>In Pipeline</div></div>
          </div>
        </div>

        {hrViolations > 0 && (
          <div style={{ background: "#2a1a1a", borderRadius: 8, padding: 12, marginBottom: 20, border: "1px solid #4a2a2a" }}>
            <div style={{ color: "#a55", fontSize: 13 }}>&#9888; HR Violations: {hrViolations}/3{hrViolations >= 2 && " - One more and it's game over!"}</div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button onClick={() => setShowPerkShop(true)} style={{ flex: 1, padding: "10px", background: "#2a2a1a", border: "1px solid #4a4a3a", color: "#c8a878", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
            Perk Shop
          </button>
          <button onClick={() => saveGame()} style={{ flex: 1, padding: "10px", background: "#1a2a3a", border: "1px solid #3a4a5a", color: "#8ab", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
            Save Game
          </button>
        </div>

        <button onClick={nextDay} style={{
          width: "100%", padding: "12px 24px",
          background: isGameOver ? "#4a1a1a" : isWin ? "#1a4a1a" : "#2a4a6a",
          border: isGameOver ? "1px solid #6a3a3a" : isWin ? "1px solid #3a6a3a" : "1px solid #4a6a8a",
          color: isGameOver ? "#c88" : isWin ? "#8c8" : "#acd",
          borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace",
        }}>
          {isGameOver ? "Face the Consequences..." : isWin ? "Celebrate! You did it!" : isEndOfWeek ? `Start Week ${week + 1} \u2192` : `Start Day ${day + 1} \u2192`}
        </button>
      </div>
    </div>
  );
}
