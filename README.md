# Character Forge

AI-assisted character creation for D&D 5e and Pathfinder 2e (Next.js web app).

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Layout

- `src/data/rulesets/` – one file per game system (5e SRD 5.2, PF2e Player Core). Add a system by adding a file and registering it in `index.ts`.
- `src/lib/types.ts` – the shared character model.
- `src/lib/character.ts` – helpers (modifiers, hit points, names).
- `src/lib/storage.ts` – saves characters in the browser (localStorage).
- `src/components/CharacterEditor.tsx` – the character sheet editor.

## Plan

1. Web app and ruleset-aware character model (done)
2. Race/class picker: prompt or AI quiz
3. Origin story and player/DM dossier
4. Character portrait
