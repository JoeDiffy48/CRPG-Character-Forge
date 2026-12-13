"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { exportCharacters, importCharacters } from "@/lib/backup";
import Portrait from "@/components/Portrait";
import { deletePortrait } from "@/lib/portraitStore";
import { getRuleset } from "@/data/rulesets";
import { className, lineageName } from "@/lib/character";
import { deleteCharacter, sortByRecent, useCharacters } from "@/lib/storage";

export default function Home() {
  const all = useCharacters();
  const characters = all && sortByRecent(all);
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onImport(file: File) {
    try {
      const n = await importCharacters(file);
      setNotice(`Imported ${n} character${n === 1 ? "" : "s"}.`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : String(e));
    }
  }

  function remove(c: { id: string; name: string; portraitUrl: string }) {
    if (!confirm(`Delete ${c.name || "this character"}? This can't be undone.`)) return;
    deleteCharacter(c.id);
    if (c.portraitUrl) deletePortrait(c.portraitUrl).catch(() => {});
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-serif text-4xl text-amber-200">Your characters</h1>
        <p className="mt-2 text-stone-400">
          Build a hero for D&amp;D 5e or Pathfinder 2e. Saved in this browser; export a backup to keep them safe.
        </p>
        <div className="mt-3 flex gap-4 text-sm">
          <button
            type="button"
            className="text-amber-400 hover:underline disabled:opacity-50"
            disabled={!characters?.length}
            onClick={() => characters && exportCharacters(characters)}
          >
            Export backup
          </button>
          <button type="button" className="text-amber-400 hover:underline" onClick={() => fileInput.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }}
          />
        </div>
        {notice && <p className="mt-2 text-sm text-stone-300">{notice}</p>}
      </section>

      {characters === null ? null : characters.length === 0 ? (
        <div className="rounded-lg border border-dashed border-stone-600 p-10 text-center">
          <p className="text-stone-300">No characters yet.</p>
          <Link href="/new" className="mt-4 inline-block rounded-md bg-amber-600 px-4 py-2 font-semibold text-stone-950 hover:bg-amber-500">
            Create your first character
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {characters.map((c) => (
            <li key={c.id} className="rounded-lg border border-stone-700 bg-stone-800/60 p-5">
              <Link href={`/character/${c.id}`} className="flex gap-4">
                <Portrait portrait={c.portraitUrl} alt="" className="h-24 w-16 shrink-0 rounded object-cover" />
                <div>
                <div className="text-xs uppercase tracking-wider text-amber-400">
                  {getRuleset(c.system).shortName}
                </div>
                <div className="mt-1 font-serif text-2xl">{c.name || "Unnamed hero"}</div>
                <div className="mt-1 text-sm text-stone-400">
                  Level {c.level} {[lineageName(c), className(c)].filter(Boolean).join(" ") || "adventurer"}
                </div>
                </div>
              </Link>
              <button onClick={() => remove(c)} className="mt-3 text-xs text-stone-500 hover:text-red-400">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
