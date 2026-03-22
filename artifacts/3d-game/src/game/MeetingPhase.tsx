import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore } from "./store";
import { MEETING_SPEAKERS, getMeetingForWeek } from "./data";
import { generateMeetingLine, speakLine, stopAudio, validateAIMeetingLine, type AIMeetingLine } from "./aiDialogue";

function MemoryMatchPanel({ facts, onMatch, onClose }: {
  facts: { id: string; text: string; speakerIndex: number }[];
  onMatch: (factId: string) => void;
  onClose: () => void;
}) {
  const [selectedFact, setSelectedFact] = useState<string | null>(null);
  const [selectedSpeaker, setSelectedSpeaker] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (selectedFact !== null && selectedSpeaker !== null) {
      const fact = facts.find((f) => f.id === selectedFact);
      if (fact && fact.speakerIndex === selectedSpeaker) {
        setMatched((prev) => new Set([...prev, selectedFact]));
        onMatch(selectedFact);
      }
      setTimeout(() => { setSelectedFact(null); setSelectedSpeaker(null); }, 500);
    }
  }, [selectedFact, selectedSpeaker, facts, onMatch]);

  const unmatched = facts.filter((f) => !matched.has(f.id));

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 24, maxWidth: 500, width: "90%", border: "1px solid #333" }}>
        <h3 style={{ color: "#c8a878", fontSize: 16, marginBottom: 4 }}>Memory Match</h3>
        <p style={{ color: "#888", fontSize: 12, marginBottom: 16 }}>Match each fact to the speaker who said it to retain it as evidence.</p>

        <div style={{ display: "flex", gap: 16, marginBottom: 16, justifyContent: "center" }}>
          {MEETING_SPEAKERS.map((s, i) => (
            <button key={i} onClick={() => setSelectedSpeaker(i)} style={{
              padding: "8px 16px", background: selectedSpeaker === i ? s.color + "33" : "#12121e",
              border: `1px solid ${selectedSpeaker === i ? s.color : "#333"}`, borderRadius: 6, cursor: "pointer",
              color: s.color, fontSize: 12, fontFamily: "'Courier New', monospace",
            }}>
              {s.name}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          {unmatched.length > 0 ? unmatched.map((f) => (
            <button key={f.id} onClick={() => setSelectedFact(f.id)} style={{
              padding: "10px 14px", background: selectedFact === f.id ? "#2a3a2a" : "#12121e",
              border: `1px solid ${selectedFact === f.id ? "#5a5" : "#333"}`, borderRadius: 6, cursor: "pointer",
              textAlign: "left", color: "#ccc", fontSize: 12, fontFamily: "'Courier New', monospace",
            }}>
              {f.text}
            </button>
          )) : (
            <div style={{ color: "#5a5", textAlign: "center", padding: 16 }}>All facts matched!</div>
          )}
        </div>

        {matched.size > 0 && <div style={{ color: "#5a5", fontSize: 11, marginBottom: 12 }}>{matched.size} fact{matched.size > 1 ? "s" : ""} retained</div>}

        <button onClick={onClose} style={{
          width: "100%", padding: "10px", background: "#2a4a6a", border: "1px solid #4a6a8a",
          color: "#acd", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace",
        }}>
          {unmatched.length === 0 ? "Continue" : "Done (skip remaining)"}
        </button>
      </div>
    </div>
  );
}

export function MeetingPhase() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const focusBar = useGameStore((s) => s.focusBar);
  const setFocusBar = useGameStore((s) => s.setFocusBar);
  const retainFact = useGameStore((s) => s.retainFact);
  const addToKnowledge = useGameStore((s) => s.addToKnowledge);
  const meetingFacts = useGameStore((s) => s.meetingFacts);
  const resetForNewDay = useGameStore((s) => s.resetForNewDay);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const employees = useGameStore((s) => s.employees);
  const budget = useGameStore((s) => s.budget);
  const morale = useGameStore((s) => s.morale);
  const legalScore = useGameStore((s) => s.legalScore);
  const getPerkEffect = useGameStore((s) => s.getPerkEffect);
  const showTutorial = useGameStore((s) => s.showTutorial);
  const tutorialType = useGameStore((s) => s.tutorialType);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const setTutorialType = useGameStore((s) => s.setTutorialType);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const audioVolume = useGameStore((s) => s.audioVolume);

  const staticMeeting = getMeetingForWeek(week);
  const staticScript = staticMeeting.script;

  const [aiMode, setAiMode] = useState(true);
  const [aiLines, setAiLines] = useState<{ speakerIndex: number; text: string; factId: string | null }[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFacts, setAiFacts] = useState<{ id: string; text: string; category: string; retained: boolean; speakerIndex: number }[]>([]);
  const aiFactCounter = useRef(0);

  const [scriptIndex, setScriptIndex] = useState(0);
  const [showQTE, setShowQTE] = useState(false);
  const [qteKey, setQTEKey] = useState("");
  const [qteSuccess, setQTESuccess] = useState<boolean | null>(null);
  const [boredomLevel, setBoredomLevel] = useState(0);
  const [coffeeUsed, setCoffeeUsed] = useState(false);
  const [retainedCount, setRetainedCount] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [noddedOff, setNoddedOff] = useState(false);
  const [showDaydream, setShowDaydream] = useState(false);
  const [showMemoryMatch, setShowMemoryMatch] = useState(false);
  const [showTutorialOverlay, setShowTutorialOverlay] = useState(showTutorial && tutorialType === "meeting");
  const qteTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalTurns = 8;
  const normalizedLine = (() => {
    if (aiMode) {
      const line = aiLines[scriptIndex];
      return line ? { speakerIndex: line.speakerIndex, text: line.text, factId: line.factId } : null;
    }
    const line = staticScript[scriptIndex];
    return line ? { speakerIndex: line.speaker, text: line.text, factId: line.factId } : null;
  })();
  const speaker = normalizedLine ? MEETING_SPEAKERS[normalizedLine.speakerIndex] : null;
  const hasMeditation = getPerkEffect("meditation");
  const drainRate = hasMeditation ? 0.375 : 0.5;

  useEffect(() => {
    if (phase === "meeting") {
      if (aiMode) {
        aiFactCounter.current = 0;
        setAiLines([]);
        setAiFacts([]);
        setScriptIndex(0);
        fetchNextAILine(0, []);
      } else {
        const meetingData = getMeetingForWeek(week);
        useGameStore.setState({
          meetingFacts: meetingData.facts.map((f) => ({ ...f })),
        });
      }
    }
  }, [phase, week]);

  const fetchNextAILine = useCallback(async (turnIdx: number, prevLines: { speakerName: string; text: string }[]) => {
    if (useGameStore.getState().phase !== "meeting") return;
    setAiLoading(true);
    try {
      const store = useGameStore.getState();
      const gameState = { week: store.week, day: store.day, employees: store.employees, budget: store.budget, morale: store.morale, legalScore: store.legalScore };
      const speakers = MEETING_SPEAKERS.map((s) => ({ name: s.name, title: s.title }));
      const rawResult = await generateMeetingLine(speakers, gameState, turnIdx, totalTurns, prevLines);

      if (useGameStore.getState().phase !== "meeting") return;

      if (!validateAIMeetingLine(rawResult)) {
        throw new Error("Invalid AI meeting line structure");
      }

      const result = rawResult;

      const newLine = {
        speakerIndex: Math.max(0, Math.min(result.speakerIndex, MEETING_SPEAKERS.length - 1)),
        text: result.text,
        factId: result.factId,
      };

      if (result.fact && result.factId) {
        aiFactCounter.current++;
        const newFact = {
          id: result.factId,
          text: result.fact.text,
          category: result.fact.category,
          retained: false,
          speakerIndex: newLine.speakerIndex,
        };
        setAiFacts((prev) => [...prev, newFact]);

        const validCategories = ["requirement", "budget", "timeline", "culture"] as const;
        const category = validCategories.includes(result.fact.category as typeof validCategories[number])
          ? (result.fact.category as typeof validCategories[number])
          : "requirement";
        const currentFacts = useGameStore.getState().meetingFacts;
        useGameStore.setState({
          meetingFacts: [...currentFacts, {
            id: result.factId,
            text: result.fact.text,
            category,
            retained: false,
            speakerIndex: newLine.speakerIndex,
          }],
        });
      }

      setAiLines((prev) => [...prev, newLine]);

      const volume = useGameStore.getState().audioMuted ? 0 : useGameStore.getState().audioVolume;
      const spkr = MEETING_SPEAKERS[newLine.speakerIndex];
      if (volume > 0 && spkr) {
        speakLine(newLine.text, spkr.name, volume);
      }
    } catch {
      setAiMode(false);
      const meetingData = getMeetingForWeek(week);
      useGameStore.setState({
        meetingFacts: meetingData.facts.map((f) => ({ ...f })),
      });
    } finally {
      setAiLoading(false);
    }
  }, [week, day, employees, budget, morale, legalScore]);

  useEffect(() => {
    if (phase !== "meeting" || showSummary || showMemoryMatch || showTutorialOverlay) return;
    const drain = setInterval(() => {
      setFocusBar(focusBar - drainRate);
      setBoredomLevel((b) => Math.min(100, b + 0.3));
    }, 100);
    return () => clearInterval(drain);
  }, [phase, focusBar, setFocusBar, showSummary, showMemoryMatch, drainRate, showTutorialOverlay]);

  useEffect(() => {
    if (phase === "meeting" && focusBar <= 5 && !noddedOff && !showSummary) {
      setNoddedOff(true);
      setTimeout(() => setNoddedOff(false), 3000);
    }
  }, [phase, focusBar, noddedOff, showSummary]);

  const triggerQTE = useCallback(() => {
    const keys = ["F", "J", "K", "D", "S"];
    const key = keys[Math.floor(Math.random() * keys.length)];
    setQTEKey(key);
    setShowQTE(true);
    setQTESuccess(null);
    qteTimeout.current = setTimeout(() => { setShowQTE(false); setQTESuccess(false); }, 2000);
  }, []);

  useEffect(() => {
    if (phase !== "meeting") return;
    const interval = setInterval(() => {
      if (!showQTE && !showSummary && !showDaydream && !showMemoryMatch && !showTutorialOverlay && !noddedOff && !aiLoading) {
        if (Math.random() < 0.15) {
          setShowDaydream(true);
          setTimeout(() => setShowDaydream(false), 3000);
        } else {
          triggerQTE();
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [phase, showQTE, showSummary, showDaydream, showMemoryMatch, triggerQTE, showTutorialOverlay, noddedOff, aiLoading]);

  useEffect(() => {
    if (phase !== "meeting" || showQTE || showSummary || showMemoryMatch || showTutorialOverlay) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") advanceScript();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  useEffect(() => {
    if (phase !== "meeting" || !showQTE) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toUpperCase() === qteKey) {
        if (qteTimeout.current) clearTimeout(qteTimeout.current);
        setShowQTE(false);
        setQTESuccess(true);
        setFocusBar(Math.min(100, focusBar + 15));

        const factId = normalizedLine?.factId;
        if (factId) {
          const allFacts = useGameStore.getState().meetingFacts;
          const fact = allFacts.find((f) => f.id === factId);
          if (fact && !fact.retained) {
            retainFact(fact.id);
            addToKnowledge(fact.text);
            setRetainedCount((c) => c + 1);
          }
        }
        setTimeout(() => setQTESuccess(null), 800);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  useEffect(() => {
    if (phase !== "meeting" || !showDaydream) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        setShowDaydream(false);
        setFocusBar(Math.min(100, focusBar + 25));
        setQTESuccess(true);
        const allFacts = useGameStore.getState().meetingFacts;
        const unretained = allFacts.find((f) => !f.retained);
        if (unretained) {
          retainFact(unretained.id);
          addToKnowledge(unretained.text);
          setRetainedCount((c) => c + 1);
        }
        setTimeout(() => setQTESuccess(null), 800);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const advanceScript = () => {
    const maxIdx = aiMode ? totalTurns - 1 : staticScript.length - 1;
    if (scriptIndex < maxIdx) {
      const nextIdx = scriptIndex + 1;
      setScriptIndex(nextIdx);

      if (aiMode && nextIdx >= aiLines.length) {
        const prevLines = aiLines.map((l) => ({
          speakerName: MEETING_SPEAKERS[l.speakerIndex]?.name || "Unknown",
          text: l.text,
        }));
        fetchNextAILine(nextIdx, prevLines);
      }
    } else {
      const allFacts = useGameStore.getState().meetingFacts;
      const unmatchedFacts = allFacts.filter((f) => !f.retained);
      if (unmatchedFacts.length > 0) {
        setShowMemoryMatch(true);
      } else {
        setShowSummary(true);
      }
    }
  };

  const finishMeeting = () => {
    stopAudio();
    resetForNewDay();
    setPhase("interview");
    setTutorialType("interview");
    setScriptIndex(0);
    setShowSummary(false);
    setBoredomLevel(0);
    setCoffeeUsed(false);
    setRetainedCount(0);
    setNoddedOff(false);
    setShowMemoryMatch(false);
    setAiLines([]);
    setAiFacts([]);
  };

  const drinkCoffee = () => {
    if (!coffeeUsed) {
      setCoffeeUsed(true);
      const coffeeBoost = getPerkEffect("betterCoffee") ? 50 : 30;
      setFocusBar(Math.min(100, focusBar + coffeeBoost));
      setBoredomLevel(Math.max(0, boredomLevel - 20));
    }
  };

  if (phase !== "meeting") return null;

  if (showTutorialOverlay) {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#2a2a1a", border: "1px solid #5a5a3a", borderRadius: 12, padding: 32, maxWidth: 450, textAlign: "center" }}>
          <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 12 }}>Stakeholder Meeting</h3>
          <p style={{ color: "#aaa", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            Stay focused! Your focus bar drains over time.
            <br /><br />
            Press the highlighted key when it appears to stay awake and retain key facts.
            <br /><br />
            AI-powered stakeholders will discuss hiring priorities based on this week's situation.
            <br /><br />
            Retained facts become evidence you can use in interviews.
          </p>
          <button onClick={() => setShowTutorialOverlay(false)} style={{ padding: "10px 32px", background: "#3a3a2a", border: "1px solid #5a5a3a", color: "#c8a878", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
            Start Meeting
          </button>
        </div>
      </div>
    );
  }

  if (showMemoryMatch) {
    const allFacts = useGameStore.getState().meetingFacts;
    const unmatchedFacts = allFacts.filter((f) => !f.retained);
    return (
      <MemoryMatchPanel
        facts={unmatchedFacts.map((f) => ({ id: f.id, text: f.text, speakerIndex: f.speakerIndex }))}
        onMatch={(factId) => {
          retainFact(factId);
          const fact = allFacts.find((f) => f.id === factId);
          if (fact) addToKnowledge(fact.text);
          setRetainedCount((c) => c + 1);
        }}
        onClose={() => { setShowMemoryMatch(false); setShowSummary(true); }}
      />
    );
  }

  if (showSummary) {
    const allFacts = useGameStore.getState().meetingFacts;
    const retained = allFacts.filter((f) => f.retained);
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #333" }}>
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 20 }}>Meeting Summary</h2>
          <div style={{ color: "#888", fontSize: 14, marginBottom: 16 }}>Facts retained: {retained.length}/{allFacts.length}</div>
          <div style={{ display: "grid", gap: 8, marginBottom: 24, maxHeight: "40vh", overflowY: "auto" }}>
            {allFacts.map((f) => (
              <div key={f.id} style={{ padding: "8px 12px", background: f.retained ? "#1a3a1a" : "#2a1a1a", borderRadius: 4, color: f.retained ? "#8c8" : "#866", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                <span>{f.retained ? "\u2713" : "\u2717"}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
          <p style={{ color: "#888", fontSize: 12, marginBottom: 20 }}>Retained facts become evidence in the interview phase.</p>
          <button onClick={finishMeeting} style={{ width: "100%", padding: "12px 24px", background: "#2a4a6a", border: "1px solid #4a6a8a", color: "#acd", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
            Proceed to Interviews &rarr;
          </button>
        </div>
      </div>
    );
  }

  const isWaiting = aiMode && aiLoading && scriptIndex >= aiLines.length;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", zIndex: 50, fontFamily: "'Courier New', monospace", pointerEvents: "none" }}>
      <div style={{ position: "fixed", inset: 0, background: `rgba(20,15,30,${boredomLevel * 0.005})`, pointerEvents: "none", transition: "background 0.5s" }} />

      {noddedOff && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, pointerEvents: "none" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 36, color: "#8a6a4a", marginBottom: 8 }}>z z z</div>
            <div style={{ color: "#a88", fontSize: 16 }}>You nodded off...</div>
            <div style={{ color: "#666", fontSize: 12, marginTop: 8 }}>A key fact slipped away.</div>
          </div>
        </div>
      )}

      <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 16, pointerEvents: "auto" }}>
        <div style={{ color: "#888", fontSize: 12 }}>FOCUS</div>
        <div style={{ width: 200, height: 8, background: "#2a2a3e", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ width: `${focusBar}%`, height: "100%", background: focusBar > 50 ? "#4a8a4a" : focusBar > 25 ? "#8a8a2a" : "#8a3a3a", transition: "width 0.3s, background 0.5s" }} />
        </div>
        <div style={{ color: "#888", fontSize: 12 }}>{Math.round(focusBar)}%</div>
        {!coffeeUsed && (
          <button onClick={drinkCoffee} style={{ padding: "4px 12px", background: "#3a2a1a", border: "1px solid #5a4a3a", color: "#c8a878", borderRadius: 4, cursor: "pointer", fontSize: 11, pointerEvents: "auto", fontFamily: "'Courier New', monospace" }}>
            &#9749; Coffee
          </button>
        )}
        <div style={{ color: "#666", fontSize: 10, marginLeft: 8 }}>
          Facts: {retainedCount}/{useGameStore.getState().meetingFacts.length}
        </div>
        {aiMode && (
          <div style={{ padding: "2px 8px", background: "#1a2a3a", borderRadius: 4, color: "#6a8aaa", fontSize: 9, textTransform: "uppercase", letterSpacing: 1 }}>
            AI
          </div>
        )}
      </div>

      {showQTE && (
        <div style={{ position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
          <div style={{ color: "#ffaa44", fontSize: 14, marginBottom: 8 }}>STAY FOCUSED!</div>
          <div style={{ width: 80, height: 80, border: "3px solid #ffaa44", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#ffcc66", fontWeight: "bold", background: "rgba(255,170,68,0.1)" }}>
            {qteKey}
          </div>
        </div>
      )}

      {showDaydream && (
        <div style={{ position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
          <div style={{ color: "#88aaff", fontSize: 14, marginBottom: 8 }}>DAYDREAM BONUS!</div>
          <div style={{ color: "#6688cc", fontSize: 12, marginBottom: 8 }}>Press SPACE to snap back and gain a bonus fact!</div>
          <div style={{ width: 80, height: 80, border: "3px solid #6688cc", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: "#88aaff", background: "rgba(100,130,200,0.1)" }}>
            &#9734;
          </div>
        </div>
      )}

      {qteSuccess !== null && !showDaydream && (
        <div style={{ position: "fixed", top: "35%", left: "50%", transform: "translate(-50%, -50%)", fontSize: 24, color: qteSuccess ? "#5a5" : "#a55", fontWeight: "bold", pointerEvents: "none" }}>
          {qteSuccess ? "Noted!" : "Zoned out..."}
        </div>
      )}

      <div style={{ width: "min(90vw, 700px)", marginBottom: 40, pointerEvents: "auto" }}>
        {isWaiting ? (
          <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 24, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px" }}>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: "50%", background: "#c8a878",
                    animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
              <span style={{ color: "#888", fontSize: 12, fontStyle: "italic" }}>Stakeholders discussing...</span>
              <style>{`@keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }`}</style>
            </div>
          </div>
        ) : speaker && normalizedLine ? (
          <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 24, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: speaker.color }} />
              <div style={{ color: speaker.color, fontSize: 13, fontWeight: 600 }}>{speaker.name}</div>
              <div style={{ color: "#666", fontSize: 11 }}>{speaker.title}</div>
              {normalizedLine.factId && (
                <div style={{ marginLeft: "auto", padding: "2px 8px", background: "#3a2a1a", borderRadius: 4, color: "#c8a878", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>
                  Key Fact
                </div>
              )}
            </div>
            <div style={{ color: "#ccc", fontSize: 15, lineHeight: 1.6 }}>{normalizedLine.text}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              <div style={{ color: "#555", fontSize: 11 }}>{scriptIndex + 1}/{aiMode ? totalTurns : staticScript.length}</div>
              <button onClick={advanceScript} style={{ padding: "6px 20px", background: "rgba(255,255,255,0.05)", border: "1px solid #444", color: "#aaa", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
                {scriptIndex < (aiMode ? totalTurns - 1 : staticScript.length - 1) ? "Continue [Space]" : "End Meeting"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
