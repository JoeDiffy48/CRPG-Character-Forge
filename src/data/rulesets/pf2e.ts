import type { Option, Ruleset } from "@/lib/types";

// Content drawn from Pathfinder Player Core and Player Core 2 (ORC License, Paizo).

const h = (names: string[]): Option[] =>
  names.map((name) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name, summary: "" }));

export const pf2e: Ruleset = {
  id: "pf2e",
  name: "Pathfinder Second Edition",
  shortName: "PF2e",
  lineageLabel: "Ancestry",
  abilityMode: "modifier",
  defaultAbilities: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
  maxLevel: 20,
  license: "Pathfinder Player Core, ORC License",
  lineages: [
    { id: "dwarf", name: "Dwarf", size: "Medium", speed: 20, hp: 10, summary: "Stout, stubborn folk with darkvision and a love of craft and clan.", heritages: h(["Ancient-Blooded", "Death Warden", "Forge", "Rock", "Strong-Blooded"]) },
    { id: "elf", name: "Elf", size: "Medium", speed: 30, hp: 6, summary: "Long-lived and attuned to their surroundings, with low-light vision.", heritages: h(["Ancient", "Arctic", "Cavern", "Seer", "Whisper", "Woodland"]) },
    { id: "gnome", name: "Gnome", size: "Small", speed: 25, hp: 8, summary: "Fey-descended wanderers who need novelty to stay vibrant.", heritages: h(["Chameleon", "Fey-Touched", "Sensate", "Umbral", "Wellspring"]) },
    { id: "goblin", name: "Goblin", size: "Small", speed: 25, hp: 6, summary: "Scrappy, inventive survivors with darkvision and a taste for fire and song.", heritages: h(["Charhide", "Irongut", "Razortooth", "Snow", "Unbreakable"]) },
    { id: "halfling", name: "Halfling", size: "Small", speed: 25, hp: 6, summary: "Lucky, optimistic, and observant, at home anywhere.", heritages: h(["Gutsy", "Hillock", "Nomadic", "Twilight", "Wildwood"]) },
    { id: "human", name: "Human", size: "Medium", speed: 25, hp: 8, summary: "Diverse and ambitious, with the most flexible boosts and feats.", heritages: h(["Skilled", "Versatile"]) },
    { id: "leshy", name: "Leshy", size: "Small or Medium", speed: 25, hp: 8, summary: "Plant spirits given a body, curious about the world they protect.", heritages: h(["Cactus", "Fruit", "Fungus", "Gourd", "Leaf", "Lotus", "Root", "Seaweed", "Vine"]) },
    { id: "orc", name: "Orc", size: "Medium", speed: 25, hp: 10, summary: "Proud, strong, and resilient, with darkvision and deep bonds of community.", heritages: h(["Badlands", "Battle-Ready", "Deep", "Grave", "Hold-Scarred", "Rainfall", "Winter"]) },
  ],
  versatileHeritages: h(["Aiuvarin", "Dromaar", "Changeling", "Nephilim"]),
  classes: [
    { id: "alchemist", name: "Alchemist", keyAbilities: ["int"], hpPerLevel: 8, subclassLabel: "Research Field", summary: "A crafter of bombs, elixirs, and mutagens." },
    { id: "barbarian", name: "Barbarian", keyAbilities: ["str"], hpPerLevel: 12, subclassLabel: "Instinct", summary: "A warrior who channels a rage tied to an instinct." },
    { id: "bard", name: "Bard", keyAbilities: ["cha"], hpPerLevel: 8, subclassLabel: "Muse", summary: "An occult performer whose art is magic." },
    { id: "champion", name: "Champion", keyAbilities: ["str", "dex"], hpPerLevel: 10, subclassLabel: "Cause", summary: "A holy or unholy knight sworn to a deity." },
    { id: "cleric", name: "Cleric", keyAbilities: ["wis"], hpPerLevel: 8, subclassLabel: "Doctrine", summary: "A servant of a deity who channels divine power." },
    { id: "druid", name: "Druid", keyAbilities: ["wis"], hpPerLevel: 8, subclassLabel: "Order", summary: "A guardian of nature who wields primal magic." },
    { id: "fighter", name: "Fighter", keyAbilities: ["str", "dex"], hpPerLevel: 10, summary: "The best at weapons, with unmatched accuracy." },
    { id: "investigator", name: "Investigator", keyAbilities: ["int"], hpPerLevel: 8, subclassLabel: "Methodology", summary: "A sleuth who devises a stratagem before striking." },
    { id: "monk", name: "Monk", keyAbilities: ["str", "dex"], hpPerLevel: 10, summary: "A martial artist who can unlock qi powers." },
    { id: "oracle", name: "Oracle", keyAbilities: ["cha"], hpPerLevel: 8, subclassLabel: "Mystery", summary: "A divine caster burdened and empowered by a mystery." },
    { id: "ranger", name: "Ranger", keyAbilities: ["str", "dex"], hpPerLevel: 10, subclassLabel: "Hunter's Edge", summary: "A hunter who marks prey and strikes hard." },
    { id: "rogue", name: "Rogue", keyAbilities: ["dex"], hpPerLevel: 8, subclassLabel: "Racket", summary: "A skilled opportunist with the most skills of any class." },
    { id: "sorcerer", name: "Sorcerer", keyAbilities: ["cha"], hpPerLevel: 6, subclassLabel: "Bloodline", summary: "A caster whose magic comes from their bloodline." },
    { id: "swashbuckler", name: "Swashbuckler", keyAbilities: ["dex"], hpPerLevel: 10, subclassLabel: "Style", summary: "A daring duelist who builds panache with flair." },
    { id: "witch", name: "Witch", keyAbilities: ["int"], hpPerLevel: 6, subclassLabel: "Patron", summary: "A caster who gains magic through a patron and familiar." },
    { id: "wizard", name: "Wizard", keyAbilities: ["int"], hpPerLevel: 6, subclassLabel: "Arcane School", summary: "A scholar of arcane magic and its theory." },
  ],
  backgrounds: [
    "Acolyte", "Acrobat", "Animal Whisperer", "Artisan", "Bounty Hunter", "Charlatan", "Criminal",
    "Detective", "Emissary", "Entertainer", "Farmhand", "Field Medic", "Gladiator", "Guard",
    "Herbalist", "Hermit", "Hunter", "Laborer", "Merchant", "Noble", "Nomad", "Prisoner",
    "Sailor", "Scholar", "Scout", "Street Urchin", "Warrior",
  ].map((name) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name, summary: "" })),
};
