# Rep

Your gym as a game. Rep is a PWA that takes you through your routine set by set, tells you when to add weight, and rewards showing up with XP, levels, missions and medals.

**Demo:** https://rep-coach-eight.vercel.app
**Case study:** https://www.behance.net/gallery/260083259

The interface is in English, or in Spanish if your browser is. You can switch it on the first screen and in Profile, and your choice is remembered.

## What it does
- Sessions with a short warm-up, optional stretching kept apart, a rest timer, and a hold timer that counts both sides on "per side" exercises.
- A Body tab: tap a muscle on a 3D body (Three.js) to see its exercises and the gear they need, build a weekly plan, and get a daily calorie and macro target (Mifflin-St Jeor).
- Real alternatives for every exercise, "Machine taken: do it at the end", and a body map to switch muscle.
- Weights in kg or lb that you can type in. An edited set is copied to the ones after it.
- Picks up the session where you left it if you close the app.
- Controls your Spotify (Web API with PKCE, no server).
- Coach Rep, an assistant that answers from your own routine and data with written rules, not a paid AI.
- 3D medals and a profile avatar that plays a sport.

## Stack
Vite, React 19, TypeScript, Tailwind CSS v4, Motion and Three.js. Deployed on Vercel.

The routine and the saved data stay in Spanish. A small JSX runtime (`src/jsx`) translates the text as it is drawn, using the dictionary in `src/i18n.ts`, so changing the language never touches your history.

## Run it locally
```bash
npm install
npm run dev
```

## Credits
3D illustrations: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT license). Exercise images: [free-exercise-db](https://github.com/yuhonas/free-exercise-db).

Design and front end by Juan José Holguín, Cali
