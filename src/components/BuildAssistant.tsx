"use client";

import { useState } from "react";
import { getRuleset } from "@/data/rulesets";
import { formatModifier, scoreModifier } from "@/lib/character";
import { ABILITY_KEYS, type Character } from "@/lib/types";
// Type-only import: erased at build time, so no server code reaches the browser.
import type { Quiz, Suggestion } from "@/lib/builder";

type Mode = "idea" | "quiz";

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

/** The fields the player already filled in, so the AI can build around them. */
function filledFields(c: Character) {
  const keys = ["name", "lineageId", "customLineage", "heritageId", "classId", "subclass", "backgroundId", "alignment", "appearance", "personality", "notes"] as const;
  return Object.fromEntries(keys.filter((k) => c[k]).map((k) => [k, c[k]]));
}

const button =
  "rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50";
const ghost = "rounded-md border border-stone-600 px-4 py-2 text-sm text-stone-200 hover:border-stone-400";
const input =
  "w-full rounded-md border border-stone-600 bg-stone-900 px-3 py-2 text-stone-100 focus:border-amber-500 focus:outline-none";

export default function BuildAssistant({
  character,
  onApply,
}: {
  character: Character;
  onApply: (s: Suggestion) => void;
}) {
  const rules = getRuleset(character.system);
  const [mode, setMode] = useState<Mode>("idea");
  const [idea, setIdea] = useState("");
  const [theme, setTheme] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run<T>(label: string, fn: () => Promise<T>) {
    setBusy(label);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function suggest(quizAnswers?: { question: string; answer: string }[]) {
    const data = await run("Forging your character…", () =>
      post<{ suggestion: Suggestion }>("/api/suggest", {
        system: character.system,
        idea: mode === "idea" ? idea : theme,
        answers: quizAnswers,
        current: filledFields(character),
      }),
    );
    if (data) setSuggestion(data.suggestion);
  }

  async function startQuiz() {
    const data = await run("Writing your quiz…", () =>
      post<{ quiz: Quiz }>("/api/quiz", { system: character.system, theme }),
    );
    if (data) {
      setQuiz(data.quiz);
      setAnswers([]);
      setSuggestion(null);
    }
  }

  function answer(option: string) {
    if (!quiz) return;
    const next = [...answers, option];
    setAnswers(next);
    if (next.length === quiz.questions.length) {
      suggest(quiz.questions.map((q, i) => ({ question: q.question, answer: next[i] })));
    }
  }

  const lineage = suggestion && rules.lineages.find((l) => l.id === suggestion.lineageId);
  const heritage =
    suggestion &&
    [...(lineage?.heritages ?? []), ...(rules.versatileHeritages ?? [])].find((h) => h.id === suggestion.heritageId);
  const klass = suggestion && rules.classes.find((k) => k.id === suggestion.classId);
  const background = suggestion && rules.backgrounds.find((b) => b.id === suggestion.backgroundId);
  const currentQuestion = quiz && answers.length < quiz.questions.length ? quiz.questions[answers.length] : null;

  return (
    <section className="rounded-lg border border-amber-700/60 bg-gradient-to-br from-amber-950/40 to-stone-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl text-amber-200">Build with AI</h2>
        <div className="flex rounded-md border border-stone-600 p-0.5 text-sm">
          {(["idea", "quiz"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded px-3 py-1 ${mode === m ? "bg-amber-600 text-stone-950" : "text-stone-300"}`}
            >
              {m === "idea" ? "Describe your idea" : "Take the quiz"}
            </button>
          ))}
        </div>
      </div>

      {mode === "idea" && !suggestion && (
        <div className="mt-4 space-y-3">
          <textarea
            rows={3}
            className={input}
            placeholder="e.g. A grumpy old sailor who found religion after a shipwreck and now protects coastal villages"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
          />
          <button type="button" className={button} disabled={!idea.trim() || !!busy} onClick={() => suggest()}>
            Suggest a build
          </button>
        </div>
      )}

      {mode === "quiz" && !suggestion && !quiz && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-stone-400">
            Six quick questions about how you think and play. The AI picks a {rules.lineageLabel.toLowerCase()}, class,
            and background to match.
          </p>
          <input
            className={input}
            placeholder="Optional theme, e.g. pirates, gothic horror, desert empire"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          />
          <button type="button" className={button} disabled={!!busy} onClick={startQuiz}>
            Start the quiz
          </button>
        </div>
      )}

      {mode === "quiz" && !suggestion && currentQuestion && !busy && (
        <div className="mt-4">
          <div className="text-xs uppercase tracking-wider text-stone-400">
            Question {answers.length + 1} of {quiz!.questions.length}
          </div>
          <p className="mt-1 font-serif text-lg">{currentQuestion.question}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {currentQuestion.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => answer(o)}
                className="rounded-md border border-stone-700 bg-stone-900/60 p-3 text-left text-sm hover:border-amber-500"
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      )}

      {busy && <p className="mt-4 animate-pulse text-sm text-amber-300">{busy}</p>}
      {error && (
        <div className="mt-4 rounded-md border border-red-800 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
          {quiz && answers.length === quiz.questions.length && (
            <button type="button" className="ml-3 underline" onClick={() => setAnswers(answers.slice(0, -1))}>
              Retry
            </button>
          )}
        </div>
      )}

      {suggestion && (
        <div className="mt-4 space-y-4">
          <div>
            <div className="font-serif text-2xl">{suggestion.name}</div>
            <div className="text-sm text-stone-300">
              {[
                suggestion.lineageId === "custom" ? suggestion.customLineage : lineage?.name,
                heritage && `(${heritage.name})`,
                klass?.name,
                suggestion.subclass && `· ${suggestion.subclass}`,
                background && `· ${background.name} background`,
              ]
                .filter(Boolean)
                .join(" ")}
            </div>
            {suggestion.alternateNames.length > 0 && (
              <div className="text-xs text-stone-500">Other names: {suggestion.alternateNames.join(", ")}</div>
            )}
          </div>
          <p className="text-sm italic text-amber-100/90">{suggestion.reasoning}</p>
          <div className="grid grid-cols-6 gap-2 text-center text-xs">
            {ABILITY_KEYS.map((k) => (
              <div key={k} className="rounded bg-stone-900/70 py-1">
                <div className="uppercase text-stone-500">{k}</div>
                <div className="font-semibold">
                  {rules.abilityMode === "score"
                    ? `${suggestion.abilities[k]} (${formatModifier(scoreModifier(suggestion.abilities[k]))})`
                    : formatModifier(suggestion.abilities[k])}
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-2 text-sm text-stone-300 sm:grid-cols-2">
            <p><span className="text-stone-500">Looks: </span>{suggestion.appearance}</p>
            <p><span className="text-stone-500">Personality: </span>{suggestion.personality}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} onClick={() => { onApply(suggestion); setSuggestion(null); setQuiz(null); }}>
              Use this build
            </button>
            <button
              type="button"
              className={ghost}
              disabled={!!busy}
              onClick={() =>
                quiz ? suggest(quiz.questions.map((q, i) => ({ question: q.question, answer: answers[i] }))) : suggest()
              }
            >
              Try another
            </button>
            <button type="button" className={ghost} onClick={() => { setSuggestion(null); setQuiz(null); setAnswers([]); }}>
              Start over
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
