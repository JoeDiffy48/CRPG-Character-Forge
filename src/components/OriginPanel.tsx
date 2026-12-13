"use client";

import Link from "next/link";
import { useState } from "react";
import type { Character, Dossier } from "@/lib/types";

const input =
  "w-full rounded-md border border-stone-600 bg-stone-900 px-3 py-2 text-stone-100 focus:border-amber-500 focus:outline-none";

export default function OriginPanel({
  character,
  onChange,
}: {
  character: Character;
  onChange: (patch: Partial<Character>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasStory = !!character.originStory;

  async function write() {
    if (hasStory && !confirm("Replace the current origin story and dossier?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/origin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character }),
      });
      const data = (await res.json()) as { dossier?: Dossier; error?: string };
      if (!res.ok || !data.dossier) throw new Error(data.error ?? `Request failed (${res.status})`);
      onChange({ originStory: data.dossier.originStory, dossier: data.dossier });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl text-amber-200">Origin story</h2>
        {character.dossier && (
          <Link href={`/character/${character.id}/dossier`} className="text-sm text-amber-400 hover:underline">
            Open dossier →
          </Link>
        )}
      </div>
      <p className="mt-1 text-sm text-stone-400">
        The AI writes a backstory from your build, plus a dossier for you and a secret one for your DM.
      </p>
      <div className="mt-4 space-y-3">
        <textarea
          rows={2}
          className={input}
          placeholder="Optional direction, e.g. tragic, raised by smugglers, has a missing sister, keep it lighthearted"
          value={character.storyDirection ?? ""}
          onChange={(e) => onChange({ storyDirection: e.target.value })}
        />
        <button
          type="button"
          onClick={write}
          disabled={busy || (!character.classId && !character.lineageId)}
          className="rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {hasStory ? "Rewrite story and dossier" : "Write origin story and dossier"}
        </button>
        {busy && <p className="animate-pulse text-sm text-amber-300">Writing your legend… this can take a minute.</p>}
        {error && <div className="rounded-md border border-red-800 bg-red-950/50 p-3 text-sm text-red-200">{error}</div>}
        {hasStory && (
          <textarea
            rows={12}
            className={`${input} font-serif leading-relaxed`}
            value={character.originStory}
            onChange={(e) => onChange({ originStory: e.target.value })}
          />
        )}
      </div>
    </section>
  );
}
