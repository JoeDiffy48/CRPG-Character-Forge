"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getRuleset } from "@/data/rulesets";
import {
  abilityModifier,
  className,
  formatModifier,
  lineageName,
  startingHitPoints,
} from "@/lib/character";
import { saveCharacter } from "@/lib/storage";
import BuildAssistant from "./BuildAssistant";
import OriginPanel from "./OriginPanel";
import PortraitPanel from "./PortraitPanel";
import type { Suggestion } from "@/lib/builder";
import { ABILITY_KEYS, ABILITY_NAMES, type Character, type Option } from "@/lib/types";

const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

function Section({ title, children, hint }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/40 p-5">
      <h2 className="font-serif text-xl text-amber-200">{title}</h2>
      {hint && <p className="mt-1 text-sm text-stone-400">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-stone-400">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

const input =
  "w-full rounded-md border border-stone-600 bg-stone-900 px-3 py-2 text-stone-100 focus:border-amber-500 focus:outline-none";

function OptionGrid<T extends Option>({
  options,
  selected,
  onSelect,
  detail,
}: {
  options: T[];
  selected: string;
  onSelect: (id: string) => void;
  detail?: (o: T) => string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onSelect(o.id)}
          className={`rounded-md border p-3 text-left text-sm ${
            selected === o.id
              ? "border-amber-500 bg-amber-500/10"
              : "border-stone-700 bg-stone-900/50 hover:border-stone-500"
          }`}
        >
          <div className="font-semibold text-stone-100">{o.name}</div>
          {detail && <div className="text-xs text-amber-400/80">{detail(o)}</div>}
          {o.summary && <div className="mt-1 text-stone-400">{o.summary}</div>}
        </button>
      ))}
    </div>
  );
}

