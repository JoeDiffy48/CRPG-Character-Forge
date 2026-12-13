import { getRuleset, RULESETS } from "@/data/rulesets";
import { aiErrorResponse, generate, readJson } from "@/lib/ai";
import { quizSchema, SYSTEM_PROMPT } from "@/lib/builder";
import type { SystemId } from "@/lib/types";

// Allow slow AI calls when deployed to serverless hosts.
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = await readJson<{ system: SystemId; theme?: string }>(req);
  if (body instanceof Response) return body;
  const { system, theme } = body;
  if (!(system in RULESETS)) return Response.json({ error: "Unknown system" }, { status: 400 });
  const rules = getRuleset(system);

  const prompt = [
    `Write a six-question quiz that will help pick a ${rules.lineageLabel.toLowerCase()}, class, and background for a new ${rules.name} character.`,
    "Ask about personality, values, how they like to solve problems, and how they want to play at the table. Mix everyday and fantasy scenarios.",
    "Do not name any classes, species, or ancestries in the questions or answers, and avoid rules jargon.",
    "Each question has exactly four short, distinct answers.",
    theme?.trim() ? `Flavor the scenarios with this theme from the player: ${theme.trim()}` : "",
  ].join("\n");

  try {
    const quiz = await generate({ schema: quizSchema, system: SYSTEM_PROMPT, prompt, effort: "low" });
    return Response.json({ quiz });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
