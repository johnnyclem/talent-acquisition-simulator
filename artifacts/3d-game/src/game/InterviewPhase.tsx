import { useState, useEffect, useCallback } from "react";
import { useGameStore } from "./store";
import { getInterviewDialogue } from "./data";

function EvidenceBoard() {
  const evidence = useGameStore((s) => s.evidence);
  const presentEvidence = useGameStore((s) => s.presentEvidence);
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);

  return (
    <div
      style={{
        position: "fixed",
        right: 16,
        top: 80,
        width: 220,
        background: "rgba(20,20,35,0.95)",
        borderRadius: 8,
        border: "1px solid #333",
        padding: 12,
        zIndex: 60,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ color: "#8aa", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
        Evidence Board
      </div>
      {evidence.length === 0 ? (
        <div style={{ color: "#555", fontSize: 12, textAlign: "center", padding: 16 }}>
          No evidence collected. <br />
          Pay attention in meetings!
        </div>
      ) : (
        <div style={{ display: "grid", gap: 6 }}>
          {evidence.map((e) => (
            <div
              key={e.id}
              onClick={() => {
                setSelectedEvidence(e.id === selectedEvidence ? null : e.id);
                if (!e.presented) presentEvidence(e.id);
              }}
              style={{
                padding: "8px 10px",
                background: e.presented ? "#2a3a2a" : "#1a1a2e",
                borderRadius: 4,
                cursor: "pointer",
                border: selectedEvidence === e.id ? "1px solid #6a8aaa" : "1px solid transparent",
              }}
            >
              <div style={{ color: e.presented ? "#6a6" : "#aaa", fontSize: 12 }}>{e.label}</div>
              <div style={{ color: "#666", fontSize: 10, marginTop: 2 }}>{e.source}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RelationshipBar() {
  const meter = useGameStore((s) => s.relationshipMeter);

  const color = meter > 70 ? "#4a8a4a" : meter > 40 ? "#8a8a2a" : "#8a3a3a";
  const label = meter > 70 ? "Confident" : meter > 40 ? "Neutral" : "Tense";

  return (
    <div
      style={{
        position: "fixed",
        left: 16,
        top: 80,
        width: 180,
        background: "rgba(20,20,35,0.95)",
        borderRadius: 8,
        border: "1px solid #333",
        padding: 12,
        zIndex: 60,
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div style={{ color: "#888", fontSize: 11, marginBottom: 8 }}>Candidate Rapport</div>
      <div
        style={{
          width: "100%",
          height: 6,
          background: "#2a2a3e",
          borderRadius: 3,
          overflow: "hidden",
          marginBottom: 4,
        }}
      >
        <div
          style={{
            width: `${meter}%`,
            height: "100%",
            background: color,
            transition: "width 0.5s, background 0.5s",
          }}
        />
      </div>
      <div style={{ color, fontSize: 11, textAlign: "center" }}>{label}</div>
    </div>
  );
}

export function InterviewPhase() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const candidates = useGameStore((s) => s.candidates);
  const currentCandidateId = useGameStore((s) => s.currentCandidateId);
  const setCurrentCandidate = useGameStore((s) => s.setCurrentCandidate);
  const relationshipMeter = useGameStore((s) => s.relationshipMeter);
  const setRelationshipMeter = useGameStore((s) => s.setRelationshipMeter);
  const evidence = useGameStore((s) => s.evidence);
  const setCandidateStatus = useGameStore((s) => s.setCandidateStatus);
  const updateMetrics = useGameStore((s) => s.updateMetrics);
  const legalScore = useGameStore((s) => s.legalScore);
  const hrViolations = useGameStore((s) => s.hrViolations);
  const employees = useGameStore((s) => s.employees);
  const objectionCooldown = useGameStore((s) => s.objectionCooldown);
  const useObjection = useGameStore((s) => s.useObjection);

  const [dialogueNodes, setDialogueNodes] = useState<ReturnType<typeof getInterviewDialogue>>([]);
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [showResponse, setShowResponse] = useState<string | null>(null);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [selectingCandidate, setSelectingCandidate] = useState(true);
  const [showObjectionAnimation, setShowObjectionAnimation] = useState(false);

  const qualifiedCandidates = candidates.filter(
    (c) => c.status === "qualified" || c.status === "new"
  );
  const currentCandidate = candidates.find((c) => c.id === currentCandidateId);
  const currentNode = dialogueNodes[currentNodeIndex];

  useEffect(() => {
    if (phase === "interview" && objectionCooldown > 0) {
      const timer = setInterval(() => {
        const store = useGameStore.getState();
        if (store.objectionCooldown > 0) {
          useGameStore.setState({ objectionCooldown: store.objectionCooldown - 2 });
        }
      }, 100);
      return () => clearInterval(timer);
    }
  }, [phase, objectionCooldown]);

  const startInterview = useCallback(
    (candidateId: string) => {
      setCurrentCandidate(candidateId);
      const nodes = getInterviewDialogue(candidateId);
      setDialogueNodes(nodes);
      setCurrentNodeIndex(0);
      setShowResponse(null);
      setInterviewComplete(false);
      setSelectingCandidate(false);
      setRelationshipMeter(50);
    },
    [setCurrentCandidate, setRelationshipMeter]
  );

  const handleChoice = (choice: (typeof dialogueNodes)[0]["choices"] extends (infer T)[] | undefined ? T : never) => {
    if (!choice) return;

    if (choice.effect === "objection") {
      if (objectionCooldown > 0) return;
      const hasEvidence = choice.evidenceRequired
        ? evidence.some((e) => e.id === choice.evidenceRequired)
        : true;

      if (!hasEvidence) {
        setShowResponse("You don't have the evidence to back that up!");
        setTimeout(() => setShowResponse(null), 2000);
        return;
      }

      setShowObjectionAnimation(true);
      useObjection();
      setTimeout(() => {
        setShowObjectionAnimation(false);
        setShowResponse(choice.responseText);
        setRelationshipMeter(relationshipMeter + choice.relationshipChange);
      }, 1000);
    } else {
      setShowResponse(choice.responseText);
      setRelationshipMeter(relationshipMeter + choice.relationshipChange);

      if (choice.effect === "negative" && choice.relationshipChange <= -15) {
        updateMetrics({ legalScore: legalScore - 5 });
      }
    }

    setTimeout(() => {
      setShowResponse(null);
      if (currentNode?.next) {
        const nextIndex = dialogueNodes.findIndex((n) => n.id === currentNode.next);
        if (nextIndex >= 0) {
          setCurrentNodeIndex(nextIndex);
        }
      }
      if (currentNode?.isEnd || !currentNode?.next) {
        setInterviewComplete(true);
      }
    }, 3000);
  };

  const advanceDialogue = () => {
    if (currentNode?.choices) return;
    if (currentNode?.isEnd) {
      setInterviewComplete(true);
      return;
    }
    if (currentNode?.next) {
      const nextIndex = dialogueNodes.findIndex((n) => n.id === currentNode.next);
      if (nextIndex >= 0) setCurrentNodeIndex(nextIndex);
    } else {
      setCurrentNodeIndex(currentNodeIndex + 1);
    }
  };

  const finishInterview = (outcome: "hire" | "reject" | "pass") => {
    if (!currentCandidate) return;

    if (outcome === "hire") {
      setCandidateStatus(currentCandidate.id, "hired");
      updateMetrics({ employees: employees + 1, budget: useGameStore.getState().budget - currentCandidate.salaryAsk });
    } else if (outcome === "reject") {
      setCandidateStatus(currentCandidate.id, "rejected");
    }

    if (relationshipMeter < 20 && outcome !== "hire") {
      updateMetrics({ legalScore: legalScore - 10, hrViolations: hrViolations + 1 });
    }

    setSelectingCandidate(true);
    setCurrentCandidate(null);
  };

  const goToWrapup = () => {
    setPhase("wrapup");
    setSelectingCandidate(true);
  };

  if (phase !== "interview") return null;

  if (selectingCandidate) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(0,0,0,0.7)",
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
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 8 }}>Interview Room</h2>
          <p style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>Select a candidate to interview:</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {qualifiedCandidates.map((c) => (
              <button
                key={c.id}
                onClick={() => startInterview(c.id)}
                style={{
                  padding: "12px 16px",
                  background: "#12121e",
                  border: "1px solid #333",
                  borderRadius: 8,
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "'Courier New', monospace",
                }}
              >
                <div style={{ color: "#ddd", fontSize: 14 }}>{c.name}</div>
                <div style={{ color: "#888", fontSize: 11, marginTop: 2 }}>
                  {c.role} &bull; ${c.salaryAsk.toLocaleString()} &bull; {c.experience}yr exp
                </div>
              </button>
            ))}
            {qualifiedCandidates.length === 0 && (
              <div style={{ color: "#666", textAlign: "center", padding: 20 }}>
                No candidates available. Go back and qualify some first!
              </div>
            )}
          </div>
          <button
            onClick={goToWrapup}
            style={{
              width: "100%",
              padding: "10px",
              background: "#2a2a3e",
              border: "1px solid #444",
              color: "#aaa",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 13,
              fontFamily: "'Courier New', monospace",
            }}
          >
            Skip to Day Wrap-up &rarr;
          </button>
        </div>
      </div>
    );
  }

  if (interviewComplete) {
    const outcome =
      relationshipMeter > 70 ? "Perfect Hire" : relationshipMeter > 50 ? "Good Hire" : relationshipMeter > 30 ? "Bad Hire" : "Lawsuit Risk";

    const outcomeColor =
      relationshipMeter > 70 ? "#4a8a4a" : relationshipMeter > 50 ? "#8a8a2a" : relationshipMeter > 30 ? "#aa6a2a" : "#8a3a3a";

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
            maxWidth: 450,
            width: "90%",
            border: "1px solid #333",
            textAlign: "center",
          }}
        >
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 8 }}>Interview Complete</h2>
          <div style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
            Candidate: {currentCandidate?.name}
          </div>
          <div
            style={{
              fontSize: 24,
              color: outcomeColor,
              fontWeight: "bold",
              marginBottom: 8,
            }}
          >
            {outcome}
          </div>
          <div style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>
            Rapport: {Math.round(relationshipMeter)}%
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button
              onClick={() => finishInterview("hire")}
              style={{
                padding: "10px 24px",
                background: "#1a4a1a",
                border: "1px solid #3a6a3a",
                color: "#8c8",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'Courier New', monospace",
              }}
            >
              Extend Offer
            </button>
            <button
              onClick={() => finishInterview("reject")}
              style={{
                padding: "10px 24px",
                background: "#4a1a1a",
                border: "1px solid #6a3a3a",
                color: "#c88",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'Courier New', monospace",
              }}
            >
              Reject
            </button>
            <button
              onClick={() => finishInterview("pass")}
              style={{
                padding: "10px 24px",
                background: "#2a2a3e",
                border: "1px solid #444",
                color: "#aaa",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'Courier New', monospace",
              }}
            >
              Keep in Pipeline
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <RelationshipBar />
      <EvidenceBoard />

      {showObjectionAnimation && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: 72,
              color: "#ff6644",
              fontWeight: "bold",
              fontFamily: "'Courier New', monospace",
              textShadow: "0 0 20px rgba(255,100,50,0.5)",
              transform: "rotate(-5deg)",
              letterSpacing: 4,
            }}
          >
            OBJECTION!
          </div>
        </div>
      )}

      <div
        style={{
          position: "fixed",
          bottom: 40,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(90vw, 650px)",
          zIndex: 50,
          fontFamily: "'Courier New', monospace",
        }}
      >
        {currentNode && (
          <div
            style={{
              background: "rgba(20,20,35,0.95)",
              borderRadius: 12,
              padding: 24,
              border: "1px solid #333",
              boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background:
                    currentNode.speaker === "player" ? "#4a90d9" : currentNode.speaker === "candidate" ? "#e6a33e" : "#888",
                }}
              />
              <div
                style={{
                  color:
                    currentNode.speaker === "player" ? "#4a90d9" : currentNode.speaker === "candidate" ? "#e6a33e" : "#888",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {currentNode.speaker === "player"
                  ? "You"
                  : currentNode.speaker === "candidate"
                    ? currentCandidate?.name || "Candidate"
                    : "Narrator"}
              </div>
            </div>

            {showResponse ? (
              <div style={{ color: "#e6a33e", fontSize: 15, lineHeight: 1.6, fontStyle: "italic" }}>
                "{showResponse}"
              </div>
            ) : (
              <>
                <div style={{ color: "#ccc", fontSize: 15, lineHeight: 1.6, marginBottom: currentNode.choices ? 16 : 0 }}>
                  {currentNode.speaker === "candidate" || currentNode.speaker === "narrator"
                    ? currentNode.text
                    : currentNode.text}
                </div>

                {currentNode.choices ? (
                  <div style={{ display: "grid", gap: 8 }}>
                    {currentNode.choices.map((choice, i) => {
                      const isObjection = choice.effect === "objection";
                      const hasEvidence = choice.evidenceRequired
                        ? evidence.some((e) => e.id === choice.evidenceRequired)
                        : true;
                      const onCooldown = isObjection && objectionCooldown > 0;
                      const disabled = (isObjection && !hasEvidence) || onCooldown;

                      return (
                        <button
                          key={i}
                          onClick={() => !disabled && handleChoice(choice)}
                          style={{
                            padding: "10px 16px",
                            background: isObjection
                              ? disabled
                                ? "#2a2020"
                                : "#3a1a1a"
                              : "#12121e",
                            border: isObjection ? "1px solid #6a3a3a" : "1px solid #333",
                            borderRadius: 6,
                            cursor: disabled ? "not-allowed" : "pointer",
                            textAlign: "left",
                            opacity: disabled ? 0.5 : 1,
                            fontFamily: "'Courier New', monospace",
                          }}
                        >
                          <span style={{ color: isObjection ? "#ff6644" : "#aaa", fontSize: 13 }}>
                            {isObjection && "⚡ "}
                            {choice.text}
                          </span>
                          {isObjection && !hasEvidence && (
                            <span style={{ color: "#664", fontSize: 10, marginLeft: 8 }}>[Missing evidence]</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <button
                    onClick={advanceDialogue}
                    style={{
                      marginTop: 12,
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
                    Continue &rarr;
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
