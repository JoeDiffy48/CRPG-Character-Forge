# Character Forge

AI-assisted character creation for D&D 5e and Pathfinder 2e (Next.js web app).

## Run it

```bash
npm install
cp .env.example .env.local   # then paste your Anthropic API key into .env.local
npm run dev
```

The AI features use Claude (`claude-opus-5-5`) through the Anthropic API. Get a key at https://console.anthropic.com/settings/keys. Portraits use OpenAI's image API (`gpt-image-2.6-flare` by default; set `OPENAI_IMAGE_MODEL` to change it), so add `OPENAI_API_KEY` too. Without it you can still upload your own portrait. Portraits are stored in your browser (IndexedDB), so the server keeps nothing.

Everything except the AI buttons works without keys, and the app shows a setup banner listing any missing key.

## Put it online (Vercel)

1. Sign in at https://vercel.com with your GitHub account (the free Hobby plan is enough).
2. Click **Add New → Project**, pick this repository, and click **Import**.
3. Under **Environment Variables**, add `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, and `SITE_PASSWORD`.
4. Click **Deploy**. Every push to `main` redeploys automatically.

`SITE_PASSWORD` makes the browser ask for a password (any username) before showing the site, so strangers can't run up your API bills. Also set a monthly spend limit in the Anthropic and OpenAI consoles.

## Backups

Characters are saved in your browser. Use **Export backup** on the home page to download them (portraits included) as one JSON file, and **Import backup** to load them back or move them to another computer.

Then open http://localhost:3000.

## Layout

- `src/data/rulesets/` – one file per game system (5e SRD 5.2, PF2e Player Core). Add a system by adding a file and registering it in `index.ts`.
- `src/lib/types.ts` – the shared character model.
- `src/lib/character.ts` – helpers (modifiers, hit points, names).
- `src/lib/storage.ts` – saves characters in the browser (localStorage).
- `src/components/CharacterEditor.tsx` – the character sheet editor.
- `src/components/BuildAssistant.tsx` – "Build with AI": describe an idea or take a quiz.
- `src/app/api/suggest`, `src/app/api/quiz` – server routes that call Claude (the key never reaches the browser).
- `src/components/OriginPanel.tsx`, `src/components/DossierView.tsx` – origin story writer and the printable player/DM dossier (`/character/[id]/dossier`).
- `src/app/api/origin` – server route that writes the story and dossier.
- `src/components/PortraitPanel.tsx`, `src/app/api/portrait`, `src/app/api/portraits` – portrait generation (Claude writes the prompt, OpenAI paints it), upload, and serving.
- `src/lib/ai.ts`, `src/lib/builder.ts` – Claude client, prompts, and output schemas.

## Plan

1. Web app and ruleset-aware character model (done)
2. Race/class picker: prompt or AI quiz (done)
3. Origin story and player/DM dossier (done)
4. Character portrait (done)
