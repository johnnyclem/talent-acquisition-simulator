import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore } from "./store";
import { MEETING_SPEAKERS, getMeetingForWeek } from "./data";
import { generateMeetingLine, speakLine, stopAudio, validateAIMeetingLine } from "./aiDialogue";

interface InterjectionOption {
  text: string;
  tone: "agreeable" | "skeptical" | "chaotic";
  reaction: string;
  effects: { focus?: number; boredom?: number; morale?: number };
}

interface InterjectionSet {
  options: [InterjectionOption, InterjectionOption, InterjectionOption];
}

const INTERJECTION_SETS: InterjectionSet[] = [
  {
    options: [
      { text: "Absolutely. That aligns perfectly with our Q3 roadmap.", tone: "agreeable", reaction: "Dana nods approvingly. Marcus looks suspicious.", effects: { focus: 5, morale: 3, boredom: -8 } },
      { text: "Hold on — have we actually validated that assumption?", tone: "skeptical", reaction: "Priya raises an eyebrow. 'Go on...'", effects: { focus: 12, boredom: 5, morale: -2 } },
      { text: "Sorry, what? I was thinking about lunch.", tone: "chaotic", reaction: "Dead silence. Marcus writes something in his notebook.", effects: { focus: -5, boredom: -25, morale: -4 } },
    ],
  },
  {
    options: [
      { text: "Great point. I'll action that immediately.", tone: "agreeable", reaction: "Dana: 'Love the energy.' You have no idea what you agreed to.", effects: { focus: 3, morale: 4, boredom: -5 } },
      { text: "I think we're solving the wrong problem here.", tone: "skeptical", reaction: "The room gets quiet. Priya leans forward, interested.", effects: { focus: 15, boredom: 8, morale: -3 } },
      { text: "Can we take a five-minute break? Asking for a friend.", tone: "chaotic", reaction: "Marcus: 'We started four minutes ago.' Oops.", effects: { focus: -3, boredom: -20, morale: -2 } },
    ],
  },
  {
    options: [
      { text: "I completely agree. Synergy is key here.", tone: "agreeable", reaction: "You said 'synergy' unironically. Dana loves it.", effects: { focus: 4, morale: 5, boredom: -6 } },
      { text: "What does the data actually say about this?", tone: "skeptical", reaction: "Marcus pulls up a spreadsheet. This could take a while.", effects: { focus: 10, boredom: 12, morale: -1 } },
      { text: "Has anyone considered that this meeting could've been an email?", tone: "chaotic", reaction: "Priya stifles a laugh. Dana is NOT amused.", effects: { focus: -8, boredom: -30, morale: -5 } },
    ],
  },
  {
    options: [
      { text: "I'll loop in the relevant stakeholders on that.", tone: "agreeable", reaction: "You ARE the relevant stakeholder. Nobody notices.", effects: { focus: 3, morale: 3, boredom: -5 } },
      { text: "That timeline seems aggressive. What's the fallback?", tone: "skeptical", reaction: "Dana: 'There is no fallback. That's the point.' Cool cool cool.", effects: { focus: 10, boredom: 6, morale: -2 } },
      { text: "I just want to say — the new coffee machine is incredible.", tone: "chaotic", reaction: "Marcus: 'This is why I drink at home.' Priya: 'Same.'", effects: { focus: -4, boredom: -22, morale: -3 } },
    ],
  },
  {
    options: [
      { text: "Let's table that and circle back in the next standup.", tone: "agreeable", reaction: "Everyone nods. Nothing will ever be circled back to.", effects: { focus: 2, morale: 4, boredom: -4 } },
      { text: "We tried this last quarter. It didn't work then either.", tone: "skeptical", reaction: "Priya: 'True, but this time we have a slide deck.'", effects: { focus: 12, boredom: 7, morale: -4 } },
      { text: "Quick question — is the office haunted? I keep hearing things.", tone: "chaotic", reaction: "Marcus looks at the ceiling. 'That's the AC.' Priya: 'Is it though?'", effects: { focus: -6, boredom: -28, morale: -3 } },
    ],
  },
  {
    options: [
      { text: "I'll make sure my team is aligned on this.", tone: "agreeable", reaction: "Your 'team' is you and a Slack bot. But they don't know that.", effects: { focus: 3, morale: 3, boredom: -6 } },
      { text: "Who's actually accountable for this deliverable?", tone: "skeptical", reaction: "Everyone looks at everyone else. Classic.", effects: { focus: 14, boredom: 4, morale: -2 } },
      { text: "I'm going to be honest, I blacked out for the last thirty seconds.", tone: "chaotic", reaction: "Dana: 'We all did. Keep going.'", effects: { focus: -3, boredom: -24, morale: -2 } },
    ],
  },
  {
    options: [
      { text: "This is exactly the kind of cross-functional thinking we need.", tone: "agreeable", reaction: "Buzzword bingo. You just scored a diagonal.", effects: { focus: 4, morale: 5, boredom: -7 } },
      { text: "Are we accounting for the regulatory implications here?", tone: "skeptical", reaction: "Marcus: 'The what now?' You've stumbled onto something.", effects: { focus: 13, boredom: 9, morale: 0 } },
      { text: "What if we just... didn't do that?", tone: "chaotic", reaction: "Priya: 'Honestly? Valid.' Dana writes something angry.", effects: { focus: -2, boredom: -20, morale: -4 } },
    ],
  },
  {
    options: [
      { text: "I love the direction. Let me draft a follow-up doc.", tone: "agreeable", reaction: "You will never draft that doc. Everyone knows this.", effects: { focus: 2, morale: 4, boredom: -5 } },
      { text: "Before we move on — does anyone actually believe this will ship on time?", tone: "skeptical", reaction: "The silence speaks volumes. Marcus checks his watch.", effects: { focus: 11, boredom: 6, morale: -3 } },
      { text: "Sorry, my cat just sent me a text. She's fine. Continue.", tone: "chaotic", reaction: "Priya: 'Your cat texts?' Marcus: 'Mine uses Slack.'", effects: { focus: -5, boredom: -26, morale: -1 } },
    ],
  },
];

