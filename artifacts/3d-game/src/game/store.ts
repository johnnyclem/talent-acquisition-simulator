import { create } from "zustand";

export type GamePhase = "title" | "desk" | "meeting" | "interview" | "wrapup" | "gameover" | "paused";

export type CandidateStatus = "new" | "qualified" | "rejected" | "interviewed" | "hired" | "blacklisted" | "archived";

export interface Perk {
  id: string;
  name: string;
  description: string;
  cost: number;
  unlocked: boolean;
  effect: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  icon: string;
}

export interface LegalEvent {
  id: string;
  title: string;
  description: string;
  choices: { text: string; legalChange: number; moraleChange: number; budgetChange: number }[];
  week: number;
}

export interface Email {
  id: string;
  sender: string;
  subject: string;
  body: string;
  candidateId?: string;
  read: boolean;
  day: number;
  replyOptions?: { text: string; effect: string }[];
  replied?: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  role: string;
  skills: string[];
  salaryAsk: number;
  experience: number;
  redFlags: string[];
  hiddenScore: number;
  status: CandidateStatus;
  resumeHighlights: string[];
  inappropriateFlags: number;
  appliedWeek: number;
}

export interface MeetingFact {
  id: string;
  text: string;
  category: "requirement" | "budget" | "timeline" | "culture";
  retained: boolean;
  speakerIndex: number;
}

export interface Evidence {
  id: string;
  label: string;
  description: string;
  source: "meeting" | "resume" | "email";
  presented: boolean;
}

export interface DialogueChoice {
  text: string;
  effect: "positive" | "negative" | "neutral" | "objection";
  evidenceRequired?: string;
  responseText: string;
  relationshipChange: number;
  inappropriateFlag?: boolean;
}

export interface DialogueNode {
  id: string;
  speaker: "player" | "candidate" | "narrator";
  text: string;
  choices?: DialogueChoice[];
  next?: string;
  isEnd?: boolean;
  outcome?: "perfect" | "good" | "bad" | "lawsuit";
}

export interface SaveData {
  week: number;
  day: number;
  employees: number;
  legalScore: number;
  morale: number;
  budget: number;
  hireQuality: number;
  hrViolations: number;
  candidates: Candidate[];
  perks: Perk[];
  achievements: Achievement[];
  newGamePlus: boolean;
  newGamePlusRuns: number;
}

export interface GameState {
  phase: GamePhase;
  previousPhase: GamePhase;
  week: number;
  day: number;
  totalWeeks: number;

  companyName: string;
  employees: number;
  targetEmployees: number;
  legalScore: number;
  morale: number;
  budget: number;
  hireQuality: number;
  hrViolations: number;

  emails: Email[];
  candidates: Candidate[];
  currentCandidateId: string | null;
  searchQuery: string;

  meetingFacts: MeetingFact[];
  focusBar: number;
  knowledgeInventory: string[];
  currentMeetingSetIndex: number;

  evidence: Evidence[];
  relationshipMeter: number;
  interviewDialogue: DialogueNode[];
  currentDialogueNodeId: string | null;
  interviewOutcome: string | null;
  objectionCooldown: number;
  interruptionsUsed: number;
  showSalaryNegotiation: boolean;
  negotiationOffer: number;
  interviewDebrief: { choices: string[]; outcome: string; rapport: number } | null;

  perks: Perk[];
  achievements: Achievement[];
  legalEvents: LegalEvent[];
  currentLegalEvent: LegalEvent | null;
  weeklyScores: number[];

  newGamePlus: boolean;
  newGamePlusRuns: number;

  showTutorial: boolean;
  tutorialStep: number;
  tutorialType: "desk" | "meeting" | "interview" | null;

  audioMuted: boolean;
  audioVolume: number;

  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  transitioning: boolean;
  screenFade: number;

  setAudioMuted: (muted: boolean) => void;
  setAudioVolume: (volume: number) => void;

  setPhase: (phase: GamePhase) => void;
  startGame: (newGamePlus?: boolean) => void;
  advanceDay: () => void;

