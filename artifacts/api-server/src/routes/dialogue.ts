import { Router } from "express";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import OpenAI from "openai";
const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";

interface CharacterProfile {
  name: string;
  title: string;
  personality: string;
  speechStyle: string;
  voiceId: string;
}

interface CandidateInput {
  id: string;
  name: string;
  role: string;
  skills: string[];
  salaryAsk: number;
  experience: number;
  redFlags: string[];
  hiddenScore: number;
  resumeHighlights: string[];
}

interface EvidenceInput {
  id: string;
  label: string;
  source: string;
}

interface GameStateInput {
  week?: number;
  day?: number;
  employees?: number;
  budget?: number;
  morale?: number;
  legalScore?: number;
}

interface PlayerChoiceInput {
  text: string;
  effect: string;
}

interface ConversationTurnInput {
  aiResponse: Record<string, unknown>;
  playerChoice?: PlayerChoiceInput;
}

interface SpeakerInput {
  name: string;
  title: string;
}

interface PreviousLineInput {
  speakerName: string;
  text: string;
}

interface VoiceInfo {
  voice_id: string;
  name: string;
  category: string;
}

interface VoicesResponse {
  voices?: VoiceInfo[];
}

const STAKEHOLDER_PROFILES: Record<string, CharacterProfile> = {
  "Dana Whitfield": {
    name: "Dana Whitfield",
    title: "CEO",
    personality: "A corporate blowhard who speaks entirely in buzzwords and TED Talk platitudes. Constantly references 'the board,' 'our burn rate,' and 'the Series C narrative.' Treats hiring like a war metaphor. Interrupts people mid-sentence to redirect to her agenda. Occasionally says something accidentally honest and terrifying.",
    speechStyle: "Machine-gun delivery. Never uses one word when twelve will do. Every sentence sounds like a LinkedIn post come to life. Drops phrases like 'net-net,' 'paradigm-adjacent,' 'move the needle on human capital.' Speaks like she's always five seconds from hanging up on a conference call.",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
  },
  "Marcus Chen": {
    name: "Marcus Chen",
    title: "VP Engineering",
    personality: "A tech elitist who treats every hiring conversation like a code review. Insufferably precise. Dismisses entire categories of humans with a wave of his hand. Has opinions about whiteboard interviews that border on religious conviction. Passive-aggressively undermines anyone who says 'culture fit.'",
    speechStyle: "Deadpan, clipped, withering. Uses technical metaphors for human situations ('that candidate is O(n²) at best'). Interrupts with 'Actually—' constantly. Everything is either 'non-trivial' or 'trivial and therefore pointless.' Occasionally mutters something devastating under his breath.",
    voiceId: "29vD33N1CtxCmqQRPOHJ",
  },
  "Priya Sharma": {
    name: "Priya Sharma",
    title: "Head of Product",
    personality: "A relentlessly positive corporate diplomat who weaponizes empathy. Wraps every demand in a compliment sandwich. Uses 'I feel like' to introduce stone-cold ultimatums. Constantly references 'the user' as if they're a deity. Has a vision board she's not embarrassed about. Will fight to the death over the word 'delightful.'",
    speechStyle: "Fast, upbeat, steamrolling positivity. Pivots from compliment to knife-twist in one breath. Uses phrases like 'love that energy,' 'let's unpack that,' 'from a human-centered lens.' Talks over people while saying 'I just want to build on what you said.' Will use finger quotes IRL.",
    voiceId: "EXAVITQu4vr4xnSDxMaL",
  },
};

