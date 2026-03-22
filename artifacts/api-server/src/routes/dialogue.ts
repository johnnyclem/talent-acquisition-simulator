import { Router } from "express";
import OpenAI from "openai";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const connectors = new ReplitConnectors();

interface CharacterProfile {
  name: string;
  title: string;
  personality: string;
  speechStyle: string;
  voiceId: string;
}

const STAKEHOLDER_PROFILES: Record<string, CharacterProfile> = {
  "Dana Whitfield": {
    name: "Dana Whitfield",
    title: "CEO",
    personality: "Assertive, strategic, bottom-line focused. Cares about growth metrics and board optics. Occasionally drops dry humor. Impatient with excuses but rewards initiative.",
    speechStyle: "Direct, clipped sentences. Uses business jargon naturally. Occasionally references board meetings and investor expectations.",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
  },
  "Marcus Chen": {
    name: "Marcus Chen",
    title: "VP Engineering",
    personality: "Technical, skeptical, quality-obsessed. Protective of his engineering team. Dislikes rushed hires. Respects competence above all.",
    speechStyle: "Precise, technical vocabulary. Asks probing follow-up questions. Occasionally sighs when discussing non-technical topics.",
    voiceId: "29vD33N1CtxCmqQRPOHJ",
  },
  "Priya Sharma": {
    name: "Priya Sharma",
    title: "Head of Product",
    personality: "Empathetic, user-focused, collaborative. Bridges engineering and business. Values emotional intelligence and culture fit. Champions diversity.",
    speechStyle: "Warm, inclusive language. Uses 'we' often. References user stories and product roadmap. Occasionally gets passionate about design.",
    voiceId: "EXAVITQu4vr4xnSDxMaL",
  },
};

function buildCandidatePersonality(candidate: any): string {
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

router.post("/dialogue/generate-interview", async (req, res) => {
  try {
    const { candidate, conversationHistory, evidence, gameState, playerChoice } = req.body;

    if (!candidate) {
      res.status(400).json({ error: "candidate is required" });
      return;
    }

    const candidatePersonality = buildCandidatePersonality(candidate);

    const evidenceList = (evidence || [])
      .map((e: any) => `- ${e.label} (from ${e.source})`)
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

    const messages: any[] = [{ role: "system", content: systemPrompt }];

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

    const parsed = JSON.parse(content);
    res.json(parsed);
  } catch (error: any) {
    console.error("Dialogue generation error:", error.message);
    res.status(500).json({ error: "Failed to generate dialogue", details: error.message });
  }
});

router.post("/dialogue/generate-meeting", async (req, res) => {
  try {
    const { speakers, gameState, turnIndex, totalTurns, previousLines } = req.body;

    const speakerProfiles = (speakers || Object.values(STAKEHOLDER_PROFILES))
      .map((s: any) => {
        const profile = STAKEHOLDER_PROFILES[s.name] || s;
        return `${profile.name} (${profile.title}): ${profile.personality} Speech style: ${profile.speechStyle}`;
      })
      .join("\n\n");

    const systemPrompt = `You are an AI game master for "Talent Acquisition Simulator." Generate a single line of meeting dialogue.

MEETING PARTICIPANTS:
${speakerProfiles}

GAME STATE:
- Week ${gameState?.week || 1} of 12
- Company: Quiet Valley Tech (${gameState?.employees || 12} employees, target 200)
- Budget: $${(gameState?.budget || 500000).toLocaleString()}
- Morale: ${gameState?.morale || 75}%
- Current hiring priorities based on week

This is line ${(turnIndex || 0) + 1} of approximately ${totalTurns || 8} in the meeting.

Return a JSON object:
{
  "speakerIndex": 0-2 (index of who speaks),
  "text": "The dialogue line (1-2 sentences, in character)",
  "factId": null or a unique fact ID like "mf-ai-1",
  "fact": null or { "text": "The key hiring fact", "category": "requirement|budget|timeline|culture" }
}

RULES:
- About 60-75% of lines should contain a key fact (factId + fact object)
- Facts should be specific hiring requirements, budget constraints, timeline pressures, or culture expectations
- Vary speakers naturally. The CEO tends to talk about budget and strategy. The VP Engineering talks about technical requirements. Head of Product talks about team culture and user needs.
- Non-fact lines should be small talk, jokes, or transitions
- Keep it natural and in-character
- ${turnIndex === 0 ? "This is the opening line - set the meeting topic." : ""}
- ${(turnIndex || 0) >= (totalTurns || 8) - 1 ? "This is the last line - wrap up with something light or humorous." : ""}`;

    const messages: any[] = [{ role: "system", content: systemPrompt }];

    if (previousLines && previousLines.length > 0) {
      const context = previousLines
        .map((l: any) => `${l.speakerName}: "${l.text}"`)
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

    const parsed = JSON.parse(content);
    res.json(parsed);
  } catch (error: any) {
    console.error("Meeting dialogue generation error:", error.message);
    res.status(500).json({ error: "Failed to generate meeting dialogue", details: error.message });
  }
});

const ttsCache = new Map<string, Buffer>();

router.post("/dialogue/tts", async (req, res) => {
  try {
    const { text, voiceId } = req.body;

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

    const response = await connectors.proxy("elevenlabs", `/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
  } catch (error: any) {
    console.error("TTS error:", error.message);
    res.status(500).json({ error: "TTS generation failed", details: error.message });
  }
});

router.get("/dialogue/voices", async (_req, res) => {
  try {
    const response = await connectors.proxy("elevenlabs", "/v1/voices", {
      method: "GET",
    });

    if (!response.ok) {
      res.status(response.status).json({ error: "Failed to fetch voices" });
      return;
    }

    const data = await response.json();
    const voices = (data as any).voices?.map((v: any) => ({
      voiceId: v.voice_id,
      name: v.name,
      category: v.category,
    })) || [];

    res.json({ voices });
  } catch (error: any) {
    console.error("Voices fetch error:", error.message);
    res.status(500).json({ error: "Failed to fetch voices" });
  }
});

export default router;
