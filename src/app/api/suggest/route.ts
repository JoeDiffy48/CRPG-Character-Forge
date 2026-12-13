import { getRuleset, RULESETS } from "@/data/rulesets";
import { aiErrorResponse, generate, readJson } from "@/lib/ai";
import { clampAbilities, rulesetBrief, suggestionSchema, SYSTEM_PROMPT } from "@/lib/builder";
import type { SystemId } from "@/lib/types";

interface Body {
  system: SystemId;
  /** Free-text idea from the player. */
  idea?: string;
  /** Answers from the quiz. */
  answers?: { question: string; answer: string }[];
  /** What the player has already filled in, if anything. */
  current?: Record<string, unknown>;
}

// Allow slow AI calls when deployed to serverless hosts.
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = await readJson<Body>(req);
  if (body instanceof Response) return body;
  if (!(body.system in RULESETS)) return Response.json({ error: "Unknown system" }, { status: 400 });
  if (!body.idea?.trim() && !body.answers?.length) {
    return Response.json({ error: "Describe your idea or answer the quiz first." }, { status: 400 });
  }

  const parts = [rulesetBrief(getRuleset(body.system)), ""];
  if (body.idea?.trim()) parts.push(`The player's character idea:\n${body.idea.trim()}`);
  if (body.answers?.length) {
    parts.push(
      "The player took a personality and playstyle quiz. Their answers:",
      ...body.answers.map((a) => `- ${a.question} -> ${a.answer}`),
    );
  }
  if (body.current && Object.keys(body.current).length) {
    parts.push(
      "The player already chose or wrote the following. Keep these unless they clash with the idea:",
      JSON.stringify(body.current),
    );
  }
  parts.push("", "Suggest one complete level 1 character build.");

  try {
    const suggestion = await generate({
      schema: suggestionSchema(body.system),
      system: SYSTEM_PROMPT,
      prompt: parts.join("\n"),
    });
    return Response.json({ suggestion: clampAbilities(body.system, suggestion) });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
