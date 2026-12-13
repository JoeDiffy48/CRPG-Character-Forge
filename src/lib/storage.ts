"use client";

import { useSyncExternalStore } from "react";
import type { Character } from "./types";

// Characters live in the browser for now. A later step can swap this for a database.
const KEY = "character-forge:characters";
const listeners = new Set<() => void>();
let cache: { raw: string; list: Character[] } = { raw: "[]", list: [] };

function snapshot(): Character[] {
  const raw = localStorage.getItem(KEY) ?? "[]";
  if (raw !== cache.raw) {
    try {
      cache = { raw, list: JSON.parse(raw) as Character[] };
    } catch {
      cache = { raw, list: [] };
    }
  }
  return cache.list;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

function writeAll(list: Character[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((fn) => fn());
}

/** All saved characters, newest first. Null until the browser store is read. */
export function useCharacters(): Character[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export function sortByRecent(list: Character[]): Character[] {
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function saveCharacter(c: Character) {
  const list = snapshot().filter((x) => x.id !== c.id);
  list.push({ ...c, updatedAt: new Date().toISOString() });
  writeAll(list);
}

export function deleteCharacter(id: string) {
  writeAll(snapshot().filter((c) => c.id !== id));
}