  addEmail: (email: Email) => void;
  markEmailRead: (id: string) => void;
  replyToEmail: (id: string, replyIndex: number) => void;
  setCandidateStatus: (id: string, status: CandidateStatus) => void;
  setCurrentCandidate: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  addCandidates: (candidates: Candidate[]) => void;
  archiveCandidate: (id: string) => void;

  setFocusBar: (value: number) => void;
  retainFact: (id: string) => void;
  addToKnowledge: (fact: string) => void;
  setMeetingSet: (index: number) => void;

  addEvidence: (evidence: Evidence) => void;
  setRelationshipMeter: (value: number) => void;
  presentEvidence: (id: string) => void;
  setCurrentDialogueNode: (id: string | null) => void;
  setInterviewOutcome: (outcome: string | null) => void;
  useObjection: () => void;
  resetObjectionCooldown: () => void;
  setShowSalaryNegotiation: (show: boolean) => void;
  setNegotiationOffer: (offer: number) => void;
  setInterviewDebrief: (debrief: GameState["interviewDebrief"]) => void;
  addInappropriateFlag: (candidateId: string) => void;

  unlockPerk: (id: string) => void;
  unlockAchievement: (id: string) => void;
  setCurrentLegalEvent: (event: LegalEvent | null) => void;
  addWeeklyScore: (score: number) => void;

  setShowTutorial: (show: boolean) => void;
  setTutorialStep: (step: number) => void;
  setTutorialType: (type: GameState["tutorialType"]) => void;

  setCameraPosition: (pos: [number, number, number]) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setTransitioning: (v: boolean) => void;
  setScreenFade: (fade: number) => void;

  updateMetrics: (updates: Partial<Pick<GameState, "employees" | "legalScore" | "morale" | "budget" | "hireQuality" | "hrViolations">>) => void;
  resetForNewDay: () => void;
  saveGame: () => void;
  loadGame: () => boolean;
  hasSave: () => boolean;

  getPerkEffect: (effect: string) => boolean;
  getFilteredCandidates: () => Candidate[];
}

const INITIAL_PERKS: Perk[] = [
  { id: "p1", name: "Premium Coffee", description: "Coffee restores 50% focus instead of 30%", cost: 5000, unlocked: false, effect: "betterCoffee" },
  { id: "p2", name: "Legal Advisor", description: "HR violations reduce legal score by 5 instead of 10", cost: 15000, unlocked: false, effect: "legalAdvisor" },
  { id: "p3", name: "Speed Reader", description: "Start each day with 2 candidate resume evidence items", cost: 8000, unlocked: false, effect: "speedReader" },
  { id: "p4", name: "Networking Pro", description: "Job posts attract 1-2 extra candidates", cost: 10000, unlocked: false, effect: "networkingPro" },
  { id: "p5", name: "Meditation App", description: "Focus bar drains 25% slower in meetings", cost: 7000, unlocked: false, effect: "meditation" },
  { id: "p6", name: "Interview Coach", description: "Start interviews with +10 relationship meter", cost: 12000, unlocked: false, effect: "interviewCoach" },
  { id: "p7", name: "Salary Intel", description: "See candidate's minimum acceptable salary", cost: 9000, unlocked: false, effect: "salaryIntel" },
  { id: "p8", name: "HR Shield", description: "First HR violation each week is forgiven", cost: 20000, unlocked: false, effect: "hrShield" },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: "a1", name: "First Hire", description: "Hire your first employee", unlocked: false, icon: "+" },
  { id: "a2", name: "Stayed Awake All Week", description: "Retain all facts in every meeting for a week", unlocked: false, icon: "Z" },
  { id: "a3", name: "Perfect Interview", description: "End an interview with 90%+ rapport", unlocked: false, icon: "*" },
  { id: "a4", name: "Budget Hawk", description: "Hire someone for 20% under their asking salary", unlocked: false, icon: "$" },
  { id: "a5", name: "Clean Record", description: "Complete 4 weeks with zero HR violations", unlocked: false, icon: "#" },
  { id: "a6", name: "Full House", description: "Reach 100 employees", unlocked: false, icon: "!" },
  { id: "a7", name: "The Bowl Spilled", description: "Get a game over", unlocked: false, icon: "~" },
  { id: "a8", name: "Leave the Bowl Half-Full", description: "Win the game", unlocked: false, icon: "O" },
  { id: "a9", name: "Objection Sustained", description: "Successfully present evidence 10 times", unlocked: false, icon: "!" },
  { id: "a10", name: "Pipeline Master", description: "Have 20 candidates in your pipeline at once", unlocked: false, icon: "|" },
  { id: "a11", name: "Speed Demon", description: "Complete a day in under 3 minutes", unlocked: false, icon: ">" },
  { id: "a12", name: "New Game+ Champion", description: "Beat New Game+ mode", unlocked: false, icon: "+" },
];

