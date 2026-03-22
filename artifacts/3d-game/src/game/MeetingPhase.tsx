import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore } from "./store";
import { MEETING_SPEAKERS, MEETING_SCRIPT } from "./data";

export function MeetingPhase() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const focusBar = useGameStore((s) => s.focusBar);
  const setFocusBar = useGameStore((s) => s.setFocusBar);
  const retainFact = useGameStore((s) => s.retainFact);
  const addToKnowledge = useGameStore((s) => s.addToKnowledge);
  const meetingFacts = useGameStore((s) => s.meetingFacts);
  const resetForNewDay = useGameStore((s) => s.resetForNewDay);

  const [scriptIndex, setScriptIndex] = useState(0);
  const [showQTE, setShowQTE] = useState(false);
  const [qteKey, setQTEKey] = useState("");
  const [qteSuccess, setQTESuccess] = useState<boolean | null>(null);
  const [boredomLevel, setBoredomLevel] = useState(0);
  const [coffeUsed, setCoffeUsed] = useState(false);
  const [retainedCount, setRetainedCount] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const qteTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentLine = MEETING_SCRIPT[scriptIndex];
  const speaker = currentLine ? MEETING_SPEAKERS[currentLine.speaker] : null;

  useEffect(() => {
    if (phase !== "meeting") return;

    const drain = setInterval(() => {
      setFocusBar(focusBar - 0.5);
      setBoredomLevel((b) => Math.min(100, b + 0.3));
    }, 100);

    return () => clearInterval(drain);
  }, [phase, focusBar, setFocusBar]);

  const triggerQTE = useCallback(() => {
    const keys = ["F", "J", "K", "D", "S"];
    const key = keys[Math.floor(Math.random() * keys.length)];
    setQTEKey(key);
    setShowQTE(true);
    setQTESuccess(null);

    qteTimeout.current = setTimeout(() => {
      setShowQTE(false);
      setQTESuccess(false);
    }, 2000);
  }, []);

  useEffect(() => {
    if (phase !== "meeting") return;
    const interval = setInterval(() => {
      if (!showQTE && !showSummary) {
        triggerQTE();
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [phase, showQTE, showSummary, triggerQTE]);

  useEffect(() => {
    if (phase !== "meeting" || showQTE || showSummary) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        advanceScript();
      }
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

        if (currentLine?.factId) {
          const fact = meetingFacts.find((f) => f.id === currentLine.factId);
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

  const advanceScript = () => {
    if (scriptIndex < MEETING_SCRIPT.length - 1) {
      setScriptIndex(scriptIndex + 1);
    } else {
      setShowSummary(true);
    }
  };

  const finishMeeting = () => {
    resetForNewDay();
    setPhase("interview");
    setScriptIndex(0);
    setShowSummary(false);
    setBoredomLevel(0);
    setCoffeUsed(false);
    setRetainedCount(0);
  };

  const drinkCoffee = () => {
    if (!coffeUsed) {
      setCoffeUsed(true);
      setFocusBar(Math.min(100, focusBar + 30));
      setBoredomLevel(Math.max(0, boredomLevel - 20));
    }
  };

  if (phase !== "meeting") return null;

  if (showSummary) {
    const retained = meetingFacts.filter((f) => f.retained);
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
            maxWidth: 500,
            width: "90%",
            border: "1px solid #333",
          }}
        >
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 20 }}>Meeting Summary</h2>
          <div style={{ color: "#888", fontSize: 14, marginBottom: 16 }}>
            Facts retained: {retained.length}/{meetingFacts.length}
          </div>
          <div style={{ display: "grid", gap: 8, marginBottom: 24 }}>
            {meetingFacts.map((f) => (
              <div
                key={f.id}
                style={{
                  padding: "8px 12px",
                  background: f.retained ? "#1a3a1a" : "#2a1a1a",
                  borderRadius: 4,
                  color: f.retained ? "#8c8" : "#866",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>{f.retained ? "\u2713" : "\u2717"}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
          <p style={{ color: "#888", fontSize: 12, marginBottom: 20 }}>
            Retained facts become evidence in the interview phase.
          </p>
          <button
            onClick={finishMeeting}
            style={{
              width: "100%",
              padding: "12px 24px",
              background: "#2a4a6a",
              border: "1px solid #4a6a8a",
              color: "#acd",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
              fontFamily: "'Courier New', monospace",
            }}
          >
            Proceed to Interviews &rarr;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        zIndex: 50,
        fontFamily: "'Courier New', monospace",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: `rgba(20,15,30,${boredomLevel * 0.005})`,
          pointerEvents: "none",
          transition: "background 0.5s",
        }}
      />

      <div
        style={{
          position: "fixed",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          pointerEvents: "auto",
        }}
      >
        <div style={{ color: "#888", fontSize: 12 }}>FOCUS</div>
        <div
          style={{
            width: 200,
            height: 8,
            background: "#2a2a3e",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${focusBar}%`,
              height: "100%",
              background: focusBar > 50 ? "#4a8a4a" : focusBar > 25 ? "#8a8a2a" : "#8a3a3a",
              transition: "width 0.3s, background 0.5s",
            }}
          />
        </div>
        <div style={{ color: "#888", fontSize: 12 }}>{Math.round(focusBar)}%</div>

        {!coffeUsed && (
          <button
            onClick={drinkCoffee}
            style={{
              padding: "4px 12px",
              background: "#3a2a1a",
              border: "1px solid #5a4a3a",
              color: "#c8a878",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 11,
              pointerEvents: "auto",
              fontFamily: "'Courier New', monospace",
            }}
          >
            &#9749; Coffee
          </button>
        )}
      </div>

      {showQTE && (
        <div
          style={{
            position: "fixed",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
            animation: "pulse 0.5s ease-in-out infinite",
          }}
        >
          <div style={{ color: "#ffaa44", fontSize: 14, marginBottom: 8 }}>STAY FOCUSED!</div>
          <div
            style={{
              width: 80,
              height: 80,
              border: "3px solid #ffaa44",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              color: "#ffcc66",
              fontWeight: "bold",
              background: "rgba(255,170,68,0.1)",
            }}
          >
            {qteKey}
          </div>
        </div>
      )}

      {qteSuccess !== null && (
        <div
          style={{
            position: "fixed",
            top: "35%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: 24,
            color: qteSuccess ? "#5a5" : "#a55",
            fontWeight: "bold",
            pointerEvents: "none",
          }}
        >
          {qteSuccess ? "Noted!" : "Zoned out..."}
        </div>
      )}

      <div
        style={{
          width: "min(90vw, 700px)",
          marginBottom: 40,
          pointerEvents: "auto",
        }}
      >
        {speaker && currentLine && (
          <div
            style={{
              background: "rgba(20,20,35,0.95)",
              borderRadius: 12,
              padding: 24,
              border: "1px solid #333",
              boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: speaker.color,
                }}
              />
              <div style={{ color: speaker.color, fontSize: 13, fontWeight: 600 }}>
                {speaker.name}
              </div>
              <div style={{ color: "#666", fontSize: 11 }}>{speaker.title}</div>
              {currentLine.factId && (
                <div
                  style={{
                    marginLeft: "auto",
                    padding: "2px 8px",
                    background: "#3a2a1a",
                    borderRadius: 4,
                    color: "#c8a878",
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Key Fact
                </div>
              )}
            </div>
            <div style={{ color: "#ccc", fontSize: 15, lineHeight: 1.6 }}>{currentLine.text}</div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 16,
              }}
            >
              <div style={{ color: "#555", fontSize: 11 }}>
                {scriptIndex + 1}/{MEETING_SCRIPT.length}
              </div>
              <button
                onClick={advanceScript}
                style={{
                  padding: "6px 20px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid #444",
                  color: "#aaa",
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 12,
                  fontFamily: "'Courier New', monospace",
                }}
              >
                {scriptIndex < MEETING_SCRIPT.length - 1 ? "Continue [Space]" : "End Meeting"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
