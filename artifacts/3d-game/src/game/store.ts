import { create } from "zustand";

export type GamePhase = "title" | "desk" | "meeting" | "interview" | "wrapup" | "gameover";

export type CandidateStatus = "new" | "qualified" | "rejected" | "interviewed" | "hired" | "blacklisted";

export interface Email {
  id: string;
  sender: string;
  subject: string;
  body: string;
  candidateId?: string;
  read: boolean;
  day: number;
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
}

export interface MeetingFact {
  id: string;
  text: string;
  category: "requirement" | "budget" | "timeline" | "culture";
  retained: boolean;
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

export interface GameState {
  phase: GamePhase;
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

  meetingFacts: MeetingFact[];
  focusBar: number;
  knowledgeInventory: string[];

  evidence: Evidence[];
  relationshipMeter: number;
  interviewDialogue: DialogueNode[];
  currentDialogueNodeId: string | null;
  interviewOutcome: string | null;
  objectionCooldown: number;
  interruptionsUsed: number;

  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  transitioning: boolean;

  setPhase: (phase: GamePhase) => void;
  startGame: () => void;
  advanceDay: () => void;

  addEmail: (email: Email) => void;
  markEmailRead: (id: string) => void;
  setCandidateStatus: (id: string, status: CandidateStatus) => void;
  setCurrentCandidate: (id: string | null) => void;

  setFocusBar: (value: number) => void;
  retainFact: (id: string) => void;
  addToKnowledge: (fact: string) => void;

  addEvidence: (evidence: Evidence) => void;
  setRelationshipMeter: (value: number) => void;
  presentEvidence: (id: string) => void;
  setCurrentDialogueNode: (id: string | null) => void;
  setInterviewOutcome: (outcome: string | null) => void;
  useObjection: () => void;
  resetObjectionCooldown: () => void;

  setCameraPosition: (pos: [number, number, number]) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setTransitioning: (v: boolean) => void;

  updateMetrics: (updates: Partial<Pick<GameState, "employees" | "legalScore" | "morale" | "budget" | "hireQuality" | "hrViolations">>) => void;
  resetForNewDay: () => void;
}

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: "c1",
    name: "Jordan Marsh",
    role: "Senior Frontend Developer",
    skills: ["React", "TypeScript", "CSS", "Node.js"],
    salaryAsk: 145000,
    experience: 7,
    redFlags: [],
    hiddenScore: 85,
    status: "new",
    resumeHighlights: ["Led migration to React 18", "Built design system used by 40 devs", "MIT CS degree"],
  },
  {
    id: "c2",
    name: "Casey Rivers",
    role: "Backend Engineer",
    skills: ["Python", "Django", "PostgreSQL", "AWS"],
    salaryAsk: 130000,
    experience: 4,
    redFlags: ["gapInEmployment"],
    hiddenScore: 70,
    status: "new",
    resumeHighlights: ["Scaled API from 1K to 100K RPM", "Open source contributor", "2-year gap - 'traveling'"],
  },
  {
    id: "c3",
    name: "Taylor Banks",
    role: "Product Designer",
    skills: ["Figma", "User Research", "Prototyping"],
    salaryAsk: 120000,
    experience: 3,
    redFlags: ["overconfident", "badReferences"],
    hiddenScore: 45,
    status: "new",
    resumeHighlights: ["Portfolio of 'revolutionary' designs", "Self-described '10x designer'", "3 jobs in 2 years"],
  },
  {
    id: "c4",
    name: "Morgan Chase",
    role: "DevOps Engineer",
    skills: ["Kubernetes", "Terraform", "CI/CD", "Linux"],
    salaryAsk: 155000,
    experience: 9,
    redFlags: [],
    hiddenScore: 90,
    status: "new",
    resumeHighlights: ["Reduced deploy time by 80%", "Zero-downtime migration expert", "AWS Solutions Architect cert"],
  },
  {
    id: "c5",
    name: "Alex Quinn",
    role: "Junior Developer",
    skills: ["JavaScript", "HTML", "CSS"],
    salaryAsk: 75000,
    experience: 1,
    redFlags: ["lacksExperience"],
    hiddenScore: 60,
    status: "new",
    resumeHighlights: ["Bootcamp graduate", "Built 3 personal projects", "Eager and coachable"],
  },
];

const INITIAL_EMAILS: Email[] = [
  {
    id: "e1",
    sender: "HR Department",
    subject: "Welcome to Quiet Valley Tech!",
    body: "Welcome to your first day as Head of Talent Acquisition. Your mission: grow our team from 12 to 200 employees. Check the job board to post your first opening. Good luck - the CEO is watching.",
    read: false,
    day: 1,
  },
  {
    id: "e2",
    sender: "CEO - Dana Whitfield",
    subject: "Urgent: We need a Senior Frontend Dev",
    body: "The product team is drowning. We need a Senior Frontend Developer ASAP. Budget is flexible but don't go crazy. Post it today.",
    read: false,
    day: 1,
    candidateId: undefined,
  },
  {
    id: "e3",
    sender: "LinkedIn Notifications",
    subject: "5 new applicants for your job post",
    body: "Great news! Your 'Senior Frontend Developer' post has attracted 5 applicants. Review their profiles in the candidate pipeline.",
    read: false,
    day: 1,
  },
];

