import { RULESETS } from "@/data/rulesets";
import { aiErrorResponse, generate, readJson } from "@/lib/ai";
import { dossierSchema, SYSTEM_PROMPT } from "@/lib/builder";
import { describeCharacter } from "@/lib/character";
import type { Character } from "@/lib/types";

// Allow slow AI calls when deployed to serverless hosts.
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = await readJson<{ character: Character }>(req);
  if (body instanceof Response) return body;
  const { character } = body;
  if (!character || !(character.system in RULESETS)) {
    return Response.json({ error: "Missing or invalid character" }, { status: 400 });
  }
  if (!character.classId && !character.lineageId) {
    return Response.json({ error: "Pick at least a class or a race first." }, { status: 400 });
  }

  const prompt = [
    "Write an origin story and a two-part dossier for this tabletop RPG character.",
    "",
    describeCharacter(character),
    "",
    character.storyDirection?.trim()
      ? `The player's direction for the story (follow it closely):\n${character.storyDirection.trim()}`
      : "The player gave no direction, so choose a fresh, grounded take that fits the build.",
    "",
    "Guidelines:",
    "- The story explains how they gained their class abilities and why they became an adventurer, and leaves threads open for the DM.",
    "- Use original place and NPC names. Keep it setting-neutral so the DM can drop it into any world.",
    "- The player section only holds what the character knows. Put hidden truths, twists, and anything the character is unaware of in the DM section.",
    "- Give three to five entries for each list, and two to four NPCs.",
  ].join("\n");

  try {
    const dossier = await generate({ schema: dossierSchema, system: SYSTEM_PROMPT, prompt });
    return Response.json({ dossier });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
