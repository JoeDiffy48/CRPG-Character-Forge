"use client";

import { useEffect, useState } from "react";

interface Status {
  anthropic: boolean;
  openai: boolean;
}

/** Shows setup steps when an API key is missing. Hidden once both are set. */
export default function SetupBanner() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: Status) => live && setStatus(s))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!status || (status.anthropic && status.openai)) return null;
  return (
    <div className="rounded-lg border border-sky-800 bg-sky-950/40 p-4 text-sm text-sky-100">
      <p className="font-semibold">Finish setup to turn on the AI features</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {!status.anthropic && (
          <li>
            Add <code>ANTHROPIC_API_KEY</code> for the build assistant, quiz, and origin
            stories. Get a key at{" "}
            <a className="underline" href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
              console.anthropic.com
            </a>
            .
          </li>
        )}
        {!status.openai && (
          <li>
            Add <code>OPENAI_API_KEY</code> for generated portraits (uploading your own works
            without it). Get a key at{" "}
            <a className="underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">
              platform.openai.com
            </a>
            .
          </li>
        )}
      </ul>
      <p className="mt-2 text-sky-300">
        On Vercel: Project → Settings → Environment Variables, then redeploy. Running locally: put them in{" "}
        <code>.env.local</code> and restart.
      </p>
    </div>
  );
}
