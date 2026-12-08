# Make Security Simple

Visual security lessons for people who build with AI. Each lesson is an animated story with a chat guide that moves the diagram as it answers.

- `src/app/page.tsx`: landing page and lesson list (`src/lib/lessons.ts`)
- `src/app/lessons/the-key-that-never-expires`: lesson 1, long-lived vs short-lived cloud credentials
- `src/lib/scenes.ts`: scene narration · `src/components/Canvas.tsx`: the animation
- `src/app/api/chat/route.ts`: chat guide (Claude via Vercel AI Gateway, authenticated with Vercel OIDC, so no API key is stored)

## Develop

```bash
npm install
vercel env pull   # fetches a short-lived VERCEL_OIDC_TOKEN for the chat (re-run after ~12h)
npm run dev
```

Deep-link to any scene with `?scene=<id>`.