const INITIAL_CANDIDATES: Candidate[] = [
  { id: "c1", name: "Jordan Marsh", role: "Senior Frontend Developer", skills: ["React", "TypeScript", "CSS", "Node.js"], salaryAsk: 145000, experience: 7, redFlags: [], hiddenScore: 85, status: "new", resumeHighlights: ["Led migration to React 18", "Built design system used by 40 devs", "MIT CS degree"], inappropriateFlags: 0, appliedWeek: 1 },
  { id: "c2", name: "Casey Rivers", role: "Backend Engineer", skills: ["Python", "Django", "PostgreSQL", "AWS"], salaryAsk: 130000, experience: 4, redFlags: ["gapInEmployment"], hiddenScore: 70, status: "new", resumeHighlights: ["Scaled API from 1K to 100K RPM", "Open source contributor", "2-year gap - 'traveling'"], inappropriateFlags: 0, appliedWeek: 1 },
  { id: "c3", name: "Taylor Banks", role: "Product Designer", skills: ["Figma", "User Research", "Prototyping"], salaryAsk: 120000, experience: 3, redFlags: ["overconfident", "badReferences"], hiddenScore: 45, status: "new", resumeHighlights: ["Portfolio of 'revolutionary' designs", "Self-described '10x designer'", "3 jobs in 2 years"], inappropriateFlags: 0, appliedWeek: 1 },
  { id: "c4", name: "Morgan Chase", role: "DevOps Engineer", skills: ["Kubernetes", "Terraform", "CI/CD", "Linux"], salaryAsk: 155000, experience: 9, redFlags: [], hiddenScore: 90, status: "new", resumeHighlights: ["Reduced deploy time by 80%", "Zero-downtime migration expert", "AWS Solutions Architect cert"], inappropriateFlags: 0, appliedWeek: 1 },
  { id: "c5", name: "Alex Quinn", role: "Junior Developer", skills: ["JavaScript", "HTML", "CSS"], salaryAsk: 75000, experience: 1, redFlags: ["lacksExperience"], hiddenScore: 60, status: "new", resumeHighlights: ["Bootcamp graduate", "Built 3 personal projects", "Eager and coachable"], inappropriateFlags: 0, appliedWeek: 1 },
];

const INITIAL_EMAILS: Email[] = [
  { id: "e1", sender: "HR Department", subject: "Welcome to Quiet Valley Tech!", body: "Welcome to your first day as Head of Talent Acquisition. Your mission: grow our team from 12 to 200 employees. Check the job board to post your first opening. Good luck - the CEO is watching.", read: false, day: 1 },
  { id: "e2", sender: "CEO - Dana Whitfield", subject: "Urgent: We need a Senior Frontend Dev", body: "The product team is drowning. We need a Senior Frontend Developer ASAP. Budget is flexible but don't go crazy. Post it today.", read: false, day: 1, replyOptions: [{ text: "On it, will post today!", effect: "morale+5" }, { text: "What's the exact budget?", effect: "neutral" }] },
  { id: "e3", sender: "LinkedIn Notifications", subject: "5 new applicants for your job post", body: "Great news! Your 'Senior Frontend Developer' post has attracted 5 applicants. Review their profiles in the candidate pipeline.", read: false, day: 1 },
];

