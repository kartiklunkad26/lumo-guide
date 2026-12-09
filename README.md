# Lumo Guide

## About me
I'm a product person having spent a large part of my 15 years in infrastructure and cybersecurity tech. Last few years, I've understood more and more about the various security problems and this is my aim to share it broadly. 

## Background

With the advent of AI, and the speed at which AI is getting good at writing code, the aspect that will remain the most critical will be security governance. Security governance will need to be critically in the hands of humans. 

That means building the AI security muscle is tablestakes for everyone. Security always tends to be this obtuse topic that is very hard for anyone to consume. My intent here is to make it easier to understand! 

## Vision
Lumo Guide is meant to make learning about practical AI security concepts simple. 

## Content
Right now the scope is focused on simple security lessons that are visually easy to understand. Each lesson is an animated story with a chat guide that moves the diagram as it answers.

- `src/app/page.tsx`: landing page and lesson list (`src/lib/lessons.ts`)
- `src/app/lessons/the-key-that-never-expires`: lesson 1, long-lived vs short-lived cloud credentials
- `src/lib/scenes.ts`: scene narration · `src/components/Canvas.tsx`: the animation
- `src/app/api/chat/route.ts`: chat guide (open-source `deepseek/deepseek-v4.1-flash` via Vercel AI Gateway, served by Baseten with Fireworks as backup; authenticated with Vercel OIDC, so no API key is stored)

## Develop

```bash
npm install
vercel env pull   # fetches a short-lived VERCEL_OIDC_TOKEN for the chat (re-run after ~12h)
npm run dev
```

Deep-link to any scene with `?scene=<id>`.

## License

Licensed under the [Apache License 2.0](LICENSE).
