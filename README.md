# Lumo Guide

## About me
I'm a product person having spent a large part of my 15 years in infrastructure and cybersecurity tech. Last few years, I've understood more and more about the various security problems and this is my aim to share it broadly. 

## Background

With the advent of AI, and the speed at which AI is getting good at writing code, the aspect that will remain the most critical will be security governance. Security governance will need to be critically in the hands of humans. 

That means building the AI security muscle is tablestakes for everyone. Security always tends to be this obtuse topic that is very hard for anyone to consume. My intent here is to make it easier to understand! 

## Vision
Lumo Guide is meant to make learning about practical AI security concepts simple. 

## Content
Right now the scope is focused on simple security lessons that are visually easy to understand. Each lesson is an animated story with a chat guide that explains whatever scene you're on in more depth.

- `src/app/page.tsx`: Core security primitives and intermediate deep dives, with saved progress for each lesson
- `src/lessons/journeys.ts`: Journey navigation and links between introductory lessons and their deep dives
- `src/app/skills/`: Public skill directory and the Inspect my app setup guide
- `skills/repo-readiness/`: Canonical skill instructions, references and report template
- `src/lessons/<lesson>/content.ts`: a lesson's scenes, key terms and chat context · `Canvas.tsx`: its animated diagram
- `src/lessons/index.ts` and `canvases.ts`: the lesson registry · `src/app/lessons/<lesson>/page.tsx`: one page per lesson
- `src/components/Story.tsx`: the lesson layout (Brief, diagram, chat) · `src/components/canvas/kit.tsx`: shared diagram pieces
- `src/lib/glossary.ts`: key-term definitions shared across lessons · `src/lib/progress.ts`: progress saved in the browser
- `content/curriculum.json`: storyboards for every planned lesson and the journeys they belong to
- `src/app/api/chat/route.ts`: chat guide (open-source `deepseek/deepseek-v4.1-flash` via Vercel AI Gateway, served by Baseten with Fireworks as backup; authenticated with Vercel OIDC, so no API key is stored)

## Develop

```bash
npm install
vercel env pull   # fetches a short-lived VERCEL_OIDC_TOKEN for the chat (re-run after ~12h)
npm run dev
```

Deep-link to any scene with `?scene=<id>`.

## Security skills

[Inspect my app](https://lumo.guide/skills/repo-readiness) helps builders inspect mobile apps, websites and AI agents in their coding assistant. Download the complete skill folder from the website or use the source in `skills/repo-readiness/`.

After editing a skill, run `python3 scripts/package-skills.py` and commit the updated source and `public/downloads/repo-readiness.zip` together. Packaging uses only Python's standard library and is a local release step; the site build serves the committed archive. See [skills/README.md](skills/README.md).

## License

Licensed under the [Apache License 2.0](LICENSE).
