"use client";

import { useEffect, useState } from "react";

// Portraits are kept in the browser's IndexedDB (it holds far more than localStorage),
// so the site needs no server storage. A character stores a reference like "idb:<key>".
const DB = "character-forge";
const STORE = "portraits";
const PREFIX = "idb:";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePortrait(blob: Blob): Promise<string> {
  const key = crypto.randomUUID();
  await run("readwrite", (s) => s.put(blob, key));
  return PREFIX + key;
}

export async function loadPortrait(ref: string): Promise<Blob | null> {
  if (ref.startsWith(PREFIX)) return (await run<Blob | undefined>("readonly", (s) => s.get(ref.slice(PREFIX.length)))) ?? null;
  if (!ref) return null;
  try {
    return await (await fetch(ref)).blob();
  } catch {
    return null;
  }
}

export async function deletePortrait(ref: string) {
  if (ref.startsWith(PREFIX)) await run("readwrite", (s) => s.delete(ref.slice(PREFIX.length)));
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

/** Turn a stored portrait reference into something an <img> can show. */
export function usePortraitSrc(ref: string | undefined): string | undefined {
  const [src, setSrc] = useState<{ ref: string; url: string } | null>(null);
  useEffect(() => {
    if (!ref?.startsWith(PREFIX)) return;
    let url: string | null = null;
    let live = true;
    loadPortrait(ref).then((blob) => {
      if (!blob || !live) return;
      url = URL.createObjectURL(blob);
      setSrc({ ref, url });
    });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ref]);
  if (!ref) return undefined;
  if (!ref.startsWith(PREFIX)) return ref;
  return src?.ref === ref ? src.url : undefined;
}
