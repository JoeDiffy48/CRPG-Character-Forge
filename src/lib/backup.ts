"use client";

import { RULESETS } from "@/data/rulesets";
import { saveCharacter } from "./storage";
import type { Character } from "./types";

interface BackupFile {
  app: "character-forge";
  version: 1;
  exportedAt: string;
  characters: (Character & { portraitData?: string })[];
}

async function toDataUrl(url: string): Promise<string | undefined> {
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

/** Download every character, with portraits embedded, as one JSON file. */
export async function exportCharacters(characters: Character[]) {
  const file: BackupFile = {
    app: "character-forge",
    version: 1,
    exportedAt: new Date().toISOString(),
    characters: await Promise.all(
      characters.map(async (c) => ({
        ...c,
        portraitData: c.portraitUrl ? await toDataUrl(c.portraitUrl) : undefined,
      })),
    ),
  };
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `character-forge-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Load characters from a backup file. Characters with the same id are replaced. Returns how many were imported. */
export async function importCharacters(file: File): Promise<number> {
  let data: BackupFile;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (data?.app !== "character-forge" || !Array.isArray(data.characters)) {
    throw new Error("That file isn't a Character Forge backup.");
  }
  let count = 0;
  for (const raw of data.characters) {
    if (!raw?.id || !(raw.system in RULESETS)) continue;
    const { portraitData, ...character } = raw;
    if (portraitData) {
      const form = new FormData();
      form.append("file", await (await fetch(portraitData)).blob());
      const res = await fetch("/api/portraits", { method: "POST", body: form });
      character.portraitUrl = res.ok ? ((await res.json()) as { url: string }).url : "";
    }
    saveCharacter(character);
    count++;
  }
  return count;
}