function buildCandidatePersonality(candidate: CandidateInput): string {
  const expLabel = candidate.experience >= 7 ? "very experienced and confident" :
    candidate.experience >= 4 ? "moderately experienced" : "junior and eager to prove themselves";

  const flagDescriptions: Record<string, string> = {
    gapInEmployment: "has a gap in employment they're slightly defensive about",
    overconfident: "tends to overstate their abilities and dominate conversations",
    badReferences: "gets evasive when asked about previous employers",
    lacksExperience: "is clearly stretching their qualifications but very enthusiastic",
    jobHopper: "has changed jobs frequently and deflects questions about loyalty",
    salaryInflated: "has inflated salary expectations and resists negotiation",
    liedOnResume: "has embellished their resume and may slip up under pressure",
    poorCommunication: "struggles to articulate ideas clearly, uses lots of filler words",
    cultureMismatch: "has a very different work style that might clash with the team",
    ghostedPrevious: "left a previous employer without notice and is vague about why",
  };

  const flagTraits = candidate.redFlags
    .map((f: string) => flagDescriptions[f] || f)
    .join("; ");

  return `${candidate.name} is a ${candidate.role} candidate who is ${expLabel} (${candidate.experience} years). ` +
    `Skills: ${candidate.skills.join(", ")}. ` +
    `Asking salary: $${candidate.salaryAsk.toLocaleString()}. ` +
    `Resume highlights: ${candidate.resumeHighlights.join("; ")}. ` +
    (flagTraits ? `Hidden personality traits (reveal naturally, don't state directly): ${flagTraits}. ` : "") +
    `Hidden quality score: ${candidate.hiddenScore}/100 (don't reveal, but let it influence confidence level).`;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

router.post("/dialogue/generate-interview", async (req, res) => {
  try {
    const { candidate, conversationHistory, evidence, gameState, playerChoice } = req.body as {
      candidate?: CandidateInput;
      conversationHistory?: ConversationTurnInput[];
      evidence?: EvidenceInput[];
      gameState?: GameStateInput;
      playerChoice?: PlayerChoiceInput;
    };

    if (!candidate) {
      res.status(400).json({ error: "candidate is required" });
      return;
    }

    const candidatePersonality = buildCandidatePersonality(candidate);

    const evidenceList = (evidence || [])
      .map((e: EvidenceInput) => `- ${e.label} (from ${e.source})`)
      .join("\n");

    const systemPrompt = `You are an AI game master for "Talent Acquisition Simulator," a Phoenix Wright-style interview game. You control the candidate character in an interview scene.

CANDIDATE PROFILE:
${candidatePersonality}

GAME STATE:
- Week ${gameState?.week || 1}, Day ${gameState?.day || 1}
- Company: Quiet Valley Tech (${gameState?.employees || 12} employees, target 200)
- Budget: $${(gameState?.budget || 500000).toLocaleString()}
- Morale: ${gameState?.morale || 75}%
- Legal score: ${gameState?.legalScore || 100}%

AVAILABLE EVIDENCE (facts the player gathered from meetings):
${evidenceList || "None collected"}

YOUR TASK:
Generate the next dialogue turn. Return a JSON object with this exact structure:
{
  "candidateDialogue": "What the candidate says (1-3 sentences, in character)",
  "narration": "Brief scene description or null",
  "choices": [
    {
      "text": "Player's dialogue option (short, natural)",
      "effect": "positive|negative|neutral|objection",
      "responseText": "How the candidate responds to this choice (1-2 sentences)",
      "relationshipChange": number between -20 and +20,
      "inappropriateFlag": false,
      "evidenceRequired": null or "evidence-id-if-objection"
    }
  ],
  "isEnd": false,
  "suggestedFactId": null
}

RULES:
- Generate exactly 3-4 player choices per turn
- One choice should usually be an "objection" type if evidence is available (requires presenting evidence to challenge the candidate)
- At least one choice should risk being "negative" or "inappropriate" (testing if the player asks illegal/personal questions)
- If a choice asks about age, family, religion, health, marital status, or pregnancy, set inappropriateFlag: true
- Relationship changes: positive choices +5 to +15, neutral 0 to +3, negative -5 to -15, successful objection +10 to +20
- After 5-7 turns, set isEnd: true on the response
- Keep dialogue natural, not robotic. Characters have personality.
- For objection choices, set evidenceRequired to an evidence ID from the available evidence list`;

    const messages: ChatCompletionMessageParam[] = [{ role: "system", content: systemPrompt }];

    if (conversationHistory && conversationHistory.length > 0) {
      for (const turn of conversationHistory) {
        messages.push({ role: "assistant", content: JSON.stringify(turn.aiResponse) });
        if (turn.playerChoice) {
          messages.push({ role: "user", content: `Player chose: "${turn.playerChoice.text}" (effect: ${turn.playerChoice.effect})` });
        }
      }
    }

    if (playerChoice) {
      messages.push({ role: "user", content: `Player chose: "${playerChoice.text}" (effect: ${playerChoice.effect})` });
    } else {
      messages.push({ role: "user", content: "Start the interview. The candidate walks in." });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      response_format: { type: "json_object" },
      max_completion_tokens: 1024,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed: unknown = JSON.parse(content);
    res.json(parsed);
  } catch (error: unknown) {
    console.error("Dialogue generation error:", getErrorMessage(error));
    res.status(500).json({ error: "Failed to generate dialogue", details: getErrorMessage(error) });
  }
});

router.post("/dialogue/generate-meeting", async (req, res) => {
  try {
    const { speakers, gameState, turnIndex, totalTurns, previousLines } = req.body as {
      speakers?: SpeakerInput[];
      gameState?: GameStateInput;
      turnIndex?: number;
      totalTurns?: number;
      previousLines?: PreviousLineInput[];
    };

    const speakerProfiles = (speakers || Object.values(STAKEHOLDER_PROFILES))
      .map((s: SpeakerInput | CharacterProfile) => {
        const profile = STAKEHOLDER_PROFILES[s.name] || s;
        const personality = "personality" in profile ? profile.personality : "";
        const speechStyle = "speechStyle" in profile ? profile.speechStyle : "";
        return `${profile.name} (${profile.title}): ${personality} Speech style: ${speechStyle}`;
      })
      .join("\n\n");

    const systemPrompt = `You are a writer on an Aaron Sorkin show generating meeting dialogue for "Talent Acquisition Simulator." This is a COMEDY GAME — the meetings are fast, sharp, and absurd.

TONE: Walk-and-talk energy. Rapid-fire corporate blowhards who speak in overlapping jargon. Every line should make the player think "wait, what did they just say?" It's The West Wing meets Office Space. These people are INTENSE about hiring in a way that's both impressive and unhinged.

MEETING PARTICIPANTS:
${speakerProfiles}

GAME STATE:
- Week ${gameState?.week || 1} of 12
- Company: Quiet Valley Tech (${gameState?.employees || 12} employees, target 200)
- Budget: $${(gameState?.budget || 500000).toLocaleString()}
- Morale: ${gameState?.morale || 75}%

This is line ${(turnIndex || 0) + 1} of ${totalTurns || 8}. KEEP IT MOVING.

Return JSON:
{
  "speakerIndex": 0-2,
  "text": "One punchy line. MAX 2 sentences. Funny, sharp, in-character.",
  "factId": null or "mf-ai-${(turnIndex || 0) + 1}",
  "fact": null or { "text": "The actual hiring requirement buried in the jargon (stated plainly, 8-15 words)", "category": "requirement|budget|timeline|culture" }
}

WRITING RULES:
- BREVITY IS KING. One line, maybe two short sentences. Never three. These people talk FAST.
- About 60% of lines embed a real hiring fact inside corporate nonsense
- The fact.text should be the PLAIN ENGLISH version of what they actually mean (this is what the player retains as evidence)
- Characters should interrupt, redirect, one-up, and talk past each other
- Use specific absurd corporate jargon: "synergy debt," "talent pipeline velocity," "cultural load-bearing walls," "headcount runway"
- Dana treats everything like a board presentation. Marcus responds to everything with withering technical metaphors. Priya weaponizes positivity.
- ${turnIndex === 0 ? "OPENING: Someone barges in mid-thought, already ranting. No pleasantries." : ""}
- ${(turnIndex || 0) >= (totalTurns || 8) - 1 ? "CLOSER: End on something accidentally profound or hilariously tone-deaf." : ""}
- NO generic dialogue. Every line should be quotable. Think: lines people screenshot and share.`;

    const messages: ChatCompletionMessageParam[] = [{ role: "system", content: systemPrompt }];

    if (previousLines && previousLines.length > 0) {
      const context = previousLines
        .map((l: PreviousLineInput) => `${l.speakerName}: "${l.text}"`)
        .join("\n");
      messages.push({ role: "user", content: `Previous lines in this meeting:\n${context}\n\nGenerate the next line.` });
    } else {
      messages.push({ role: "user", content: "Generate the opening line of this meeting." });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      response_format: { type: "json_object" },
      max_completion_tokens: 512,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed: unknown = JSON.parse(content);
    res.json(parsed);
  } catch (error: unknown) {
    console.error("Meeting dialogue generation error:", getErrorMessage(error));
    res.status(500).json({ error: "Failed to generate meeting dialogue", details: getErrorMessage(error) });
  }
});

const ttsCache = new Map<string, Buffer>();

router.post("/dialogue/tts", async (req, res) => {
  try {
    const { text, voiceId } = req.body as { text?: string; voiceId?: string };

    if (!text || !voiceId) {
      res.status(400).json({ error: "text and voiceId are required" });
      return;
    }

    const cacheKey = `${voiceId}:${text.substring(0, 100)}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.set("Content-Type", "audio/mpeg");
      res.send(cached);
      return;
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.3,
          use_speaker_boost: true,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("ElevenLabs TTS error:", response.status, errorText);
      res.status(response.status).json({ error: "TTS generation failed", details: errorText });
      return;
    }

    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    if (ttsCache.size > 200) {
      const firstKey = ttsCache.keys().next().value;
      if (firstKey) ttsCache.delete(firstKey);
    }
    ttsCache.set(cacheKey, audioBuffer);

    res.set("Content-Type", "audio/mpeg");
    res.send(audioBuffer);
  } catch (error: unknown) {
    console.error("TTS error:", getErrorMessage(error));
    res.status(500).json({ error: "TTS generation failed", details: getErrorMessage(error) });
  }
});

router.get("/dialogue/voices", async (_req, res) => {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      method: "GET",
      headers: { "xi-api-key": ELEVENLABS_API_KEY },
    });

    if (!response.ok) {
      res.status(response.status).json({ error: "Failed to fetch voices" });
      return;
    }

    const data = (await response.json()) as VoicesResponse;
    const voices = (data.voices || []).map((v: VoiceInfo) => ({
      voiceId: v.voice_id,
      name: v.name,
      category: v.category,
    }));

    res.json({ voices });
  } catch (error: unknown) {
    console.error("Voices fetch error:", getErrorMessage(error));
    res.status(500).json({ error: "Failed to fetch voices" });
  }
});

export default router;
