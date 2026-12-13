import type { Ruleset } from "@/lib/types";

// Content drawn from the System Reference Document 5.2 (CC BY 4.0, Wizards of the Coast).
export const dnd5e: Ruleset = {
  id: "dnd5e",
  name: "Dungeons & Dragons 5th Edition",
  shortName: "D&D 5e",
  lineageLabel: "Species",
  abilityMode: "score",
  defaultAbilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  maxLevel: 20,
  license: "SRD 5.2, CC BY 4.0",
  lineages: [
    { id: "dragonborn", name: "Dragonborn", size: "Medium", speed: 30, summary: "Draconic ancestry, a breath weapon, and resistance to one damage type." },
    { id: "dwarf", name: "Dwarf", size: "Medium", speed: 30, summary: "Hardy and long-lived, with darkvision, poison resistance, and a sense for stone." },
    { id: "elf", name: "Elf", size: "Medium", speed: 30, summary: "Graceful and long-lived, with keen senses, trance instead of sleep, and a lineage of drow, high, or wood elf." },
    { id: "gnome", name: "Gnome", size: "Small", speed: 30, summary: "Clever and curious, resistant to magic that targets the mind, with a forest or rock gnome lineage." },
    { id: "goliath", name: "Goliath", size: "Medium", speed: 35, summary: "Towering descendants of giants with a giant ancestry boon and powerful build." },
    { id: "halfling", name: "Halfling", size: "Small", speed: 30, summary: "Small, brave, and lucky, able to slip past larger creatures." },
    { id: "human", name: "Human", size: "Small or Medium", speed: 30, summary: "Adaptable and ambitious, with an extra skill, an origin feat, and Heroic Inspiration." },
    { id: "orc", name: "Orc", size: "Medium", speed: 30, summary: "Tireless and fierce, with darkvision, an adrenaline rush, and relentless endurance." },
    { id: "tiefling", name: "Tiefling", size: "Small or Medium", speed: 30, summary: "Touched by the Lower Planes, with a fiendish legacy that grants spells and resistance." },
  ],
  classes: [
    { id: "barbarian", name: "Barbarian", keyAbilities: ["str"], hitDie: 12, subclassLabel: "Primal Path", summary: "A fierce warrior fueled by primal rage." },
    { id: "bard", name: "Bard", keyAbilities: ["cha"], hitDie: 8, subclassLabel: "Bard College", summary: "An inspiring performer whose music and words are magic." },
    { id: "cleric", name: "Cleric", keyAbilities: ["wis"], hitDie: 8, subclassLabel: "Divine Domain", summary: "A priestly champion who wields divine magic." },
    { id: "druid", name: "Druid", keyAbilities: ["wis"], hitDie: 8, subclassLabel: "Druid Circle", summary: "A priest of the old faith who commands nature and changes shape." },
    { id: "fighter", name: "Fighter", keyAbilities: ["str", "dex"], hitDie: 10, subclassLabel: "Martial Archetype", summary: "A master of weapons, armor, and combat tactics." },
    { id: "monk", name: "Monk", keyAbilities: ["dex", "wis"], hitDie: 8, subclassLabel: "Monastic Tradition", summary: "A martial artist who channels inner energy." },
    { id: "paladin", name: "Paladin", keyAbilities: ["str", "cha"], hitDie: 10, subclassLabel: "Sacred Oath", summary: "A holy warrior bound by a sacred oath." },
    { id: "ranger", name: "Ranger", keyAbilities: ["dex", "wis"], hitDie: 10, subclassLabel: "Ranger Archetype", summary: "A wilderness warrior and tracker with primal magic." },
    { id: "rogue", name: "Rogue", keyAbilities: ["dex"], hitDie: 8, subclassLabel: "Roguish Archetype", summary: "A stealthy expert who strikes where it hurts most." },
    { id: "sorcerer", name: "Sorcerer", keyAbilities: ["cha"], hitDie: 6, subclassLabel: "Sorcerous Origin", summary: "A spellcaster with magic in their blood." },
    { id: "warlock", name: "Warlock", keyAbilities: ["cha"], hitDie: 8, subclassLabel: "Otherworldly Patron", summary: "A seeker of power through a pact with an otherworldly being." },
    { id: "wizard", name: "Wizard", keyAbilities: ["int"], hitDie: 6, subclassLabel: "Arcane Tradition", summary: "A scholarly mage who masters spells through study." },
  ],
  backgrounds: [
    { id: "acolyte", name: "Acolyte", abilityOptions: ["int", "wis", "cha"], summary: "You served in a temple, performing rites and learning the faith." },
    { id: "criminal", name: "Criminal", abilityOptions: ["dex", "con", "int"], summary: "You made your living on the wrong side of the law." },
    { id: "sage", name: "Sage", abilityOptions: ["con", "int", "wis"], summary: "You spent years studying lore in libraries and halls of learning." },
    { id: "soldier", name: "Soldier", abilityOptions: ["str", "dex", "con"], summary: "You trained for war and served in an army or militia." },
  ],
};
