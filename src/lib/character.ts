import { getRuleset } from "@/data/rulesets";
import type { AbilityKey, Character, SystemId } from "./types";

export function newCharacter(system: SystemId): Character {
  const rules = getRuleset(system);
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    system,
    name: "",
    pronouns: "",
    level: 1,
    lineageId: "",
    customLineage: "",
    heritageId: "",
    classId: "",
    subclass: "",
    backgroundId: "",
    abilities: { ...rules.defaultAbilities },
    alignment: "",
    appearance: "",
    personality: "",
    notes: "",
    originStory: "",
    storyDirection: "",
    dossier: null,
    portraitUrl: "",
    createdAt: now,
    updatedAt: now,
  };
}

/** 5e ability modifier from a score. */
export function scoreModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/** The modifier for an ability, whichever way the system stores it. */
export function abilityModifier(c: Character, key: AbilityKey): number {
  const value = c.abilities[key];
  return getRuleset(c.system).abilityMode === "score" ? scoreModifier(value) : value;
}

export function lineageName(c: Character): string {
  if (c.lineageId === "custom") return c.customLineage || "Custom";
  return getRuleset(c.system).lineages.find((l) => l.id === c.lineageId)?.name ?? "";
}

export function className(c: Character): string {
  return getRuleset(c.system).classes.find((k) => k.id === c.classId)?.name ?? "";
}

/** Level 1 hit points, using the simple rules of each system. */
export function startingHitPoints(c: Character): number | null {
  const rules = getRuleset(c.system);
  const klass = rules.classes.find((k) => k.id === c.classId);
  if (!klass) return null;
  const con = abilityModifier(c, "con");
  if (rules.id === "dnd5e") {
    const die = klass.hitDie ?? 8;
    // Max die at level 1, then the fixed average for each level after.
    return Math.max(1, die + con + (c.level - 1) * (die / 2 + 1 + con));
  }
  const lineage = rules.lineages.find((l) => l.id === c.lineageId);
  const ancestryHp = lineage?.hp ?? 8;
  return ancestryHp + ((klass.hpPerLevel ?? 8) + con) * c.level;
}

export function backgroundName(c: Character): string {
  return getRuleset(c.system).backgrounds.find((b) => b.id === c.backgroundId)?.name ?? "";
}

export function heritageName(c: Character): string {
  const rules = getRuleset(c.system);
  const lineage = rules.lineages.find((l) => l.id === c.lineageId);
  return (
    [...(lineage?.heritages ?? []), ...(rules.versatileHeritages ?? [])].find((h) => h.id === c.heritageId)?.name ?? ""
  );
}

/** A plain-language description of the build, used in AI prompts. */
export function describeCharacter(c: Character): string {
  const rules = getRuleset(c.system);
  const abilities = Object.entries(c.abilities)
    .map(([k, v]) => `${k.toUpperCase()} ${rules.abilityMode === "score" ? v : formatModifier(v)}`)
    .join(", ");
  return [
    `System: ${rules.name}`,
    `Name: ${c.name || "(unnamed)"}${c.pronouns ? ` (${c.pronouns})` : ""}`,
    `Level ${c.level} ${[lineageName(c), heritageName(c) && `(${heritageName(c)} heritage)`, className(c)].filter(Boolean).join(" ")}`,
    c.subclass && `Subclass: ${c.subclass}`,
    backgroundName(c) && `Background: ${backgroundName(c)}`,
    `Abilities: ${abilities}`,
    c.alignment && `${rules.id === "dnd5e" ? "Alignment" : "Edicts and anathema"}: ${c.alignment}`,
    c.appearance && `Appearance: ${c.appearance}`,
    c.personality && `Personality: ${c.personality}`,
    c.notes && `Notes: ${c.notes}`,
  ]
    .filter(Boolean)
    .join("\n");
}
