"use client";

import { useRouter } from "next/navigation";
import { RULESET_LIST } from "@/data/rulesets";
import { newCharacter } from "@/lib/character";
import { saveCharacter } from "@/lib/storage";
import type { SystemId } from "@/lib/types";

const BLURB: Record<SystemId, string> = {
  dnd5e: "Species, classes, and backgrounds from the 5e System Reference Document.",
  pf2e: "Ancestries, heritages, classes, and backgrounds from Pathfinder Player Core.",
};

export default function NewCharacter() {
  const router = useRouter();

  function start(system: SystemId) {
    const c = newCharacter(system);
    saveCharacter(c);
    router.push(`/character/${c.id}`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-amber-200">Choose a game system</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {RULESET_LIST.map((r) => (
          <button
            key={r.id}
            onClick={() => start(r.id)}
            className="rounded-lg border border-stone-700 bg-stone-800/60 p-6 text-left hover:border-amber-500"
          >
            <div className="font-serif text-2xl">{r.name}</div>
            <p className="mt-2 text-sm text-stone-400">{BLURB[r.id]}</p>
            <p className="mt-4 text-xs text-stone-500">{r.license}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