export default function CharacterEditor({ initial }: { initial: Character }) {
  const [c, setC] = useState<Character>(initial);
  const [saved, setSaved] = useState(true);
  const rules = getRuleset(c.system);

  // Autosave shortly after each change, and flush any pending change when leaving the page.
  const pending = useRef<Character | null>(null);
  useEffect(() => {
    pending.current = c;
    const t = setTimeout(() => {
      saveCharacter(c);
      pending.current = null;
      setSaved(true);
    }, 400);
    return () => clearTimeout(t);
  }, [c]);
  useEffect(
    () => () => {
      if (pending.current) saveCharacter(pending.current);
    },
    [],
  );

  function update(fn: (prev: Character) => Character) {
    setSaved(false);
    setC(fn);
  }

  function set<K extends keyof Character>(key: K, value: Character[K]) {
    update((prev) => ({ ...prev, [key]: value }));
  }

  function applySuggestion(s: Suggestion) {
    update((p) => ({
      ...p,
      name: s.name,
      lineageId: s.lineageId,
      customLineage: s.customLineage,
      heritageId: s.heritageId,
      classId: s.classId,
      subclass: s.subclass,
      backgroundId: s.backgroundId,
      abilities: s.abilities,
      alignment: s.alignment,
      appearance: s.appearance,
      personality: s.personality,
    }));
  }

  const lineage = rules.lineages.find((l) => l.id === c.lineageId);
  const klass = rules.classes.find((k) => k.id === c.classId);
  const background = rules.backgrounds.find((b) => b.id === c.backgroundId);
  const heritages = useMemo(
    () => [...(lineage?.heritages ?? []), ...(rules.versatileHeritages ?? [])],
    [lineage, rules.versatileHeritages],
  );
  const hp = startingHitPoints(c);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h1 className="font-serif text-3xl text-amber-200">{c.name || "New character"}</h1>
          <span className="text-xs text-stone-500">{saved ? "Saved" : "Saving…"}</span>
        </div>

        <BuildAssistant character={c} onApply={applySuggestion} />

        <Section title="Identity">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Name">
              <input className={input} value={c.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Pronouns">
              <input className={input} value={c.pronouns} onChange={(e) => set("pronouns", e.target.value)} />
            </Field>
            <Field label="Level">
              <input
                type="number"
                min={1}
                max={rules.maxLevel}
                className={input}
                value={c.level}
                onChange={(e) =>
                  set("level", Math.min(rules.maxLevel, Math.max(1, Number(e.target.value) || 1)))
                }
              />
            </Field>
          </div>
        </Section>

        <Section title={rules.lineageLabel} hint="Pick one, or choose Custom for homebrew.">
          <OptionGrid
            options={[
              ...rules.lineages,
              { id: "custom", name: "Custom", summary: "Your own homebrew option.", size: "Medium" as const, speed: 30 },
            ]}
            selected={c.lineageId}
            onSelect={(id) => update((p) => ({ ...p, lineageId: id, heritageId: "" }))}
            detail={(l) => (l.id === "custom" ? "" : `${l.size} · Speed ${l.speed} ft${l.hp ? ` · ${l.hp} HP` : ""}`)}
          />
          {c.lineageId === "custom" && (
            <div className="mt-4">
              <Field label={`Custom ${rules.lineageLabel.toLowerCase()}`}>
                <input className={input} value={c.customLineage} onChange={(e) => set("customLineage", e.target.value)} />
              </Field>
            </div>
          )}
          {rules.id === "pf2e" && c.lineageId && (
            <div className="mt-4">
              <Field label="Heritage">
                <select className={input} value={c.heritageId} onChange={(e) => set("heritageId", e.target.value)}>
                  <option value="">Choose a heritage</option>
                  {heritages.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                      {rules.versatileHeritages?.some((v) => v.id === h.id) ? " (versatile)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}
        </Section>

        <Section title="Class">
          <OptionGrid
            options={rules.classes}
            selected={c.classId}
            onSelect={(id) => set("classId", id)}
            detail={(k) =>
              `${k.keyAbilities.map((a) => a.toUpperCase()).join(" or ")} · ${
                k.hitDie ? `d${k.hitDie} hit die` : `${k.hpPerLevel} HP/level`
              }`
            }
          />
          {klass?.subclassLabel && (
            <div className="mt-4">
              <Field label={klass.subclassLabel}>
                <input className={input} value={c.subclass} onChange={(e) => set("subclass", e.target.value)} />
              </Field>
            </div>
          )}
        </Section>

        <Section title="Background">
          <OptionGrid
            options={rules.backgrounds}
            selected={c.backgroundId}
            onSelect={(id) => set("backgroundId", id)}
            detail={(b) =>
              b.abilityOptions ? `Raises ${b.abilityOptions.map((a) => a.toUpperCase()).join(", ")}` : ""
            }
          />
        </Section>

        <Section
          title="Abilities"
          hint={
            rules.abilityMode === "score"
              ? "Enter ability scores. Standard array: 15, 14, 13, 12, 10, 8."
              : "Enter attribute modifiers. Each starts at +0 and boosts raise it, up to +4 at level 1."
          }
        >
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {ABILITY_KEYS.map((key) => (
              <div key={key} className="rounded-md border border-stone-700 bg-stone-900/50 p-3 text-center">
                <div className="text-xs uppercase tracking-wider text-stone-400" title={ABILITY_NAMES[key]}>
                  {key}
                </div>
                <input
                  type="number"
                  className="mt-1 w-full bg-transparent text-center text-2xl font-semibold focus:outline-none"
                  value={c.abilities[key]}
                  onChange={(e) =>
                    set("abilities", { ...c.abilities, [key]: Number(e.target.value) || 0 })
                  }
                />
                {rules.abilityMode === "score" && (
                  <div className="text-sm text-amber-400">{formatModifier(abilityModifier(c, key))}</div>
                )}
              </div>
            ))}
          </div>
          {rules.abilityMode === "score" && (
            <button
              type="button"
              className="mt-3 text-sm text-amber-400 hover:underline"
              onClick={() => {
                const order = [...(klass?.keyAbilities ?? []), ...ABILITY_KEYS].filter(
                  (k, i, arr) => arr.indexOf(k) === i,
                );
                const abilities = { ...c.abilities };
                order.forEach((k, i) => (abilities[k] = STANDARD_ARRAY[i]));
                set("abilities", abilities);
              }}
            >
              Apply standard array{klass ? ` (best scores to ${klass.name} key abilities)` : ""}
            </button>
          )}
        </Section>

        <Section title="Personality and look" hint="Rough notes are fine. The AI will build on them later.">
          <div className="grid gap-4">
            <Field label={rules.id === "dnd5e" ? "Alignment" : "Edicts and anathema"}>
              <input className={input} value={c.alignment} onChange={(e) => set("alignment", e.target.value)} />
            </Field>
            <Field label="Appearance">
              <textarea rows={3} className={input} value={c.appearance} onChange={(e) => set("appearance", e.target.value)} />
            </Field>
            <Field label="Personality">
              <textarea rows={3} className={input} value={c.personality} onChange={(e) => set("personality", e.target.value)} />
            </Field>
            <Field label="Other notes">
              <textarea rows={3} className={input} value={c.notes} onChange={(e) => set("notes", e.target.value)} />
            </Field>
          </div>
        </Section>

        <OriginPanel character={c} onChange={(patch) => update((p) => ({ ...p, ...patch }))} />
      </div>

      <aside className="space-y-4">
        <PortraitPanel character={c} onChange={(patch) => update((p) => ({ ...p, ...patch }))} />
        <div className="rounded-lg border border-amber-700/50 bg-stone-800/60 p-5">
          <div className="text-xs uppercase tracking-wider text-amber-400">{rules.shortName}</div>
          <div className="mt-1 font-serif text-2xl">{c.name || "Unnamed hero"}</div>
          <div className="text-sm text-stone-400">
            Level {c.level} {lineageName(c)} {className(c)}
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            {background && (
              <div className="flex justify-between"><dt className="text-stone-400">Background</dt><dd>{background.name}</dd></div>
            )}
            {lineage && (
              <div className="flex justify-between"><dt className="text-stone-400">Speed</dt><dd>{lineage.speed} ft</dd></div>
            )}
            {hp !== null && (
              <div className="flex justify-between"><dt className="text-stone-400">Hit points</dt><dd>{hp}</dd></div>
            )}
          </dl>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            {ABILITY_KEYS.map((k) => (
              <div key={k} className="rounded bg-stone-900/70 py-1">
                <div className="uppercase text-stone-500">{k}</div>
                <div className="font-semibold">{formatModifier(abilityModifier(c, k))}</div>
              </div>
            ))}
          </div>
        </div>
        {c.dossier && (
          <Link
            href={`/character/${c.id}/dossier`}
            className="block rounded-lg border border-amber-700/50 p-4 text-center text-sm font-semibold text-amber-300 hover:bg-amber-500/10"
          >
            Open dossier
          </Link>
        )}
      </aside>
    </div>
  );
}
