import type { Dossier } from "./builder";

export type { Dossier };

export type SystemId = "dnd5e" | "pf2e";

export type AbilityKey = "str" | "dex" | "con" | "int" | "wis" | "cha";

export const ABILITY_KEYS: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

export const ABILITY_NAMES: Record<AbilityKey, string> = {
  str: "Strength",
  dex: "Dexterity",
  con: "Constitution",
  int: "Intelligence",
  wis: "Wisdom",
  cha: "Charisma",
};

export interface Option {
  id: string;
  name: string;
  summary: string;
}

/** A race (5e "species") or PF2e "ancestry". */
export interface Lineage extends Option {
  size: "Small" | "Medium" | "Small or Medium";
  speed: number;
  /** PF2e only: ancestry hit points. */
  hp?: number;
  /** PF2e only: heritage options. */
  heritages?: Option[];
}

export interface CharacterClass extends Option {
  keyAbilities: AbilityKey[];
  /** 5e: hit die size. PF2e: class HP per level. */
  hitDie?: number;
  hpPerLevel?: number;
  /** Subclass label, e.g. "Subclass" in 5e or "Doctrine" for a PF2e cleric. */
  subclassLabel?: string;
}

export interface Background extends Option {
  /** 5e 2024 rules: the three abilities a background can raise. */
  abilityOptions?: AbilityKey[];
}

export interface Ruleset {
  id: SystemId;
  name: string;
  shortName: string;
  /** What the rules call a race. */
  lineageLabel: string;
  /** How ability values are expressed: 5e uses scores, PF2e uses modifiers. */
  abilityMode: "score" | "modifier";
  defaultAbilities: Record<AbilityKey, number>;
  maxLevel: number;
  license: string;
  lineages: Lineage[];
  classes: CharacterClass[];
  backgrounds: Background[];
  /** Versatile heritages that work with any ancestry (PF2e). */
  versatileHeritages?: Option[];
}

export interface Character {
  id: string;
  system: SystemId;
  name: string;
  pronouns: string;
  level: number;
  lineageId: string;
  /** Used when lineageId is "custom". */
  customLineage: string;
  heritageId: string;
  classId: string;
  subclass: string;
  backgroundId: string;
  abilities: Record<AbilityKey, number>;
  alignment: string;
  appearance: string;
  personality: string;
  notes: string;
  /** AI-written origin story (editable). */
  originStory: string;
  /** Tone or details the player wants in the origin story. */
  storyDirection: string;
  /** Player and DM dossier, generated with the origin story. */
  dossier?: Dossier | null;
  portraitUrl: string;
  /** The prompt used for the last generated portrait. */
  portraitPrompt?: string;
  createdAt: string;
  updatedAt: string;
}