const MEETING_FACTS: MeetingFact[] = [
  { id: "mf1", text: "We need someone who can lead the React migration", category: "requirement", retained: false, speakerIndex: 1 },
  { id: "mf2", text: "Budget for this role is $130K-$150K", category: "budget", retained: false, speakerIndex: 0 },
  { id: "mf3", text: "They must start within 3 weeks", category: "timeline", retained: false, speakerIndex: 1 },
  { id: "mf4", text: "Team prefers collaborative over lone-wolf types", category: "culture", retained: false, speakerIndex: 2 },
  { id: "mf5", text: "TypeScript experience is a must-have", category: "requirement", retained: false, speakerIndex: 2 },
  { id: "mf6", text: "No budget for relocation assistance", category: "budget", retained: false, speakerIndex: 0 },
];

export const useGameStore = create<GameState>((set, get) => ({
  phase: "title",
  previousPhase: "title",
  week: 1,
  day: 1,
  totalWeeks: 12,

  companyName: "Quiet Valley Tech",
  employees: 12,
  targetEmployees: 200,
  legalScore: 100,
  morale: 75,
  budget: 500000,
  hireQuality: 0,
  hrViolations: 0,

  emails: [],
  candidates: [],
  currentCandidateId: null,
  searchQuery: "",

  meetingFacts: [],
  focusBar: 100,
  knowledgeInventory: [],
  currentMeetingSetIndex: 0,

  evidence: [],
  relationshipMeter: 50,
  interviewDialogue: [],
  currentDialogueNodeId: null,
  interviewOutcome: null,
  objectionCooldown: 0,
  interruptionsUsed: 0,
  showSalaryNegotiation: false,
  negotiationOffer: 0,
  interviewDebrief: null,

  perks: [...INITIAL_PERKS.map((p) => ({ ...p }))],
  achievements: [...INITIAL_ACHIEVEMENTS.map((a) => ({ ...a }))],
  legalEvents: [],
  currentLegalEvent: null,
  weeklyScores: [],

  newGamePlus: false,
  newGamePlusRuns: 0,

  showTutorial: true,
  tutorialStep: 0,
  tutorialType: null,

  audioMuted: false,
  audioVolume: 0.7,

  cameraPosition: [0, 5, 10],
  cameraTarget: [0, 0, 0],
  transitioning: false,
  screenFade: 0,

  setAudioMuted: (muted) => set({ audioMuted: muted }),
  setAudioVolume: (volume) => set({ audioVolume: Math.max(0, Math.min(1, volume)) }),

  setPhase: (phase) => {
    const current = get().phase;
    if (phase === "paused") {
      set({ phase, previousPhase: current });
    } else {
      set({ phase, previousPhase: current });
    }
  },

  startGame: (newGamePlus = false) => {
    const prevState = get();
    const savedPerks = newGamePlus ? prevState.perks : INITIAL_PERKS.map((p) => ({ ...p }));
    const savedAchievements = newGamePlus ? prevState.achievements : INITIAL_ACHIEVEMENTS.map((a) => ({ ...a }));
    const ngpRuns = newGamePlus ? prevState.newGamePlusRuns + 1 : 0;

    set({
      phase: "desk",
      previousPhase: "title",
      week: 1,
      day: 1,
      employees: 12,
      legalScore: 100,
      morale: 75,
      budget: newGamePlus ? 400000 : 500000,
      hireQuality: 0,
      hrViolations: 0,
      emails: [...INITIAL_EMAILS.map((e) => ({ ...e }))],
      candidates: [...INITIAL_CANDIDATES.map((c) => ({ ...c, hiddenScore: newGamePlus ? c.hiddenScore - 10 : c.hiddenScore }))],
      meetingFacts: [...MEETING_FACTS.map((f) => ({ ...f }))],
      focusBar: 100,
      knowledgeInventory: [],
      currentMeetingSetIndex: 0,
      evidence: [],
      relationshipMeter: 50,
      interviewDialogue: [],
      currentDialogueNodeId: null,
      interviewOutcome: null,
      objectionCooldown: 0,
      interruptionsUsed: 0,
      showSalaryNegotiation: false,
      negotiationOffer: 0,
      interviewDebrief: null,
      perks: savedPerks,
      achievements: savedAchievements,
      legalEvents: [],
      currentLegalEvent: null,
      weeklyScores: [],
      newGamePlus,
      newGamePlusRuns: ngpRuns,
      showTutorial: !newGamePlus,
      tutorialStep: 0,
      tutorialType: "desk",
      searchQuery: "",
      screenFade: 0,
    });
  },

  advanceDay: () => {
    const { day, week, morale, employees } = get();
    const badHires = get().candidates.filter((c) => c.status === "hired" && c.hiddenScore < 50).length;
    const moralePenalty = badHires * 2;

    if (day >= 5) {
      set({ day: 1, week: week + 1, morale: Math.max(0, morale - moralePenalty) });
    } else {
      set({ day: day + 1, morale: Math.max(0, morale - moralePenalty * 0.2) });
    }
  },

  addEmail: (email) => set((s) => ({ emails: [...s.emails, email] })),
  markEmailRead: (id) => set((s) => ({ emails: s.emails.map((e) => (e.id === id ? { ...e, read: true } : e)) })),
  replyToEmail: (id, replyIndex) =>
    set((s) => {
      const email = s.emails.find((e) => e.id === id);
      if (!email?.replyOptions?.[replyIndex]) return s;
      const effect = email.replyOptions[replyIndex].effect;
      const updates: Partial<GameState> = { emails: s.emails.map((e) => (e.id === id ? { ...e, replied: true } : e)) };
      if (effect.startsWith("morale+")) updates.morale = s.morale + parseInt(effect.split("+")[1]);
      if (effect.startsWith("morale-")) updates.morale = s.morale - parseInt(effect.split("-")[1]);
      return updates as GameState;
    }),
  setCandidateStatus: (id, status) => set((s) => ({ candidates: s.candidates.map((c) => (c.id === id ? { ...c, status } : c)) })),
  setCurrentCandidate: (id) => set({ currentCandidateId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  addCandidates: (newCandidates) => set((s) => ({ candidates: [...s.candidates, ...newCandidates] })),
  archiveCandidate: (id) => set((s) => ({ candidates: s.candidates.map((c) => (c.id === id ? { ...c, status: "archived" as CandidateStatus } : c)) })),

  setFocusBar: (value) => set({ focusBar: Math.max(0, Math.min(100, value)) }),
  retainFact: (id) => set((s) => ({ meetingFacts: s.meetingFacts.map((f) => (f.id === id ? { ...f, retained: true } : f)) })),
  addToKnowledge: (fact) => set((s) => ({ knowledgeInventory: [...s.knowledgeInventory, fact] })),
  setMeetingSet: (index) => set({ currentMeetingSetIndex: index }),

  addEvidence: (evidence) => set((s) => ({ evidence: [...s.evidence, evidence] })),
  setRelationshipMeter: (value) => set({ relationshipMeter: Math.max(0, Math.min(100, value)) }),
  presentEvidence: (id) => set((s) => ({ evidence: s.evidence.map((e) => (e.id === id ? { ...e, presented: true } : e)) })),
  setCurrentDialogueNode: (id) => set({ currentDialogueNodeId: id }),
  setInterviewOutcome: (outcome) => set({ interviewOutcome: outcome }),
  useObjection: () => set({ objectionCooldown: 100, interruptionsUsed: get().interruptionsUsed + 1 }),
  resetObjectionCooldown: () => set({ objectionCooldown: 0 }),
  setShowSalaryNegotiation: (show) => set({ showSalaryNegotiation: show }),
  setNegotiationOffer: (offer) => set({ negotiationOffer: offer }),
  setInterviewDebrief: (debrief) => set({ interviewDebrief: debrief }),
  addInappropriateFlag: (candidateId) =>
    set((s) => ({
      candidates: s.candidates.map((c) => (c.id === candidateId ? { ...c, inappropriateFlags: c.inappropriateFlags + 1 } : c)),
    })),

  unlockPerk: (id) => {
    const { perks, budget } = get();
    const perk = perks.find((p) => p.id === id);
    if (!perk || perk.unlocked || budget < perk.cost) return;
    set({
      perks: perks.map((p) => (p.id === id ? { ...p, unlocked: true } : p)),
      budget: budget - perk.cost,
    });
  },
  unlockAchievement: (id) => {
    const { achievements } = get();
    if (achievements.find((a) => a.id === id)?.unlocked) return;
    set({ achievements: achievements.map((a) => (a.id === id ? { ...a, unlocked: true } : a)) });
  },
  setCurrentLegalEvent: (event) => set({ currentLegalEvent: event }),
  addWeeklyScore: (score) => set((s) => ({ weeklyScores: [...s.weeklyScores, score] })),

  setShowTutorial: (show) => set({ showTutorial: show }),
  setTutorialStep: (step) => set({ tutorialStep: step }),
  setTutorialType: (type) => set({ tutorialType: type }),

  setCameraPosition: (pos) => set({ cameraPosition: pos }),
  setCameraTarget: (target) => set({ cameraTarget: target }),
  setTransitioning: (v) => set({ transitioning: v }),
  setScreenFade: (fade) => set({ screenFade: fade }),

  updateMetrics: (updates) => set((s) => ({ ...s, ...updates })),

  resetForNewDay: () => {
    const state = get();
    const retained = state.meetingFacts.filter((f) => f.retained);
    const newEvidence: Evidence[] = retained.map((f) => ({
      id: `ev-${f.id}`,
      label: f.text,
      description: `From meeting: ${f.text}`,
      source: "meeting",
      presented: false,
    }));

    if (state.getPerkEffect("speedReader")) {
      const availableCandidates = state.candidates.filter((c) => c.status === "qualified" || c.status === "new");
      availableCandidates.slice(0, 2).forEach((c) => {
        c.resumeHighlights.forEach((h, i) => {
          newEvidence.push({
            id: `ev-resume-${c.id}-${i}`,
            label: h,
            description: `From ${c.name}'s resume`,
            source: "resume",
            presented: false,
          });
        });
      });
    }

    const startingRelationship = state.getPerkEffect("interviewCoach") ? 60 : 50;

    set({
      focusBar: 100,
      evidence: newEvidence,
      relationshipMeter: startingRelationship,
      interviewOutcome: null,
      objectionCooldown: 0,
      interruptionsUsed: 0,
      showSalaryNegotiation: false,
      negotiationOffer: 0,
      interviewDebrief: null,
    });
  },

  saveGame: () => {
    const s = get();
    const saveData: SaveData = {
      week: s.week,
      day: s.day,
      employees: s.employees,
      legalScore: s.legalScore,
      morale: s.morale,
      budget: s.budget,
      hireQuality: s.hireQuality,
      hrViolations: s.hrViolations,
      candidates: s.candidates,
      perks: s.perks,
      achievements: s.achievements,
      newGamePlus: s.newGamePlus,
      newGamePlusRuns: s.newGamePlusRuns,
    };
    try {
      localStorage.setItem("tas-save", JSON.stringify(saveData));
    } catch { /* ignore */ }
  },

  loadGame: () => {
    try {
      const raw = localStorage.getItem("tas-save");
      if (!raw) return false;
      const data: SaveData = JSON.parse(raw);
      set({
        phase: "desk",
        week: data.week,
        day: data.day,
        employees: data.employees,
        legalScore: data.legalScore,
        morale: data.morale,
        budget: data.budget,
        hireQuality: data.hireQuality,
        hrViolations: data.hrViolations,
        candidates: data.candidates,
        perks: data.perks,
        achievements: data.achievements,
        newGamePlus: data.newGamePlus,
        newGamePlusRuns: data.newGamePlusRuns,
        emails: [...INITIAL_EMAILS.map((e) => ({ ...e, read: true }))],
        meetingFacts: [...MEETING_FACTS.map((f) => ({ ...f }))],
        showTutorial: false,
      });
      return true;
    } catch {
      return false;
    }
  },

  hasSave: () => {
    try { return !!localStorage.getItem("tas-save"); } catch { return false; }
  },

  getPerkEffect: (effect) => {
    return get().perks.some((p) => p.unlocked && p.effect === effect);
  },

  getFilteredCandidates: () => {
    const { candidates, searchQuery } = get();
    const active = candidates.filter((c) => c.status !== "archived");
    if (!searchQuery.trim()) return active;
    const q = searchQuery.toLowerCase();
    return active.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
    );
  },
}));
