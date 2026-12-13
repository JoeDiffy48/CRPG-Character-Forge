import { RULESETS } from "@/data/rulesets";
import { aiErrorResponse, generate, readJson } from "@/lib/ai";
import { PORTRAIT_STYLES, portraitPromptSchema, SYSTEM_PROMPT } from "@/lib/builder";
import { describeCharacter } from "@/lib/character";
import { generatePortrait, imageErrorResponse } from "@/lib/images";
import type { Character } from "@/lib/types";

interface Body {
  character: Character;
  style?: string;
  /** Use this prompt as-is instead of asking Claude to write one. */
  prompt?: string;
}

// Allow slow AI calls when deployed to serverless hosts.
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = await readJson<Body>(req);
  if (body instanceof Response) return body;
  const { character, style, prompt: givenPrompt } = body;
  if (!character || !(character.system in RULESETS)) {
    return Response.json({ error: "Missing or invalid character" }, { status: 400 });
  }

  try {
    let prompt = givenPrompt?.trim();
    if (!prompt) {
      const styleText = PORTRAIT_STYLES[style ?? ""] ?? PORTRAIT_STYLES.painterly;
      const written = await generate({
        schema: portraitPromptSchema,
        system: SYSTEM_PROMPT,
        effort: "low",
        prompt: [
          "Write an image-generation prompt for a portrait of this tabletop RPG character.",
          "",
          describeCharacter(character),
          character.originStory ? `\nOrigin story (for mood and background details):\n${character.originStory.slice(0, 2000)}` : "",
          "",
          `Art style: ${styleText}.`,
          "Guidelines: head-and-shoulders to waist-up portrait in a vertical frame; describe face, build, hair, clothing, armor and gear that fit the class; an expression that fits the personality; a simple background that hints at their origin.",
          "Do not name real artists, studios, franchises, or copyrighted characters. No text, letters, or watermarks in the image.",
        ].join("\n"),
      });
      prompt = written.prompt;
    }
    const bytes = await generatePortrait(prompt);
    // The browser stores the image itself, so the server keeps nothing.
    return Response.json({ image: `data:image/webp;base64,${bytes.toString("base64")}`, prompt });
  } catch (error) {
    return imageErrorResponse(error) ?? aiErrorResponse(error);
  }
}
