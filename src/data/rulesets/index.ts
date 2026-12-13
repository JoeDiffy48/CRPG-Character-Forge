import type { Ruleset, SystemId } from "@/lib/types";
import { dnd5e } from "./dnd5e";
import { pf2e } from "./pf2e";

export const RULESETS: Record<SystemId, Ruleset> = { dnd5e, pf2e };
export const RULESET_LIST: Ruleset[] = [dnd5e, pf2e];

export function getRuleset(id: SystemId): Ruleset {
  return RULESETS[id];
}
