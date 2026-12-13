import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Portraits are saved on the server's disk, not in the browser, because images are too big for localStorage.
const DIR = process.env.PORTRAIT_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data", "portraits");

export const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

const FILE_RE = /^[0-9a-f-]{36}\.(png|jpeg|webp)$/;

export async function savePortrait(bytes: Buffer, ext: keyof typeof IMAGE_TYPES): Promise<string> {
  await mkdir(DIR, { recursive: true });
  const file = `${randomUUID()}.${ext}`;
  await writeFile(path.join(DIR, file), bytes);
  return `/api/portraits/${file}`;
}

export async function readPortrait(file: string): Promise<{ bytes: Buffer; type: string } | null> {
  const match = FILE_RE.exec(file);
  if (!match) return null;
  try {
    return { bytes: await readFile(path.join(DIR, file)), type: IMAGE_TYPES[match[1]] };
  } catch {
    return null;
  }
}
