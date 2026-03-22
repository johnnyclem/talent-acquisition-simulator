import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore, type DialogueChoice } from "./store";
import { getInterviewDialogue } from "./data";
import {
  generateInterviewDialogue,
  speakLine,
  stopAudio,
  validateAIDialogueResponse,
  type AIDialogueResponse,
  type AIDialogueChoice,
  type ConversationTurn,
} from "./aiDialogue";

function EvidenceBoard() {
  const evidence = useGameStore((s) => s.evidence);
  const presentEvidence = useGameStore((s) => s.presentEvidence);
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);

  return (
    <div style={{ position: "fixed", right: 16, top: 80, width: 220, background: "rgba(20,20,35,0.95)", borderRadius: 8, border: "1px solid #333", padding: 12, zIndex: 60, fontFamily: "'Courier New', monospace", maxHeight: "60vh", overflowY: "auto" }}>
      <div style={{ color: "#8aa", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Evidence Board</div>
      {evidence.length === 0 ? (
        <div style={{ color: "#555", fontSize: 12, textAlign: "center", padding: 16 }}>No evidence collected.<br />Pay attention in meetings!</div>
      ) : (
        <div style={{ display: "grid", gap: 6 }}>
          {evidence.map((e) => (
            <div key={e.id} onClick={() => { setSelectedEvidence(e.id === selectedEvidence ? null : e.id); if (!e.presented) presentEvidence(e.id); }}
              style={{ padding: "8px 10px", background: e.presented ? "#2a3a2a" : "#1a1a2e", borderRadius: 4, cursor: "pointer", border: selectedEvidence === e.id ? "1px solid #6a8aaa" : "1px solid transparent" }}>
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
    <div style={{ position: "fixed", left: 16, top: 80, width: 180, background: "rgba(20,20,35,0.95)", borderRadius: 8, border: "1px solid #333", padding: 12, zIndex: 60, fontFamily: "'Courier New', monospace" }}>
      <div style={{ color: "#888", fontSize: 11, marginBottom: 8 }}>Candidate Rapport</div>
      <div style={{ width: "100%", height: 6, background: "#2a2a3e", borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
        <div style={{ width: `${meter}%`, height: "100%", background: color, transition: "width 0.5s, background 0.5s" }} />
      </div>
      <div style={{ color, fontSize: 11, textAlign: "center" }}>{label} ({Math.round(meter)}%)</div>
    </div>
  );
}

function SalaryNegotiation({ candidate, onComplete }: { candidate: { name: string; salaryAsk: number; hiddenScore: number }; onComplete: (accepted: boolean, finalSalary: number) => void }) {
  const [offer, setOffer] = useState(candidate.salaryAsk);
  const [counterOffer, setCounterOffer] = useState<number | null>(null);
  const [rounds, setRounds] = useState(0);
  const getPerkEffect = useGameStore((s) => s.getPerkEffect);
  const showMinSalary = getPerkEffect("salaryIntel");
  const minAcceptable = Math.floor(candidate.salaryAsk * (0.75 + candidate.hiddenScore * 0.002));

  const makeOffer = () => {
    if (offer >= candidate.salaryAsk) {
      onComplete(true, offer);
    } else if (offer >= minAcceptable) {
      if (rounds >= 2 || offer >= candidate.salaryAsk * 0.95) {
        onComplete(true, offer);
      } else {
        const counter = Math.floor((offer + candidate.salaryAsk) / 2);
        setCounterOffer(counter);
        setRounds(rounds + 1);
      }
    } else {
      onComplete(false, offer);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 150, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 450, width: "90%", border: "1px solid #333" }}>
        <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 4 }}>Salary Negotiation</h3>
        <p style={{ color: "#888", fontSize: 12, marginBottom: 20 }}>{candidate.name} is asking for ${candidate.salaryAsk.toLocaleString()}</p>
        {showMinSalary && <p style={{ color: "#5a8a5a", fontSize: 11, marginBottom: 12 }}>Intel: Minimum acceptable is ~${minAcceptable.toLocaleString()}</p>}

        {counterOffer && (
          <div style={{ background: "#2a2a1a", borderRadius: 6, padding: 12, marginBottom: 16, border: "1px solid #4a4a3a" }}>
            <div style={{ color: "#c8a878", fontSize: 13 }}>Counter-offer: ${counterOffer.toLocaleString()}</div>
            <div style={{ color: "#888", fontSize: 11, marginTop: 4 }}>"{candidate.name} says they'd consider ${counterOffer.toLocaleString()}"</div>
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 8 }}>Your offer:</label>
          <input
            type="range"
            min={Math.floor(candidate.salaryAsk * 0.7)}
            max={Math.floor(candidate.salaryAsk * 1.1)}
            step={1000}
            value={offer}
            onChange={(e) => setOffer(parseInt(e.target.value))}
            style={{ width: "100%", accentColor: "#6a8aaa" }}
          />
          <div style={{ color: "#ddd", fontSize: 20, textAlign: "center", marginTop: 8 }}>${offer.toLocaleString()}</div>
          <div style={{ color: "#666", fontSize: 11, textAlign: "center" }}>
            {offer < minAcceptable ? "Too low - they'll walk" : offer < candidate.salaryAsk * 0.9 ? "Aggressive - might work" : offer >= candidate.salaryAsk ? "At or above asking" : "Reasonable offer"}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={makeOffer} style={{ flex: 1, padding: "10px", background: "#1a4a1a", border: "1px solid #3a6a3a", color: "#8c8", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>
            Make Offer
          </button>
          <button onClick={() => onComplete(false, 0)} style={{ flex: 1, padding: "10px", background: "#4a1a1a", border: "1px solid #6a3a3a", color: "#c88", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>
            Walk Away
          </button>
        </div>
        <div style={{ color: "#555", fontSize: 10, textAlign: "center", marginTop: 8 }}>Round {rounds + 1}/3</div>
      </div>
    </div>
  );
}

function InterviewDebrief({ debrief, onClose }: { debrief: { choices: string[]; outcome: string; rapport: number }; onClose: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 150, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 450, width: "90%", border: "1px solid #333" }}>
        <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 16 }}>Interview Debrief</h3>
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: "#888", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Your Approach</div>
          {debrief.choices.slice(0, 5).map((c, i) => (
            <div key={i} style={{ padding: "6px 10px", background: "#12121e", borderRadius: 4, marginBottom: 4, color: "#aaa", fontSize: 12 }}>{c}</div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, padding: "12px", background: "#12121e", borderRadius: 6 }}>
          <div><span style={{ color: "#888", fontSize: 11 }}>Outcome: </span><span style={{ color: "#c8a878", fontSize: 13 }}>{debrief.outcome}</span></div>
          <div><span style={{ color: "#888", fontSize: 11 }}>Rapport: </span><span style={{ color: debrief.rapport > 60 ? "#5a5" : "#a55", fontSize: 13 }}>{debrief.rapport}%</span></div>
        </div>
        <button onClick={onClose} style={{ width: "100%", padding: "10px", background: "#2a4a6a", border: "1px solid #4a6a8a", color: "#acd", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>
          Continue
        </button>
      </div>
    </div>
  );
}

const STALL_LINES_SHORT = [
  "Oh man, that's a great question. Lemme think...",
  "You don't pull any punches. Ok, I think I have something.",
  "Hmm, that's actually... yeah, give me a second.",
  "Oh! Ok. Yeah. So...",
  "That's a really good point. Let me collect my thoughts.",
  "Ha, wow. Nobody's ever asked me that before. Ok...",
  "Right, right. So the way I'd think about that is...",
  "Ooh. That's the kind of question that separates the good interviews from the great ones. Alright...",
  "I love that question. And I'm not just saying that to stall. Ok maybe a little.",
  "You know what, I actually have a great story for this...",
  "That's... huh. Let me make sure I answer that properly.",
  "Ok so, full transparency here...",
];

const STALL_LINES_LONG = [
  "Do you mind if I refill my water real quick?",
  "Do I need a code for the bathroom? ...Just kidding. Mostly.",
  "Sorry, let me just... *adjusts chair for the third time* ...ok, where were we?",
  "Can I get one of those coffees? No? Ok, that's fine. That's totally fine.",
  "I'm going to pretend to check my notes but really I'm buying time.",
  "Is it hot in here or is it just the interview pressure?",
  "Quick tangent — is that a real plant or fake? ...Sorry, focusing now.",
];

function pickStallLine(usedRef: React.MutableRefObject<Set<number>>, long: boolean): string {
  const pool = long ? STALL_LINES_LONG : STALL_LINES_SHORT;
  const available = pool.map((_, i) => i).filter((i) => !usedRef.current.has(i + (long ? 100 : 0)));
  const candidates = available.length > 0 ? available : pool.map((_, i) => i);
  const idx = candidates[Math.floor(Math.random() * candidates.length)];
  usedRef.current.add(idx + (long ? 100 : 0));
  return pool[idx];
}

function AILoadingIndicator({ stallText }: { stallText: string | null }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 16px" }}>
      {stallText && (
        <div style={{ color: "#e6a33e", fontSize: 14, lineHeight: 1.6, fontStyle: "italic", animation: "stall-in 0.3s ease-out" }}>
          "{stallText}"
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", gap: 4 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: "50%", background: "#c8a878",
              animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
        <span style={{ color: "#888", fontSize: 12, fontStyle: "italic" }}>{stallText ? "...gathering thoughts" : "Candidate is thinking..."}</span>
      </div>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
        @keyframes stall-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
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
  const useObjectionAction = useGameStore((s) => s.useObjection);
  const addInappropriateFlag = useGameStore((s) => s.addInappropriateFlag);
  const unlockAchievement = useGameStore((s) => s.unlockAchievement);
  const showTutorial = useGameStore((s) => s.showTutorial);
  const tutorialType = useGameStore((s) => s.tutorialType);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const getPerkEffect = useGameStore((s) => s.getPerkEffect);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const audioVolume = useGameStore((s) => s.audioVolume);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const budget = useGameStore((s) => s.budget);
  const morale = useGameStore((s) => s.morale);

  const [aiMode, setAiMode] = useState(true);
  const [aiResponse, setAiResponse] = useState<AIDialogueResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
  const conversationHistoryRef = useRef<ConversationTurn[]>([]);
  const [showResponse, setShowResponse] = useState<string | null>(null);
  const [stallText, setStallText] = useState<string | null>(null);
  const usedStallLines = useRef<Set<number>>(new Set());
  const stallEscalationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetchRequestId = useRef(0);

  const [dialogueNodes, setDialogueNodes] = useState<ReturnType<typeof getInterviewDialogue>>([]);
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);

  const [interviewComplete, setInterviewComplete] = useState(false);
  const [selectingCandidate, setSelectingCandidate] = useState(true);
  const [showObjectionAnimation, setShowObjectionAnimation] = useState(false);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [showDebrief, setShowDebrief] = useState(false);
  const [choicesMade, setChoicesMade] = useState<string[]>([]);
  const [showTutorialOverlay, setShowTutorialOverlay] = useState(false);
  const [evidencePresentedCount, setEvidencePresentedCount] = useState(0);

  const qualifiedCandidates = candidates.filter((c) => c.status === "qualified" || c.status === "new");
  const currentCandidate = candidates.find((c) => c.id === currentCandidateId);
  const currentNode = !aiMode ? dialogueNodes[currentNodeIndex] : null;

  const abortRef = useRef(false);

  useEffect(() => {
    if (phase === "interview" && showTutorial && tutorialType === "interview") {
      setShowTutorialOverlay(true);
    }
  }, [phase, showTutorial, tutorialType]);

  useEffect(() => {
    if (phase === "interview" && objectionCooldown > 0) {
      const timer = setInterval(() => {
        const store = useGameStore.getState();
        if (store.objectionCooldown > 0) useGameStore.setState({ objectionCooldown: store.objectionCooldown - 2 });
      }, 100);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [phase, objectionCooldown]);

  useEffect(() => {
    return () => {
      abortRef.current = true;
      stopAudio();
      if (stallEscalationTimer.current) clearTimeout(stallEscalationTimer.current);
    };
  }, []);

  const cleanupStall = useCallback(() => {
    if (stallEscalationTimer.current) {
      clearTimeout(stallEscalationTimer.current);
      stallEscalationTimer.current = null;
    }
    setStallText(null);
    stopAudio();
  }, []);

  const fetchAIResponse = useCallback(async (candidate: typeof currentCandidate, playerChoice?: AIDialogueChoice, explicitHistory?: ConversationTurn[]) => {
    if (!candidate) return;

    fetchRequestId.current += 1;
    const thisRequestId = fetchRequestId.current;

    setAiLoading(true);

    if (playerChoice) {
      const stall = pickStallLine(usedStallLines, false);
      setStallText(stall);

      const store = useGameStore.getState();
      const vol = store.audioMuted ? 0 : store.audioVolume;
      if (vol > 0) {
        speakLine(stall, candidate.name, vol);
      }

      if (stallEscalationTimer.current) clearTimeout(stallEscalationTimer.current);
      stallEscalationTimer.current = setTimeout(() => {
        if (fetchRequestId.current !== thisRequestId) return;
        const longStall = pickStallLine(usedStallLines, true);
        setStallText(longStall);
        const s = useGameStore.getState();
        const v = s.audioMuted ? 0 : s.audioVolume;
        if (v > 0) {
          speakLine(longStall, candidate.name, v);
        }
      }, 5000);
    }

    try {
      const history = explicitHistory ?? conversationHistoryRef.current;
      const store = useGameStore.getState();
      const gameState = { week: store.week, day: store.day, employees: store.employees, budget: store.budget, morale: store.morale, legalScore: store.legalScore };
      const rawResponse = await generateInterviewDialogue(candidate, history, store.evidence, gameState, playerChoice);

      if (abortRef.current || fetchRequestId.current !== thisRequestId) return;

      if (!validateAIDialogueResponse(rawResponse)) {
        throw new Error("Invalid AI response structure");
      }

      cleanupStall();
      setAiResponse(rawResponse);
      setShowResponse(null);

      const volume = store.audioMuted ? 0 : store.audioVolume;
      if (rawResponse.candidateDialogue && volume > 0) {
        speakLine(rawResponse.candidateDialogue, candidate.name, volume);
      }
    } catch {
      if (fetchRequestId.current !== thisRequestId) return;
      cleanupStall();
      setAiMode(false);
      const nodes = getInterviewDialogue(candidate.id);
      setDialogueNodes(nodes);
      setCurrentNodeIndex(0);
    } finally {
      if (fetchRequestId.current === thisRequestId) {
        setAiLoading(false);
      }
    }
  }, [cleanupStall]);

  const startInterview = useCallback((candidateId: string) => {
    setCurrentCandidate(candidateId);
    setShowResponse(null);
    setStallText(null);
    usedStallLines.current = new Set();
    if (stallEscalationTimer.current) clearTimeout(stallEscalationTimer.current);
    fetchRequestId.current += 1;
    setInterviewComplete(false);
    setSelectingCandidate(false);
    setChoicesMade([]);
    setEvidencePresentedCount(0);
    setConversationHistory([]);
    conversationHistoryRef.current = [];
    setAiResponse(null);
    abortRef.current = false;
    const startRapport = getPerkEffect("interviewCoach") ? 60 : 50;
    setRelationshipMeter(startRapport);

    const candidate = useGameStore.getState().candidates.find((c) => c.id === candidateId);
    if (candidate) {
      setAiMode(true);
      fetchAIResponse(candidate, undefined, []);
    }
  }, [setCurrentCandidate, setRelationshipMeter, getPerkEffect, fetchAIResponse]);

  const handleAIChoice = (choice: AIDialogueChoice) => {
    setChoicesMade((prev) => [...prev, choice.text]);

    if (choice.inappropriateFlag && currentCandidateId) {
      addInappropriateFlag(currentCandidateId);
      const candidate = candidates.find((c) => c.id === currentCandidateId);
      if (candidate && candidate.inappropriateFlags + 1 >= 3) {
        updateMetrics({ hrViolations: hrViolations + 1, legalScore: legalScore - 15 });
      }
    }

    if (choice.effect === "objection") {
      if (objectionCooldown > 0) return;
      const hasEvidence = choice.evidenceRequired ? evidence.some((e) => e.id === choice.evidenceRequired) : true;
      if (!hasEvidence) {
        setShowResponse("You don't have the evidence to back that up!");
        setTimeout(() => setShowResponse(null), 2000);
        return;
      }
      setShowObjectionAnimation(true);
      useObjectionAction();
      window.dispatchEvent(new Event("camera-shake"));
      setEvidencePresentedCount((c) => c + 1);
      if (evidencePresentedCount + 1 >= 10) unlockAchievement("a9");
      setTimeout(() => setShowObjectionAnimation(false), 1000);
    }

    setRelationshipMeter(relationshipMeter + choice.relationshipChange);
    if (choice.effect === "negative" && choice.relationshipChange <= -15) {
      updateMetrics({ legalScore: legalScore - 5 });
    }

    const newTurn: ConversationTurn = { aiResponse: aiResponse!, playerChoice: choice };
    const newHistory = [...conversationHistory, newTurn];
    setConversationHistory(newHistory);
    conversationHistoryRef.current = newHistory;

    setAiResponse(null);

    if (aiResponse?.isEnd) {
      setShowResponse(choice.responseText);
      const volume = audioMuted ? 0 : audioVolume;
      if (choice.responseText && volume > 0 && currentCandidate) {
        speakLine(choice.responseText, currentCandidate.name, volume);
      }
      setTimeout(() => {
        setShowResponse(null);
        setInterviewComplete(true);
      }, 3000);
    } else {
      fetchAIResponse(currentCandidate, choice, newHistory);
    }
  };

  const handleStaticChoice = (choice: DialogueChoice) => {
    if (!choice) return;
    setChoicesMade((prev) => [...prev, choice.text]);

    if (choice.inappropriateFlag && currentCandidateId) {
      addInappropriateFlag(currentCandidateId);
      const candidate = candidates.find((c) => c.id === currentCandidateId);
      if (candidate && candidate.inappropriateFlags + 1 >= 3) {
        updateMetrics({ hrViolations: hrViolations + 1, legalScore: legalScore - 15 });
      }
    }

    if (choice.effect === "objection") {
      if (objectionCooldown > 0) return;
      const hasEvidence = choice.evidenceRequired ? evidence.some((e) => e.id === choice.evidenceRequired) : true;
      if (!hasEvidence) {
        setShowResponse("You don't have the evidence to back that up!");
        setTimeout(() => setShowResponse(null), 2000);
        return;
      }
      setShowObjectionAnimation(true);
      useObjectionAction();
      window.dispatchEvent(new Event("camera-shake"));
      setEvidencePresentedCount((c) => c + 1);
      if (evidencePresentedCount + 1 >= 10) unlockAchievement("a9");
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
      const cn = dialogueNodes[currentNodeIndex];
      if (cn?.next) {
        const nextIndex = dialogueNodes.findIndex((n) => n.id === cn.next);
        if (nextIndex >= 0) setCurrentNodeIndex(nextIndex);
      }
      if (cn?.isEnd || !cn?.next) setInterviewComplete(true);
    }, 3000);
  };

  const advanceDialogue = () => {
    if (currentNode?.choices) return;
    if (currentNode?.isEnd) { setInterviewComplete(true); return; }
    if (currentNode?.next) {
      const nextIndex = dialogueNodes.findIndex((n) => n.id === currentNode.next);
      if (nextIndex >= 0) setCurrentNodeIndex(nextIndex);
    } else {
      setCurrentNodeIndex(currentNodeIndex + 1);
    }
  };

  const finishInterview = (outcome: "hire" | "reject" | "pass") => {
    if (!currentCandidate) return;
    stopAudio();

    if (outcome === "hire") {
      setShowNegotiation(true);
      return;
    }

    if (outcome === "reject") setCandidateStatus(currentCandidate.id, "rejected");
    else setCandidateStatus(currentCandidate.id, "interviewed");

    if (relationshipMeter < 20 && outcome !== "pass") {
      updateMetrics({ legalScore: legalScore - 10, hrViolations: hrViolations + 1 });
    }

    const outcomeLabel = relationshipMeter > 70 ? "Perfect Hire" : relationshipMeter > 50 ? "Good Hire" : relationshipMeter > 30 ? "Bad Hire" : "Lawsuit Risk";
    useGameStore.getState().setInterviewDebrief({ choices: choicesMade, outcome: outcomeLabel, rapport: Math.round(relationshipMeter) });
    setShowDebrief(true);
  };

  const handleNegotiationComplete = (accepted: boolean, finalSalary: number) => {
    setShowNegotiation(false);
    if (!currentCandidate) return;

    if (accepted) {
      setCandidateStatus(currentCandidate.id, "hired");
      updateMetrics({ employees: employees + 1, budget: useGameStore.getState().budget - finalSalary });
      if (employees === 12) unlockAchievement("a1");
      if (employees + 1 >= 100) unlockAchievement("a6");
      if (finalSalary <= currentCandidate.salaryAsk * 0.8) unlockAchievement("a4");
      if (relationshipMeter >= 90) unlockAchievement("a3");
    } else {
      setCandidateStatus(currentCandidate.id, "interviewed");
    }

    const outcomeLabel = accepted ? (relationshipMeter > 70 ? "Perfect Hire" : "Good Hire") : "Walked Away";
    useGameStore.getState().setInterviewDebrief({ choices: choicesMade, outcome: outcomeLabel, rapport: Math.round(relationshipMeter) });
    setShowDebrief(true);
  };

  const closeDebrief = () => {
    setShowDebrief(false);
    setSelectingCandidate(true);
    setCurrentCandidate(null);
    setAiResponse(null);
    setConversationHistory([]);
    setStallText(null);
    if (stallEscalationTimer.current) clearTimeout(stallEscalationTimer.current);
  };

  const goToWrapup = () => {
    stopAudio();
    setPhase("wrapup");
    setSelectingCandidate(true);
  };

  if (phase !== "interview") return null;

  if (showTutorialOverlay) {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#2a2a1a", border: "1px solid #5a5a3a", borderRadius: 12, padding: 32, maxWidth: 450, textAlign: "center" }}>
          <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 12 }}>Interview Room</h3>
          <p style={{ color: "#aaa", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            Cross-examine candidates with dialogue choices.
            <br /><br />
            Each candidate has a unique AI-driven personality that responds dynamically to your questions.
            <br /><br />
            Use evidence from meetings to make "Objection!" moments for bonus rapport.
            <br /><br />
            Watch the rapport meter - too low and you risk a lawsuit!
          </p>
          <button onClick={() => { setShowTutorialOverlay(false); setShowTutorial(false); }} style={{ padding: "10px 32px", background: "#3a3a2a", border: "1px solid #5a5a3a", color: "#c8a878", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
            Got it!
          </button>
        </div>
      </div>
    );
  }

  if (showNegotiation && currentCandidate) {
    return <SalaryNegotiation candidate={currentCandidate} onComplete={handleNegotiationComplete} />;
  }

  if (showDebrief && useGameStore.getState().interviewDebrief) {
    return <InterviewDebrief debrief={useGameStore.getState().interviewDebrief!} onClose={closeDebrief} />;
  }

  if (selectingCandidate) {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.7)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 500, width: "90%", border: "1px solid #333", maxHeight: "80vh", overflowY: "auto" }}>
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 8 }}>Interview Room</h2>
          <p style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>Select a candidate to interview:</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {qualifiedCandidates.map((c) => (
              <button key={c.id} onClick={() => startInterview(c.id)} style={{ padding: "12px 16px", background: "#12121e", border: "1px solid #333", borderRadius: 8, cursor: "pointer", textAlign: "left", fontFamily: "'Courier New', monospace" }}>
                <div style={{ color: "#ddd", fontSize: 14 }}>{c.name}</div>
                <div style={{ color: "#888", fontSize: 11, marginTop: 2 }}>
                  {c.role} &bull; ${c.salaryAsk.toLocaleString()} &bull; {c.experience}yr exp
                  {c.redFlags.length > 0 && <span style={{ color: "#a55", marginLeft: 6 }}>[{c.redFlags.length} flag{c.redFlags.length > 1 ? "s" : ""}]</span>}
                </div>
              </button>
            ))}
            {qualifiedCandidates.length === 0 && (
              <div style={{ color: "#666", textAlign: "center", padding: 20 }}>No candidates available. Go back and qualify some first!</div>
            )}
          </div>
          <button onClick={goToWrapup} style={{ width: "100%", padding: "10px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>
            Skip to Day Wrap-up &rarr;
          </button>
        </div>
      </div>
    );
  }

  if (interviewComplete) {
    const outcome = relationshipMeter > 70 ? "Perfect Hire" : relationshipMeter > 50 ? "Good Hire" : relationshipMeter > 30 ? "Bad Hire" : "Lawsuit Risk";
    const outcomeColor = relationshipMeter > 70 ? "#4a8a4a" : relationshipMeter > 50 ? "#8a8a2a" : relationshipMeter > 30 ? "#aa6a2a" : "#8a3a3a";

    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#1a1a2e", borderRadius: 12, padding: 32, maxWidth: 450, width: "90%", border: "1px solid #333", textAlign: "center" }}>
          <h2 style={{ color: "#e8d5b8", fontSize: 20, marginBottom: 8 }}>Interview Complete</h2>
          <div style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>Candidate: {currentCandidate?.name}</div>
          <div style={{ fontSize: 24, color: outcomeColor, fontWeight: "bold", marginBottom: 8 }}>{outcome}</div>
          <div style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>Rapport: {Math.round(relationshipMeter)}%</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button onClick={() => finishInterview("hire")} style={{ padding: "10px 24px", background: "#1a4a1a", border: "1px solid #3a6a3a", color: "#8c8", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Extend Offer</button>
            <button onClick={() => finishInterview("reject")} style={{ padding: "10px 24px", background: "#4a1a1a", border: "1px solid #6a3a3a", color: "#c88", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Reject</button>
            <button onClick={() => finishInterview("pass")} style={{ padding: "10px 24px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "'Courier New', monospace" }}>Keep in Pipeline</button>
          </div>
        </div>
      </div>
    );
  }

  if (aiMode) {
    return (
      <>
        <RelationshipBar />
        <EvidenceBoard />

        {showObjectionAnimation && (
          <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, pointerEvents: "none" }}>
            <div style={{ fontSize: 72, color: "#ff6644", fontWeight: "bold", fontFamily: "'Courier New', monospace", textShadow: "0 0 20px rgba(255,100,50,0.5)", transform: "rotate(-5deg)", letterSpacing: 4 }}>
              OBJECTION!
            </div>
          </div>
        )}

        <div style={{ position: "fixed", bottom: 40, left: "50%", transform: "translateX(-50%)", width: "min(90vw, 650px)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
          {aiLoading ? (
            <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 24, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: stallText ? 12 : 0 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#e6a33e" }} />
                <div style={{ color: "#e6a33e", fontSize: 13, fontWeight: 600 }}>{currentCandidate?.name || "Candidate"}</div>
              </div>
              <AILoadingIndicator stallText={stallText} />
            </div>
          ) : aiResponse ? (
            <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 24, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
              {aiResponse.narration && !showResponse && (
                <div style={{ color: "#888", fontSize: 12, fontStyle: "italic", marginBottom: 12, padding: "6px 10px", background: "#12121e", borderRadius: 4 }}>
                  {aiResponse.narration}
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: showResponse ? "#e6a33e" : "#e6a33e" }} />
                <div style={{ color: "#e6a33e", fontSize: 13, fontWeight: 600 }}>
                  {currentCandidate?.name || "Candidate"}
                </div>
                <div style={{ marginLeft: "auto", padding: "2px 8px", background: "#1a2a3a", borderRadius: 4, color: "#6a8aaa", fontSize: 9, textTransform: "uppercase", letterSpacing: 1 }}>
                  AI
                </div>
              </div>

              {showResponse ? (
                <div style={{ color: "#e6a33e", fontSize: 15, lineHeight: 1.6, fontStyle: "italic" }}>"{showResponse}"</div>
              ) : (
                <>
                  <div style={{ color: "#ccc", fontSize: 15, lineHeight: 1.6, marginBottom: 16 }}>{aiResponse.candidateDialogue}</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {aiResponse.choices.map((choice, i) => {
                      const isObjection = choice.effect === "objection";
                      const hasEvidence = choice.evidenceRequired ? evidence.some((e) => e.id === choice.evidenceRequired) : true;
                      const onCooldown = isObjection && objectionCooldown > 0;
                      const disabled = (isObjection && !hasEvidence) || onCooldown;
                      return (
                        <button key={i} onClick={() => !disabled && handleAIChoice(choice)}
                          style={{
                            padding: "10px 14px", textAlign: "left", cursor: disabled ? "not-allowed" : "pointer",
                            background: isObjection ? "#2a1a1a" : "#1a1a2e",
                            border: `1px solid ${isObjection ? "#6a3a3a" : "#333"}`,
                            borderRadius: 6, fontFamily: "'Courier New', monospace",
                            opacity: disabled ? 0.4 : 1,
                          }}>
                          <div style={{ color: isObjection ? "#ff6644" : choice.effect === "positive" ? "#8c8" : choice.effect === "negative" ? "#c88" : "#aaa", fontSize: 13 }}>
                            {isObjection && "⚡ "}{choice.text}
                          </div>
                          {isObjection && !hasEvidence && (
                            <div style={{ color: "#666", fontSize: 10, marginTop: 2 }}>Missing evidence</div>
                          )}
                          {isObjection && onCooldown && (
                            <div style={{ color: "#666", fontSize: 10, marginTop: 2 }}>Cooldown...</div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </>
    );
  }

  return (
    <>
      <RelationshipBar />
      <EvidenceBoard />

      {showObjectionAnimation && (
        <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, pointerEvents: "none" }}>
          <div style={{ fontSize: 72, color: "#ff6644", fontWeight: "bold", fontFamily: "'Courier New', monospace", textShadow: "0 0 20px rgba(255,100,50,0.5)", transform: "rotate(-5deg)", letterSpacing: 4 }}>
            OBJECTION!
          </div>
        </div>
      )}

      <div style={{ position: "fixed", bottom: 40, left: "50%", transform: "translateX(-50%)", width: "min(90vw, 650px)", zIndex: 50, fontFamily: "'Courier New', monospace" }}>
        {currentNode && (
          <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 24, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: currentNode.speaker === "player" ? "#4a90d9" : currentNode.speaker === "candidate" ? "#e6a33e" : "#888" }} />
              <div style={{ color: currentNode.speaker === "player" ? "#4a90d9" : currentNode.speaker === "candidate" ? "#e6a33e" : "#888", fontSize: 13, fontWeight: 600 }}>
                {currentNode.speaker === "player" ? "You" : currentNode.speaker === "candidate" ? currentCandidate?.name || "Candidate" : "Narrator"}
              </div>
            </div>
            {showResponse ? (
              <div style={{ color: "#e6a33e", fontSize: 15, lineHeight: 1.6, fontStyle: "italic" }}>"{showResponse}"</div>
            ) : (
              <>
                <div style={{ color: "#ccc", fontSize: 15, lineHeight: 1.6, marginBottom: currentNode.choices ? 16 : 0 }}>{currentNode.text}</div>
                {currentNode.choices ? (
                  <div style={{ display: "grid", gap: 8 }}>
                    {currentNode.choices.map((choice, i) => {
                      const isObjection = choice.effect === "objection";
                      const hasEvidence = choice.evidenceRequired ? evidence.some((e) => e.id === choice.evidenceRequired) : true;
                      const onCooldown = isObjection && objectionCooldown > 0;
                      const disabled = (isObjection && !hasEvidence) || onCooldown;
                      return (
                        <button key={i} onClick={() => !disabled && handleStaticChoice(choice)}
                          style={{
                            padding: "10px 14px", textAlign: "left", cursor: disabled ? "not-allowed" : "pointer",
                            background: isObjection ? "#2a1a1a" : "#1a1a2e",
                            border: `1px solid ${isObjection ? "#6a3a3a" : "#333"}`,
                            borderRadius: 6, fontFamily: "'Courier New', monospace",
                            opacity: disabled ? 0.4 : 1,
                          }}>
                          <div style={{ color: isObjection ? "#ff6644" : choice.effect === "positive" ? "#8c8" : choice.effect === "negative" ? "#c88" : "#aaa", fontSize: 13 }}>
                            {isObjection && "⚡ "}{choice.text}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <button onClick={advanceDialogue} style={{ marginTop: 8, padding: "8px 20px", background: "rgba(255,255,255,0.05)", border: "1px solid #444", color: "#aaa", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
                    Continue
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
