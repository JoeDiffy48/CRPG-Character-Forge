"use client";

import { useRef, useState } from "react";
import { dataUrlToBlob, deletePortrait, savePortrait } from "@/lib/portraitStore";
import type { Character } from "@/lib/types";
import Portrait from "./Portrait";

const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_UPLOAD = 8 * 1024 * 1024;

const STYLES: [string, string][] = [
  ["painterly", "Painterly fantasy"],
  ["ink", "Ink and watercolor"],
  ["gothic", "Dark gothic oil"],
  ["anime", "Anime-inspired"],
  ["realistic", "Cinematic realistic"],
  ["pixel", "Pixel art"],
];

export default function PortraitPanel({
  character,
  onChange,
}: {
  character: Character;
  onChange: (patch: Partial<Character>) => void;
}) {
  const [style, setStyle] = useState("painterly");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const ready = !!(character.classId || character.lineageId);

  async function task(label: string, fn: () => Promise<{ blob: Blob; prompt?: string }>) {
    setBusy(label);
    setError(null);
    try {
      const { blob, prompt } = await fn();
      const ref = await savePortrait(blob);
      const old = character.portraitUrl;
      onChange({ portraitUrl: ref, ...(prompt ? { portraitPrompt: prompt } : {}) });
      if (old) deletePortrait(old).catch(() => {});
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  function generate(prompt?: string) {
    return task("Painting your portrait… this can take up to a minute.", async () => {
      const res = await fetch("/api/portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character: { ...character, dossier: null }, style, prompt }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; prompt?: string; error?: string };
      if (!res.ok || !data.image) throw new Error(data.error ?? `Request failed (${res.status})`);
      return { blob: await dataUrlToBlob(data.image), prompt: data.prompt };
    });
  }

  function upload(file: File) {
    return task("Saving…", async () => {
      if (!UPLOAD_TYPES.includes(file.type)) throw new Error("Use a PNG, JPEG, or WebP image.");
      if (file.size > MAX_UPLOAD) throw new Error("Images must be under 8 MB.");
      return { blob: file };
    });
  }

  return (
    <div className="rounded-lg border border-stone-700 bg-stone-800/60 p-4">
      <div className="aspect-[2/3] overflow-hidden rounded-md bg-stone-900">
        {character.portraitUrl ? (
          <Portrait portrait={character.portraitUrl} alt={`Portrait of ${character.name || "character"}`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-stone-500">
            {busy ? <span className="animate-pulse text-amber-300">{busy}</span> : "No portrait yet"}
          </div>
        )}
      </div>
      {busy && character.portraitUrl && <p className="mt-2 animate-pulse text-xs text-amber-300">{busy}</p>}
      <div className="mt-3 space-y-2">
        <select className="w-full rounded-md border border-stone-600 bg-stone-900 px-2 py-1.5 text-sm" value={style} onChange={(e) => setStyle(e.target.value)}>
          {STYLES.map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={!ready || !!busy}
          onClick={() => generate()}
          className="w-full rounded-md bg-amber-600 px-3 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {character.portraitUrl ? "New portrait" : "Generate portrait"}
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={() => fileInput.current?.click()}
          className="w-full rounded-md border border-stone-600 px-3 py-2 text-sm hover:border-stone-400 disabled:opacity-50"
        >
          Upload your own
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        {!ready && <p className="text-xs text-stone-500">Pick a race or class first.</p>}
        {error && <p className="rounded border border-red-800 bg-red-950/50 p-2 text-xs text-red-200">{error}</p>}
        {character.portraitPrompt && (
          <details className="text-xs text-stone-400">
            <summary className="cursor-pointer">Edit the image prompt</summary>
            <textarea
              rows={7}
              className="mt-2 w-full rounded-md border border-stone-600 bg-stone-900 p-2 text-stone-200"
              value={character.portraitPrompt}
              onChange={(e) => onChange({ portraitPrompt: e.target.value })}
            />
            <button
              type="button"
              disabled={!!busy}
              onClick={() => generate(character.portraitPrompt)}
              className="mt-1 text-amber-400 hover:underline disabled:opacity-50"
            >
              Regenerate with this prompt
            </button>
          </details>
        )}
      </div>
    </div>
  );
}
