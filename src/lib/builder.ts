import "server-only";
import { z } from "zod";
import { getRuleset } from "@/data/rulesets";
import { ABILITY_KEYS, type Ruleset, type SystemId } from "./types";

const asEnum = (ids: string[]) => z.enum(ids as [string, ...string[]]);

/** The options for one game system, written out for the model. */
export function rulesetBrief(rules: Ruleset): string {
  const lines = [
    `Game system: ${rules.name}.`,
    `${rules.lineageLabel} options (id: name - summary):`,
    ...rules.lineages.map(
      (l) =>
        `- ${l.id}: ${l.name} - ${l.summary}` +
        (l.heritages ? ` Heritages: ${l.heritages.map((h) => `${h.id} (${h.name})`).join(", ")}.` : ""),
    ),
    `- custom: a homebrew ${rules.lineageLabel.toLowerCase()} you invent (describe it in customLineage).`,
  ];
  if (rules.versatileHeritages) {
    lines.push(
      `Versatile heritages usable with any ancestry: ${rules.versatileHeritages.map((h) => `${h.id} (${h.name})`).join(", ")}.`,
    );
  }
  lines.push(
    "Class options (id: name - key abilities - summary):",
    ...rules.classes.map((k) => `- ${k.id}: ${k.name} - ${k.keyAbilities.join("/")} - ${k.summary}`),
    "Background options (id: name):",
    ...rules.backgrounds.map(
      (b) => `- ${b.id}: ${b.name}${b.abilityOptions ? ` (can raise ${b.abilityOptions.join(", ")})` : ""}`,
    ),
  );
  lines.push(
    rules.abilityMode === "score"
      ? "Abilities are 5e scores. Assign the standard array 15, 14, 13, 12, 10, 8 (each once), putting high scores in the class's key abilities, then add the background bonus: +2 to one and +1 to another of the background's listed abilities. No score may exceed 17."
      : "Abilities are PF2e attribute modifiers at level 1, from -1 to +4. Start at +0, apply ancestry boosts and flaws, background boosts, class key attribute boost, and four free boosts. The class key attribute should be +4 (or +3 if the concept calls for spreading boosts).",
  );
  return lines.join("\n");
}

export function suggestionSchema(system: SystemId) {
  const rules = getRuleset(system);
  const heritageIds = [
    "",
    ...rules.lineages.flatMap((l) => l.heritages?.map((h) => h.id) ?? []),
    ...(rules.versatileHeritages?.map((h) => h.id) ?? []),
  ];
  return z.object({
    name: z.string().describe("A fitting character name"),
    alternateNames: z.array(z.string()).describe("Three other name ideas"),
    lineageId: asEnum([...rules.lineages.map((l) => l.id), "custom"]),
    customLineage: z.string().describe("Only when lineageId is custom; otherwise empty"),
    heritageId: asEnum(heritageIds).describe(
      system === "pf2e" ? "A heritage that matches the chosen ancestry, or a versatile heritage" : "Always empty for this system",
    ),
    classId: asEnum(rules.classes.map((k) => k.id)),
    subclass: z.string().describe("A subclass/specialization that fits, by its common name"),
    backgroundId: asEnum(rules.backgrounds.map((b) => b.id)),
    abilities: z.object(Object.fromEntries(ABILITY_KEYS.map((k) => [k, z.number().int()])) as Record<
      (typeof ABILITY_KEYS)[number],
      z.ZodNumber
    >),
    alignment: z.string().describe(system === "pf2e" ? "Short edicts and anathema" : "Alignment, e.g. Chaotic Good"),
    appearance: z.string().describe("Two or three vivid sentences"),
    personality: z.string().describe("Two or three sentences: traits, ideals, flaws"),
    reasoning: z.string().describe("Two or three sentences to the player on why this build fits them"),
  });
}

export type Suggestion = z.infer<ReturnType<typeof suggestionSchema>>;

/** Keep model-chosen numbers inside the system's legal range. */
export function clampAbilities(system: SystemId, s: Suggestion): Suggestion {
  const [lo, hi] = getRuleset(system).abilityMode === "score" ? [3, 20] : [-1, 4];
  const abilities = { ...s.abilities };
  for (const k of ABILITY_KEYS) abilities[k] = Math.min(hi, Math.max(lo, Math.round(abilities[k])));
  const heritageOk =
    system !== "pf2e" ||
    s.heritageId === "" ||
    getRuleset(system).versatileHeritages?.some((h) => h.id === s.heritageId) ||
    getRuleset(system).lineages.find((l) => l.id === s.lineageId)?.heritages?.some((h) => h.id === s.heritageId);
  return { ...s, abilities, heritageId: heritageOk ? s.heritageId : "" };
}

export const quizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).describe("Exactly four short answer choices"),
    }),
  ),
});

export type Quiz = z.infer<typeof quizSchema>;

export const SYSTEM_PROMPT = `You are a character-creation guide for tabletop RPGs. You help players turn ideas into playable, rules-legal level 1 characters.
Only pick options from the lists you are given, using their exact ids. Favor builds that are fun to play and fit the player's concept over the strongest possible numbers.
Write in an evocative but plain style. Do not reference copyrighted settings, named characters, or published adventures.`;

export const dossierSchema = z.object({
  originStory: z.string().describe("The character's origin story in three to five paragraphs, separated by blank lines"),
  tagline: z.string().describe("A one-line hook that sums up the character"),
  player: z.object({
    summary: z.string().describe("Two or three sentences the player can read aloud to introduce the character"),
    ideals: z.array(z.string()),
    bonds: z.array(z.string()),
    flaws: z.array(z.string()),
    goals: z.array(z.string()).describe("Short- and long-term goals"),
    roleplayTips: z.array(z.string()).describe("Mannerisms, voice, catchphrases, and how they react under pressure"),
  }),
  dm: z.object({
    secrets: z.array(z.string()).describe("Things the character does not know or hides; DM eyes only"),
    plotHooks: z.array(z.string()).describe("Adventure hooks tied to the backstory"),
    npcs: z.array(
      z.object({
        name: z.string(),
        relationship: z.string().describe("e.g. mentor, rival, sibling, creditor"),
        description: z.string(),
      }),
    ),
    complications: z.array(z.string()).describe("Ways the past could come back to cause trouble"),
    mechanicsNotes: z.string().describe("Brief notes on how the build plays and what to watch for at the table"),
  }),
});

export type Dossier = z.infer<typeof dossierSchema>;

export const PORTRAIT_STYLES: Record<string, string> = {
  painterly: "Painterly fantasy illustration, rich color, dramatic lighting",
  ink: "Ink and watercolor illustration, loose linework, muted palette",
  gothic: "Dark oil painting, chiaroscuro lighting, moody and gothic",
  anime: "Anime-inspired cel-shaded illustration, clean lines, vibrant color",
  realistic: "Photorealistic cinematic portrait, shallow depth of field",
  pixel: "Detailed 32-bit pixel art portrait",
};

export const portraitPromptSchema = z.object({
  prompt: z.string().describe("The full image prompt, 80 to 160 words"),
});