const MEETING_FACTS: MeetingFact[] = [
  { id: "mf1", text: "We need someone who can lead the React migration", category: "requirement", retained: false },
  { id: "mf2", text: "Budget for this role is $130K-$150K", category: "budget", retained: false },
  { id: "mf3", text: "They must start within 3 weeks", category: "timeline", retained: false },
  { id: "mf4", text: "Team prefers collaborative over lone-wolf types", category: "culture", retained: false },
  { id: "mf5", text: "TypeScript experience is a must-have", category: "requirement", retained: false },
  { id: "mf6", text: "No budget for relocation assistance", category: "budget", retained: false },
];

export const useGameStore = create<GameState>((set, get) => ({
  phase: "title",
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

  meetingFacts: [],
  focusBar: 100,
  knowledgeInventory: [],

  evidence: [],
  relationshipMeter: 50,
  interviewDialogue: [],
  currentDialogueNodeId: null,
  interviewOutcome: null,
  objectionCooldown: 0,
  interruptionsUsed: 0,

  cameraPosition: [0, 5, 10],
  cameraTarget: [0, 0, 0],
  transitioning: false,

  setPhase: (phase) => set({ phase }),
  startGame: () =>
    set({
      phase: "desk",
      week: 1,
      day: 1,
      employees: 12,
      legalScore: 100,
      morale: 75,
      budget: 500000,
      hireQuality: 0,
      hrViolations: 0,
      emails: [...INITIAL_EMAILS],
      candidates: [...INITIAL_CANDIDATES.map((c) => ({ ...c }))],
      meetingFacts: [...MEETING_FACTS.map((f) => ({ ...f }))],
      focusBar: 100,
      knowledgeInventory: [],
      evidence: [],
      relationshipMeter: 50,
      interviewDialogue: [],
      currentDialogueNodeId: null,
      interviewOutcome: null,
      objectionCooldown: 0,
      interruptionsUsed: 0,
    }),
  advanceDay: () => {
    const { day, week } = get();
    if (day >= 5) {
      set({ day: 1, week: week + 1 });
    } else {
      set({ day: day + 1 });
    }
  },

  addEmail: (email) => set((s) => ({ emails: [...s.emails, email] })),
  markEmailRead: (id) =>
    set((s) => ({
      emails: s.emails.map((e) => (e.id === id ? { ...e, read: true } : e)),
    })),
  setCandidateStatus: (id, status) =>
    set((s) => ({
      candidates: s.candidates.map((c) => (c.id === id ? { ...c, status } : c)),
    })),
  setCurrentCandidate: (id) => set({ currentCandidateId: id }),

  setFocusBar: (value) => set({ focusBar: Math.max(0, Math.min(100, value)) }),
  retainFact: (id) =>
    set((s) => ({
      meetingFacts: s.meetingFacts.map((f) => (f.id === id ? { ...f, retained: true } : f)),
    })),
  addToKnowledge: (fact) =>
    set((s) => ({
      knowledgeInventory: [...s.knowledgeInventory, fact],
    })),

  addEvidence: (evidence) => set((s) => ({ evidence: [...s.evidence, evidence] })),
  setRelationshipMeter: (value) => set({ relationshipMeter: Math.max(0, Math.min(100, value)) }),
  presentEvidence: (id) =>
    set((s) => ({
      evidence: s.evidence.map((e) => (e.id === id ? { ...e, presented: true } : e)),
    })),
  setCurrentDialogueNode: (id) => set({ currentDialogueNodeId: id }),
  setInterviewOutcome: (outcome) => set({ interviewOutcome: outcome }),
  useObjection: () => set({ objectionCooldown: 100, interruptionsUsed: get().interruptionsUsed + 1 }),
  resetObjectionCooldown: () => set({ objectionCooldown: 0 }),

  setCameraPosition: (pos) => set({ cameraPosition: pos }),
  setCameraTarget: (target) => set({ cameraTarget: target }),
  setTransitioning: (v) => set({ transitioning: v }),

  updateMetrics: (updates) => set((s) => ({ ...s, ...updates })),
  resetForNewDay: () => {
    const retained = get().meetingFacts.filter((f) => f.retained);
    const newEvidence: Evidence[] = retained.map((f) => ({
      id: `ev-${f.id}`,
      label: f.text,
      description: `From meeting: ${f.text}`,
      source: "meeting",
      presented: false,
    }));
    set({
      focusBar: 100,
      evidence: newEvidence,
      relationshipMeter: 50,
      interviewOutcome: null,
      objectionCooldown: 0,
      interruptionsUsed: 0,
    });
  },
}));
