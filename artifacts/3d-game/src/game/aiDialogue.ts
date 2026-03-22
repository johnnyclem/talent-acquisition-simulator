import type { Candidate, Evidence, DialogueChoice } from "./store";

const API_BASE = "/api";

export interface AIDialogueResponse {
  candidateDialogue: string;
  narration: string | null;
  choices: AIDialogueChoice[];
  isEnd: boolean;
  suggestedFactId: string | null;
}

export interface AIDialogueChoice {
  text: string;
  effect: "positive" | "negative" | "neutral" | "objection";
  responseText: string;
  relationshipChange: number;
  inappropriateFlag: boolean;
  evidenceRequired: string | null;
}

export interface ConversationTurn {
  aiResponse: AIDialogueResponse;
  playerChoice: AIDialogueChoice | null;
}

export interface AIMeetingLine {
  speakerIndex: number;
  text: string;
  factId: string | null;
  fact: { text: string; category: "requirement" | "budget" | "timeline" | "culture" } | null;
}

interface GameContext {
  week: number;
  day: number;
  employees: number;
  budget: number;
  morale: number;
  legalScore: number;
}

const CHARACTER_VOICE_MAP: Record<string, string> = {
  "Dana Whitfield": "21m00Tcm4TlvDq8ikWAM",
  "Marcus Chen": "29vD33N1CtxCmqQRPOHJ",
  "Priya Sharma": "EXAVITQu4vr4xnSDxMaL",
  narrator: "onwK4e9ZLuTAKqWW03F9",
};

const CANDIDATE_VOICES = [
  "pNInz6obpgDQGcFmaJgB",
  "21m00Tcm4TlvDq8ikWAM",
  "EXAVITQu4vr4xnSDxMaL",
  "29vD33N1CtxCmqQRPOHJ",
  "onwK4e9ZLuTAKqWW03F9",
];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = ((h << 5) - h + name.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function getVoiceId(speakerName: string): string {
  if (CHARACTER_VOICE_MAP[speakerName]) return CHARACTER_VOICE_MAP[speakerName];
  return CANDIDATE_VOICES[hashName(speakerName) % CANDIDATE_VOICES.length];
}

export async function generateInterviewDialogue(
  candidate: Candidate,
  conversationHistory: ConversationTurn[],
  evidence: Evidence[],
  gameState: GameContext,
  playerChoice?: AIDialogueChoice
): Promise<AIDialogueResponse> {
  const response = await fetch(`${API_BASE}/dialogue/generate-interview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidate: {
        id: candidate.id,
        name: candidate.name,
        role: candidate.role,
        skills: candidate.skills,
        salaryAsk: candidate.salaryAsk,
        experience: candidate.experience,
        redFlags: candidate.redFlags,
        hiddenScore: candidate.hiddenScore,
        resumeHighlights: candidate.resumeHighlights,
      },
      conversationHistory,
      evidence: evidence.map((e) => ({ id: e.id, label: e.label, source: e.source })),
      gameState,
      playerChoice,
    }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return await response.json();
}

export async function generateMeetingLine(
  speakers: { name: string; title: string }[],
  gameState: GameContext,
  turnIndex: number,
  totalTurns: number,
  previousLines: { speakerName: string; text: string }[]
): Promise<AIMeetingLine> {
  const response = await fetch(`${API_BASE}/dialogue/generate-meeting`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ speakers, gameState, turnIndex, totalTurns, previousLines }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return await response.json();
}

export function validateAIDialogueResponse(data: unknown): data is AIDialogueResponse {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.candidateDialogue !== "string") return false;
  if (!Array.isArray(obj.choices) || obj.choices.length === 0) return false;
  for (const choice of obj.choices) {
    if (!choice || typeof choice !== "object") return false;
    const c = choice as Record<string, unknown>;
    if (typeof c.text !== "string" || typeof c.responseText !== "string") return false;
    if (typeof c.relationshipChange !== "number") return false;
    const validEffects = ["positive", "negative", "neutral", "objection"];
    if (!validEffects.includes(c.effect as string)) return false;
  }
  if (typeof obj.isEnd !== "boolean") return false;
  return true;
}

export function validateAIMeetingLine(data: unknown): data is AIMeetingLine {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.speakerIndex !== "number") return false;
  if (typeof obj.text !== "string") return false;
  return true;
}

const audioCache = new Map<string, string>();

export async function generateTTS(text: string, voiceId: string): Promise<string | null> {
  const cacheKey = `${voiceId}:${text.substring(0, 80)}`;
  const cached = audioCache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${API_BASE}/dialogue/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceId }),
    });

    if (!response.ok) throw new Error(`TTS error: ${response.status}`);

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    if (audioCache.size > 100) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) {
        const oldUrl = audioCache.get(firstKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        audioCache.delete(firstKey);
      }
    }
    audioCache.set(cacheKey, url);
    return url;
  } catch (error) {
    console.error("TTS generation failed:", error);
    return null;
  }
}

let currentAudio: HTMLAudioElement | null = null;

export function playAudio(url: string, volume: number = 0.7): HTMLAudioElement | null {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    const audio = new Audio(url);
    audio.volume = volume;
    audio.play().catch(() => {});
    currentAudio = audio;
    return audio;
  } catch {
    return null;
  }
}

export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export async function speakLine(text: string, speakerName: string, volume: number): Promise<void> {
  if (volume <= 0) return;
  const voiceId = getVoiceId(speakerName);
  const url = await generateTTS(text, voiceId);
  if (url) playAudio(url, volume);
}