function pickInterjectionSet(usedIndices: Set<number>): { set: InterjectionSet; index: number } {
  const available = INTERJECTION_SETS.map((s, i) => i).filter((i) => !usedIndices.has(i));
  const pool = available.length > 0 ? available : INTERJECTION_SETS.map((_, i) => i);
  const idx = pool[Math.floor(Math.random() * pool.length)];
  return { set: INTERJECTION_SETS[idx], index: idx };
}

interface DistractionAction {
  id: string;
  label: string;
  icon: string;
  boredomRelief: number;
  cooldown: number;
  flavorTexts: string[];
}

const DISTRACTIONS: DistractionAction[] = [
  {
    id: "phone",
    label: "Check Phone",
    icon: "\ud83d\udcf1",
    boredomRelief: 18,
    cooldown: 8000,
    flavorTexts: [
      "Mom wants to know if you're eating enough.",
      "3 unread texts. All group chat memes.",
      "Your ex liked your LinkedIn post. Weird.",
      "Wordle in 4. Not bad for a meeting.",
      "Doom-scrolling for exactly 2.5 seconds.",
    ],
  },
  {
    id: "clock",
    label: "Check Clock",
    icon: "\ud83d\udd54",
    boredomRelief: 8,
    cooldown: 5000,
    flavorTexts: [
      "It's been... 90 seconds? That can't be right.",
      "The clock is definitely broken. Definitely.",
      "Time has stopped. This is purgatory.",
      "47 minutes left. Or 47 years. Same thing.",
      "You make eye contact with the clock. It judges you.",
    ],
  },
  {
    id: "bathroom",
    label: "Bathroom",
    icon: "\ud83d\udebb",
    boredomRelief: 30,
    cooldown: 20000,
    flavorTexts: [
      "Strategic retreat. Nobody questions the bathroom excuse.",
      "You don't need to go but you need to LEAVE.",
      "The bathroom has better vibes than this meeting.",
      "You consider living in the bathroom now.",
    ],
  },
  {
    id: "snack",
    label: "Eat Snack",
    icon: "\ud83c\udf6b",
    boredomRelief: 14,
    cooldown: 10000,
    flavorTexts: [
      "Unwrapping a granola bar as quietly as humanly possible.",
      "Crunching at 0.3 decibels. Professional stealth eating.",
      "Dana glances at you. You freeze mid-chew.",
      "This stale Kind bar is the highlight of your day.",
      "Crinkle. Crinkle. Everyone pretends not to hear.",
    ],
  },
  {
    id: "coffee",
    label: "Sip Coffee",
    icon: "\u2615",
    boredomRelief: 12,
    cooldown: 6000,
    flavorTexts: [
      "It's cold. You sip anyway. You deserve nothing.",
      "Ahh, the sweet taste of wanting to be anywhere else.",
      "This coffee has been cold for 20 minutes. Still good.",
      "You sip performatively so people think you're engaged.",
      "Bold of this coffee to be this weak.",
    ],
  },
  {
    id: "notes",
    label: "\"Take Notes\"",
    icon: "\ud83d\udcdd",
    boredomRelief: 20,
    cooldown: 12000,
    flavorTexts: [
      "Typing furiously. It's Reddit. Nobody can tell.",
      "Your \"notes\" are just the word \"help\" 47 times.",
      "Googling 'how to stay awake in meetings'. Ironic.",
      "You type 'I am going to lose my mind' very professionally.",
      "Alt-tabbed to Hacker News. For research purposes.",
    ],
  },
  {
    id: "linkedin",
    label: "\"Review Candidates\"",
    icon: "\ud83d\udc40",
    boredomRelief: 22,
    cooldown: 14000,
    flavorTexts: [
      "Reviewing profiles... wow, this one's cute. FOR HIRING.",
      "This candidate's headshot is... very professional. Very.",
      "Swiping through LinkedIn like it's a dating app.",
      "Their skills include 'making your heart race'. Wait, no\u2014",
      "'Strong leadership presence.' Also: jawline could cut glass.",
      "Reading their recommendations. They seem nice. And hot.",
    ],
  },
];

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

