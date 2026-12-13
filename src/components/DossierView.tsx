"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { getRuleset } from "@/data/rulesets";
import {
  abilityModifier,
  backgroundName,
  className,
  formatModifier,
  heritageName,
  lineageName,
  startingHitPoints,
} from "@/lib/character";
import { useCharacters } from "@/lib/storage";
import { ABILITY_KEYS, type Character } from "@/lib/types";

type View = "player" | "dm";

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="break-inside-avoid">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 print:text-stone-700">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function StatBlock({ c }: { c: Character }) {
  const rules = getRuleset(c.system);
  const lineage = rules.lineages.find((l) => l.id === c.lineageId);
  const hp = startingHitPoints(c);
  return (
    <div className="rounded-lg border border-stone-700 bg-stone-900/60 p-4 print:border-stone-400 print:bg-white">
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {hp !== null && <span><span className="text-stone-500">HP</span> {hp}</span>}
        {lineage && <span><span className="text-stone-500">Speed</span> {lineage.speed} ft</span>}
        {lineage && <span><span className="text-stone-500">Size</span> {lineage.size}</span>}
        {c.alignment && <span><span className="text-stone-500">{rules.id === "dnd5e" ? "Alignment" : "Edicts"}</span> {c.alignment}</span>}
      </div>
      <div className="mt-3 grid grid-cols-6 gap-2 text-center text-xs">
        {ABILITY_KEYS.map((k) => (
          <div key={k} className="rounded bg-stone-800 py-1 print:bg-stone-100">
            <div className="uppercase text-stone-500">{k}</div>
            <div className="text-base font-semibold">{formatModifier(abilityModifier(c, k))}</div>
            {rules.abilityMode === "score" && <div className="text-stone-500">{c.abilities[k]}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DossierView() {
  const { id } = useParams<{ id: string }>();
  const characters = useCharacters();
  const [view, setView] = useState<View>("player");

  if (characters === null) return null;
  const c = characters.find((x) => x.id === id);
  if (!c?.dossier)
    return (
      <p className="text-stone-400">
        No dossier yet.{" "}
        <Link href={c ? `/character/${c.id}` : "/"} className="text-amber-400 underline">
          Go back and write the origin story first.
        </Link>
      </p>
    );

  const d = c.dossier;
  const rules = getRuleset(c.system);
  const subtitle = [
    `Level ${c.level}`,
    lineageName(c),
    heritageName(c) && `(${heritageName(c)})`,
    className(c),
    c.subclass && `· ${c.subclass}`,
  ]
    .filter(Boolean)
    .join(" ");
  const story = (c.originStory || d.originStory).split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="space-y-6 print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/character/${c.id}`} className="text-sm text-amber-400 hover:underline">
          ← Back to editor
        </Link>
        <div className="flex gap-2">
          <div className="flex rounded-md border border-stone-600 p-0.5 text-sm">
            {(["player", "dm"] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded px-3 py-1 ${view === v ? "bg-amber-600 text-stone-950" : "text-stone-300"}`}
              >
                {v === "player" ? "Player dossier" : "DM dossier"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => window.print()} className="rounded-md border border-stone-600 px-3 py-1 text-sm hover:border-stone-400">
            Print or save PDF
          </button>
        </div>
      </div>

      <header className="flex gap-5">
        {c.portraitUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.portraitUrl} alt={`Portrait of ${c.name}`} className="h-40 w-32 rounded-lg object-cover" />
        )}
        <div>
          <div className="text-xs uppercase tracking-wider text-amber-400 print:text-stone-600">
            {rules.shortName} · {view === "player" ? "Player dossier" : "DM dossier · secret"}
          </div>
          <h1 className="font-serif text-4xl text-amber-200 print:text-black">{c.name || "Unnamed hero"}</h1>
          <p className="text-stone-300 print:text-stone-700">{subtitle}</p>
          {backgroundName(c) && <p className="text-sm text-stone-400">{backgroundName(c)} background</p>}
          <p className="mt-2 font-serif italic text-amber-100/90 print:text-stone-800">{d.tagline}</p>
        </div>
      </header>

      <StatBlock c={c} />

      {view === "player" ? (
        <>
          <p className="text-lg leading-relaxed">{d.player.summary}</p>
          {(c.appearance || c.personality) && (
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              {c.appearance && <p><span className="text-stone-500">Appearance: </span>{c.appearance}</p>}
              {c.personality && <p><span className="text-stone-500">Personality: </span>{c.personality}</p>}
            </div>
          )}
          <section>
            <h2 className="font-serif text-2xl text-amber-200 print:text-black">Origin</h2>
            <div className="mt-2 space-y-3 font-serif leading-relaxed">
              {story.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
          <section className="grid gap-5 sm:grid-cols-2">
            <List title="Ideals" items={d.player.ideals} />
            <List title="Bonds" items={d.player.bonds} />
            <List title="Flaws" items={d.player.flaws} />
            <List title="Goals" items={d.player.goals} />
          </section>
          <List title="Roleplaying tips" items={d.player.roleplayTips} />
        </>
      ) : (
        <>
          <div className="rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-200 print:border-stone-400 print:bg-white print:text-stone-700">
            For the DM&apos;s eyes only. Contains secrets the player character does not know.
          </div>
          <section className="grid gap-5 sm:grid-cols-2">
            <List title="Secrets" items={d.dm.secrets} />
            <List title="Plot hooks" items={d.dm.plotHooks} />
            <List title="Complications" items={d.dm.complications} />
            <List title="Goals the player knows about" items={d.player.goals} />
          </section>
          {d.dm.npcs.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-amber-200 print:text-black">People from their past</h2>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {d.dm.npcs.map((n) => (
                  <div key={n.name} className="break-inside-avoid rounded-md border border-stone-700 p-3 print:border-stone-400">
                    <div className="font-semibold">{n.name}</div>
                    <div className="text-xs uppercase tracking-wider text-amber-400 print:text-stone-600">{n.relationship}</div>
                    <p className="mt-1 text-sm">{n.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          <section>
            <h2 className="font-serif text-2xl text-amber-200 print:text-black">At the table</h2>
            <p className="mt-2 text-sm leading-relaxed">{d.dm.mechanicsNotes}</p>
          </section>
          <details className="rounded-md border border-stone-700 p-3 print:border-0 print:p-0" open>
            <summary className="cursor-pointer font-serif text-lg print:list-none">Full origin story</summary>
            <div className="mt-2 space-y-3 font-serif text-sm leading-relaxed">
              {story.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </details>
        </>
      )}
    </article>
  );
}