function FlavorTextPopup({ text }: { text: string }) {
  return (
    <div style={{
      position: "fixed",
      bottom: 180,
      left: "50%",
      transform: "translateX(-50%)",
      background: "rgba(30,30,20,0.95)",
      border: "1px solid #5a5a3a",
      borderRadius: 8,
      padding: "10px 20px",
      color: "#d4c8a0",
      fontSize: 12,
      fontStyle: "italic",
      fontFamily: "'Courier New', monospace",
      maxWidth: 400,
      textAlign: "center",
      zIndex: 150,
      animation: "flavor-pop 0.3s ease-out",
      pointerEvents: "none",
    }}>
      {text}
      <style>{`@keyframes flavor-pop { from { opacity: 0; transform: translateX(-50%) translateY(10px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }`}</style>
    </div>
  );
}

function ZoneOutOverlay() {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 160,
      pointerEvents: "none",
      animation: "zone-fade 0.5s ease-in",
    }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{"\ud83d\ude36\u200d\ud83c\udf2b\ufe0f"}</div>
        <div style={{ color: "#aa8866", fontSize: 16, fontFamily: "'Courier New', monospace", letterSpacing: 2 }}>ZONED OUT</div>
        <div style={{ color: "#776644", fontSize: 11, fontFamily: "'Courier New', monospace", marginTop: 4 }}>You have no idea what they just said</div>
      </div>
      <style>{`@keyframes zone-fade { from { opacity: 0; } to { opacity: 1; } }`}</style>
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

  const [scriptIndex, setScriptIndex] = useState(0);
  const [showQTE, setShowQTE] = useState(false);
  const [qteKey, setQTEKey] = useState("");
  const [qteSuccess, setQTESuccess] = useState<boolean | null>(null);
  const [retainedCount, setRetainedCount] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [showDaydream, setShowDaydream] = useState(false);
  const [showMemoryMatch, setShowMemoryMatch] = useState(false);
  const [showTutorialOverlay, setShowTutorialOverlay] = useState(showTutorial && tutorialType === "meeting");
  const qteTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [boredom, setBoredom] = useState(0);
  const [zonedOut, setZonedOut] = useState(false);
  const [flavorText, setFlavorText] = useState<string | null>(null);
  const cooldownsRef = useRef<Record<string, number>>({});
  const [cooldownsTick, setCooldownsTick] = useState(0);
  const boredomRateRef = useRef(1.0);
  const flavorTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoneOutTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showInterjection, setShowInterjection] = useState(false);
  const [interjectionOptions, setInterjectionOptions] = useState<InterjectionOption[]>([]);
  const [interjectionResult, setInterjectionResult] = useState<{ playerText: string; reaction: string } | null>(null);
  const linesSinceInterjection = useRef(0);
  const nextInterjectionAt = useRef(2 + Math.floor(Math.random() * 2));
  const usedInterjectionSets = useRef<Set<number>>(new Set());
  const interjectionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interjectionResultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interjectionActiveRef = useRef(false);
  const choiceCommittedRef = useRef(false);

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
      setAiMode(true);
      setAiLines([]);
      setScriptIndex(0);
      setBoredom(0);
      setZonedOut(false);
      setFlavorText(null);
      cooldownsRef.current = {};
      setCooldownsTick(0);
      boredomRateRef.current = 1.0;
      if (flavorTimeout.current) clearTimeout(flavorTimeout.current);
      if (zoneOutTimeout.current) clearTimeout(zoneOutTimeout.current);
      setShowInterjection(false);
      setInterjectionOptions([]);
      setInterjectionResult(null);
      linesSinceInterjection.current = 0;
      nextInterjectionAt.current = 2 + Math.floor(Math.random() * 2);
      usedInterjectionSets.current = new Set();
      interjectionActiveRef.current = false;
      choiceCommittedRef.current = false;
      if (interjectionTimer.current) clearTimeout(interjectionTimer.current);
      if (interjectionResultTimer.current) clearTimeout(interjectionResultTimer.current);
      useGameStore.setState({ meetingFacts: [] });
      fetchNextAILine(0, []);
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
      const existingFacts = useGameStore.getState().meetingFacts;
      const existingIds = new Set(existingFacts.map((f) => f.id));
      const newStaticFacts = meetingData.facts
        .filter((f) => !existingIds.has(f.id))
        .map((f) => ({ ...f }));
      useGameStore.setState({
        meetingFacts: [...existingFacts, ...newStaticFacts],
      });
    } finally {
      setAiLoading(false);
    }
  }, [week, day, employees, budget, morale, legalScore]);

  useEffect(() => {
    if (phase !== "meeting" || showSummary || showMemoryMatch || showTutorialOverlay) return;
    const drain = setInterval(() => {
      setFocusBar(focusBar - drainRate);
    }, 100);
    return () => clearInterval(drain);
  }, [phase, focusBar, setFocusBar, showSummary, showMemoryMatch, drainRate, showTutorialOverlay]);

  useEffect(() => {
    if (phase !== "meeting" || showSummary || showMemoryMatch || showTutorialOverlay || zonedOut || showInterjection || !!interjectionResult) return;
    const interval = setInterval(() => {
      boredomRateRef.current = 0.3 + Math.random() * 0.9;
      setBoredom((prev) => {
        const newVal = prev + boredomRateRef.current * (hasMeditation ? 0.6 : 1);
        return Math.min(100, newVal);
      });
    }, 250);
    return () => clearInterval(interval);
  }, [phase, showSummary, showMemoryMatch, showTutorialOverlay, zonedOut, hasMeditation, showInterjection, interjectionResult]);

  useEffect(() => {
    if (boredom >= 100 && !zonedOut && phase === "meeting" && !showSummary && !showMemoryMatch) {
      setZonedOut(true);
      setFocusBar(Math.max(0, focusBar - 20));
      zoneOutTimeout.current = setTimeout(() => {
        setZonedOut(false);
        setBoredom(40);
      }, 3000);
    }
    return () => { if (zoneOutTimeout.current) clearTimeout(zoneOutTimeout.current); };
  }, [boredom, zonedOut, phase, showSummary, showMemoryMatch, focusBar, setFocusBar]);

  useEffect(() => {
    if (phase !== "meeting" || showSummary || showMemoryMatch || showTutorialOverlay) return;
    const tickInterval = setInterval(() => {
      setCooldownsTick((t) => t + 1);
    }, 500);
    return () => clearInterval(tickInterval);
  }, [phase, showSummary, showMemoryMatch, showTutorialOverlay]);

  const triggerInterjection = useCallback(() => {
    if (interjectionActiveRef.current) return;
    interjectionActiveRef.current = true;
    choiceCommittedRef.current = false;

    if (interjectionTimer.current) clearTimeout(interjectionTimer.current);
    if (interjectionResultTimer.current) clearTimeout(interjectionResultTimer.current);

    const { set, index } = pickInterjectionSet(usedInterjectionSets.current);
    usedInterjectionSets.current.add(index);
    setInterjectionOptions([...set.options]);
    setShowInterjection(true);
    setInterjectionResult(null);

    interjectionTimer.current = setTimeout(() => {
      if (choiceCommittedRef.current) return;
      choiceCommittedRef.current = true;
      setShowInterjection(false);
      setInterjectionOptions([]);
      setInterjectionResult({ playerText: "...", reaction: "You stayed silent. The moment passes." });
      const curFocus = useGameStore.getState().focusBar;
      useGameStore.getState().setFocusBar(Math.max(0, curFocus - 5));
      interjectionResultTimer.current = setTimeout(() => {
        setInterjectionResult(null);
        interjectionActiveRef.current = false;
      }, 2000);
    }, 4000);
  }, []);

  const chooseInterjection = useCallback((option: InterjectionOption) => {
    if (choiceCommittedRef.current) return;
    choiceCommittedRef.current = true;

    if (interjectionTimer.current) clearTimeout(interjectionTimer.current);
    if (interjectionResultTimer.current) clearTimeout(interjectionResultTimer.current);

    setShowInterjection(false);
    setInterjectionOptions([]);
    setInterjectionResult({ playerText: option.text, reaction: option.reaction });

    const eFocus = option.effects.focus ?? 0;
    const eBoredom = option.effects.boredom ?? 0;
    const eMorale = option.effects.morale ?? 0;
    if (eFocus) {
      const curFocus = useGameStore.getState().focusBar;
      useGameStore.getState().setFocusBar(Math.max(0, Math.min(100, curFocus + eFocus)));
    }
    if (eBoredom) setBoredom((prev) => Math.max(0, Math.min(100, prev + eBoredom)));
    if (eMorale) {
      const store = useGameStore.getState();
      store.updateMetrics({ morale: Math.max(0, Math.min(100, store.morale + eMorale)) });
    }

    if (option.tone === "skeptical") {
      const allFacts = useGameStore.getState().meetingFacts;
      const unretained = allFacts.find((f) => !f.retained);
      if (unretained) {
        retainFact(unretained.id);
        addToKnowledge(unretained.text);
        setRetainedCount((c) => c + 1);
      }
    }

    interjectionResultTimer.current = setTimeout(() => {
      setInterjectionResult(null);
      interjectionActiveRef.current = false;
    }, 2500);
  }, [retainFact, addToKnowledge]);

  const useDistraction = useCallback((action: DistractionAction) => {
    const now = Date.now();
    if (cooldownsRef.current[action.id] && cooldownsRef.current[action.id] > now) return;

    cooldownsRef.current = { ...cooldownsRef.current, [action.id]: now + action.cooldown };
    setCooldownsTick((t) => t + 1);

    setBoredom((prev) => Math.max(0, prev - action.boredomRelief));

    const text = action.flavorTexts[Math.floor(Math.random() * action.flavorTexts.length)];
    if (flavorTimeout.current) clearTimeout(flavorTimeout.current);
    setFlavorText(text);
    flavorTimeout.current = setTimeout(() => setFlavorText(null), 2500);
  }, []);

  const triggerQTE = useCallback(() => {
    const keys = ["F", "J", "K", "D", "S"];
    const key = keys[Math.floor(Math.random() * keys.length)];
    setQTEKey(key);
    setShowQTE(true);
    setQTESuccess(null);
    qteTimeout.current = setTimeout(() => { setShowQTE(false); setQTESuccess(false); }, 1000);
  }, []);

  useEffect(() => {
    if (phase !== "meeting") return;
    const interval = setInterval(() => {
      if (!showQTE && !showSummary && !showDaydream && !showMemoryMatch && !showTutorialOverlay && !aiLoading && !zonedOut && !showInterjection && !interjectionResult) {
        if (Math.random() < 0.12) {
          setShowDaydream(true);
          setTimeout(() => setShowDaydream(false), 2500);
        } else {
          triggerQTE();
        }
      }
    }, 1800);
    return () => clearInterval(interval);
  }, [phase, showQTE, showSummary, showDaydream, showMemoryMatch, triggerQTE, showTutorialOverlay, aiLoading, zonedOut, showInterjection, interjectionResult]);

  useEffect(() => {
    if (phase !== "meeting" || showQTE || showSummary || showMemoryMatch || showTutorialOverlay || showInterjection) return;
    if (interjectionResult) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") advanceScript();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  useEffect(() => {
    if (phase !== "meeting" || !showInterjection || interjectionOptions.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < interjectionOptions.length) {
        chooseInterjection(interjectionOptions[idx]);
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
        setTimeout(() => setQTESuccess(null), 600);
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
        setTimeout(() => setQTESuccess(null), 600);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  useEffect(() => {
    if (phase !== "meeting" || showSummary || showMemoryMatch || showTutorialOverlay || showQTE || showDaydream || zonedOut || showInterjection || interjectionResult) return;
    if (!normalizedLine || aiLoading) return;
    autoAdvanceTimer.current = setTimeout(() => {
      advanceScript();
    }, 1800);
    return () => { if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current); };
  }, [phase, scriptIndex, normalizedLine, aiLoading, showSummary, showMemoryMatch, showTutorialOverlay, showQTE, showDaydream, zonedOut, showInterjection, interjectionResult]);

  const advanceScript = () => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    if (showInterjection || interjectionResult) return;

    linesSinceInterjection.current += 1;

    if (linesSinceInterjection.current >= nextInterjectionAt.current && scriptIndex < (aiMode ? totalTurns - 2 : staticScript.length - 2)) {
      linesSinceInterjection.current = 0;
      nextInterjectionAt.current = 2 + Math.floor(Math.random() * 2);
      triggerInterjection();
      return;
    }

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
    setRetainedCount(0);
    setShowMemoryMatch(false);
    setAiLines([]);
    setBoredom(0);
    setZonedOut(false);
    setFlavorText(null);
    cooldownsRef.current = {};
    if (flavorTimeout.current) clearTimeout(flavorTimeout.current);
    if (zoneOutTimeout.current) clearTimeout(zoneOutTimeout.current);
    setShowInterjection(false);
    setInterjectionOptions([]);
    setInterjectionResult(null);
    linesSinceInterjection.current = 0;
    interjectionActiveRef.current = false;
    choiceCommittedRef.current = false;
    if (interjectionTimer.current) clearTimeout(interjectionTimer.current);
    if (interjectionResultTimer.current) clearTimeout(interjectionResultTimer.current);
  };

  if (phase !== "meeting") return null;

  if (showTutorialOverlay) {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.85)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
        <div style={{ background: "#2a2a1a", border: "1px solid #5a5a3a", borderRadius: 12, padding: 32, maxWidth: 450, textAlign: "center" }}>
          <h3 style={{ color: "#c8a878", fontSize: 18, marginBottom: 12 }}>Stakeholder Meeting</h3>
          <p style={{ color: "#aaa", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            These people talk fast. Keep up.
            <br /><br />
            Press the highlighted key when it flashes to lock in key facts as evidence.
            <br /><br />
            Every few lines, you'll get a chance to <span style={{ color: "#e8c878" }}>interject</span> — choose wisely. Agreeable keeps morale up, skeptical earns you evidence, and chaotic... well.
            <br /><br />
            Watch your <span style={{ color: "#cc8844" }}>Boredom meter</span> — if it fills up, you'll zone out and miss everything.
            Use the distraction buttons to stay sane.
          </p>
          <button onClick={() => setShowTutorialOverlay(false)} style={{ padding: "10px 32px", background: "#3a3a2a", border: "1px solid #5a5a3a", color: "#c8a878", borderRadius: 6, cursor: "pointer", fontSize: 14, fontFamily: "'Courier New', monospace" }}>
            Enter the Room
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
  const progressPct = ((scriptIndex + 1) / (aiMode ? totalTurns : staticScript.length)) * 100;
  const now = Date.now();

  const boredomColor = boredom > 75 ? "#cc3333" : boredom > 50 ? "#cc8833" : boredom > 25 ? "#ccaa33" : "#88aa44";

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", zIndex: 50, fontFamily: "'Courier New', monospace", pointerEvents: "none" }}>
      <div style={{ position: "fixed", top: 56, left: 0, right: 0, height: 2, background: "#1a1a2e", zIndex: 100 }}>
        <div style={{ width: `${progressPct}%`, height: "100%", background: "#c8a878", transition: "width 0.3s" }} />
      </div>

      <div style={{ position: "fixed", top: 66, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 16, pointerEvents: "auto" }}>
        <div style={{ color: "#888", fontSize: 12 }}>FOCUS</div>
        <div style={{ width: 140, height: 8, background: "#2a2a3e", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ width: `${focusBar}%`, height: "100%", background: focusBar > 50 ? "#4a8a4a" : focusBar > 25 ? "#8a8a2a" : "#8a3a3a", transition: "width 0.3s, background 0.5s" }} />
        </div>
        <div style={{ color: "#888", fontSize: 10 }}>{Math.round(focusBar)}%</div>

        <div style={{ width: 1, height: 16, background: "#333" }} />

        <div style={{ color: "#888", fontSize: 12 }}>BORED</div>
        <div style={{ width: 140, height: 8, background: "#2a2a3e", borderRadius: 4, overflow: "hidden", position: "relative" }}>
          <div style={{
            width: `${boredom}%`,
            height: "100%",
            background: boredomColor,
            transition: "width 0.2s, background 0.5s",
            ...(boredom > 80 ? { animation: "boredom-throb 0.5s ease-in-out infinite" } : {}),
          }} />
        </div>
        <div style={{ color: boredom > 75 ? "#cc4444" : "#888", fontSize: 10, fontWeight: boredom > 75 ? "bold" : "normal" }}>{Math.round(boredom)}%</div>

        <div style={{ color: "#666", fontSize: 10, marginLeft: 4 }}>
          Facts: {retainedCount}/{useGameStore.getState().meetingFacts.length}
        </div>
        {aiMode && (
          <div style={{ padding: "2px 8px", background: "#1a2a3a", borderRadius: 4, color: "#6a8aaa", fontSize: 9, textTransform: "uppercase", letterSpacing: 1 }}>
            AI
          </div>
        )}
      </div>

      <style>{`@keyframes boredom-throb { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }`}</style>

      <div style={{
        position: "fixed",
        top: 90,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        gap: 6,
        pointerEvents: "auto",
        flexWrap: "wrap",
        justifyContent: "center",
        maxWidth: 600,
      }}>
        {DISTRACTIONS.map((action) => {
          const cdExpiry = cooldownsRef.current[action.id];
          const onCooldown = cdExpiry ? cdExpiry > now : false;
          const cooldownRemaining = onCooldown && cdExpiry ? Math.ceil((cdExpiry - now) / 1000) : 0;
          return (
            <button
              key={action.id}
              onClick={() => useDistraction(action)}
              disabled={onCooldown || zonedOut}
              style={{
                padding: "4px 10px",
                background: onCooldown ? "#1a1a1a" : "#2a2a1a",
                border: `1px solid ${onCooldown ? "#333" : "#5a5a3a"}`,
                borderRadius: 4,
                cursor: onCooldown || zonedOut ? "not-allowed" : "pointer",
                fontSize: 10,
                fontFamily: "'Courier New', monospace",
                color: onCooldown ? "#555" : "#c8a878",
                opacity: onCooldown ? 0.5 : 1,
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
              title={`Reduces boredom by ${action.boredomRelief}%`}
            >
              {action.icon} {onCooldown ? `${cooldownRemaining}s` : action.label}
            </button>
          );
        })}
      </div>

      {zonedOut && <ZoneOutOverlay />}
      {flavorText && !zonedOut && !showInterjection && !interjectionResult && <FlavorTextPopup text={flavorText} />}

      {showInterjection && !zonedOut && (
        <div style={{
          position: "fixed",
          bottom: 120,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          pointerEvents: "auto",
          zIndex: 155,
          width: "min(90vw, 600px)",
          animation: "interjection-in 0.3s ease-out",
        }}>
          <div style={{ color: "#e8c878", fontSize: 11, textAlign: "center", letterSpacing: 2, marginBottom: 4, textTransform: "uppercase" }}>
            Your turn to speak
            <span style={{ color: "#aa8844", fontSize: 9, marginLeft: 8 }}>(1-2-3 or click)</span>
          </div>
          {interjectionOptions.map((opt, i) => {
            const toneColors = { agreeable: "#4a8a4a", skeptical: "#6a8acc", chaotic: "#cc6a4a" };
            const toneIcons = { agreeable: "\ud83d\ude42", skeptical: "\ud83e\udd28", chaotic: "\ud83e\udd2a" };
            return (
              <button
                key={i}
                onClick={() => chooseInterjection(opt)}
                style={{
                  padding: "10px 16px",
                  background: "rgba(20,20,35,0.95)",
                  border: `1px solid ${toneColors[opt.tone]}44`,
                  borderRadius: 8,
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "'Courier New', monospace",
                  color: "#ddd",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.borderColor = toneColors[opt.tone];
                  (e.target as HTMLElement).style.background = toneColors[opt.tone] + "22";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.borderColor = toneColors[opt.tone] + "44";
                  (e.target as HTMLElement).style.background = "rgba(20,20,35,0.95)";
                }}
              >
                <span style={{ fontSize: 10, color: toneColors[opt.tone], fontWeight: "bold", minWidth: 16 }}>[{i + 1}]</span>
                <span>{toneIcons[opt.tone]}</span>
                <span style={{ flex: 1 }}>"{opt.text}"</span>
              </button>
            );
          })}
          <div style={{ height: 3, background: "#2a2a3e", borderRadius: 2, overflow: "hidden", marginTop: 2 }}>
            <div style={{ height: "100%", background: "#cc8844", animation: "interjection-timer 4s linear forwards" }} />
          </div>
          <style>{`
            @keyframes interjection-in { from { opacity: 0; transform: translateX(-50%) translateY(12px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
            @keyframes interjection-timer { from { width: 100%; } to { width: 0%; } }
          `}</style>
        </div>
      )}

      {interjectionResult && !zonedOut && (
        <div style={{
          position: "fixed",
          bottom: 120,
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
          zIndex: 155,
          width: "min(90vw, 550px)",
          animation: "interjection-in 0.2s ease-out",
        }}>
          <div style={{
            background: "rgba(20,20,35,0.95)",
            borderRadius: 8,
            padding: 16,
            border: "1px solid #5a5a3a",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#c8a878" }} />
              <span style={{ color: "#c8a878", fontSize: 12, fontWeight: 600 }}>You</span>
            </div>
            <div style={{ color: "#ddd", fontSize: 14, marginBottom: 10 }}>"{interjectionResult.playerText}"</div>
            <div style={{ color: "#aa9966", fontSize: 12, fontStyle: "italic" }}>{interjectionResult.reaction}</div>
          </div>
        </div>
      )}

      {showQTE && !zonedOut && (
        <div style={{ position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
          <div style={{ color: "#ffaa44", fontSize: 12, marginBottom: 6, letterSpacing: 2 }}>CATCH THAT!</div>
          <div style={{ width: 70, height: 70, border: "3px solid #ffaa44", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, color: "#ffcc66", fontWeight: "bold", background: "rgba(255,170,68,0.1)", animation: "qte-pulse 0.4s ease-in-out infinite" }}>
            {qteKey}
          </div>
          <style>{`@keyframes qte-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
        </div>
      )}

      {showDaydream && !zonedOut && (
        <div style={{ position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
          <div style={{ color: "#88aaff", fontSize: 12, marginBottom: 6 }}>SNAP BACK!</div>
          <div style={{ color: "#6688cc", fontSize: 11, marginBottom: 8 }}>Press SPACE for a bonus fact</div>
          <div style={{ width: 70, height: 70, border: "3px solid #6688cc", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: "#88aaff", background: "rgba(100,130,200,0.1)" }}>
            &#9734;
          </div>
        </div>
      )}

      {qteSuccess !== null && !showDaydream && !zonedOut && (
        <div style={{ position: "fixed", top: "35%", left: "50%", transform: "translate(-50%, -50%)", fontSize: 20, color: qteSuccess ? "#5a5" : "#a55", fontWeight: "bold", pointerEvents: "none" }}>
          {qteSuccess ? "Noted!" : "Missed it..."}
        </div>
      )}

      <div style={{ width: "min(90vw, 700px)", marginBottom: 40, pointerEvents: "auto" }}>
        {isWaiting ? (
          <div style={{ background: "rgba(20,20,35,0.95)", borderRadius: 12, padding: 20, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px" }}>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: "50%", background: "#c8a878",
                    animation: `pulse 1s ease-in-out ${i * 0.15}s infinite`,
                  }} />
                ))}
              </div>
              <span style={{ color: "#888", fontSize: 11, fontStyle: "italic" }}>Someone's talking over someone...</span>
              <style>{`@keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }`}</style>
            </div>
          </div>
        ) : speaker && normalizedLine ? (
          <div style={{
            background: zonedOut ? "rgba(20,20,35,0.5)" : "rgba(20,20,35,0.95)",
            borderRadius: 12, padding: 20, border: "1px solid #333", boxShadow: "0 10px 40px rgba(0,0,0,0.5)", animation: "slide-in 0.2s ease-out",
            filter: zonedOut ? "blur(4px)" : "none",
            transition: "filter 0.5s, background 0.5s",
          }}>
            <style>{`@keyframes slide-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: speaker.color }} />
              <div style={{ color: speaker.color, fontSize: 13, fontWeight: 600 }}>{speaker.name}</div>
              <div style={{ color: "#555", fontSize: 10 }}>{speaker.title}</div>
              {normalizedLine.factId && (
                <div style={{ marginLeft: "auto", padding: "2px 8px", background: "#3a2a1a", borderRadius: 4, color: "#c8a878", fontSize: 9, textTransform: "uppercase", letterSpacing: 1, animation: "qte-pulse 0.6s ease-in-out 3" }}>
                  Key Point
                </div>
              )}
            </div>
            <div style={{ color: "#ddd", fontSize: 15, lineHeight: 1.6, padding: "4px 22px" }}>
              "{normalizedLine.text}"
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
