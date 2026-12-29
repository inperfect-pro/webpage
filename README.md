# inperfect.pro

Personal site of Jarosław Krzemiński, principal engineer. SvelteKit, Svelte 5, Tailwind CSS 4, three.js and hand-written canvas scenes, prerendered and served by Vercel.

| Page | What it is |
| --- | --- |
| `/` | The entrance: a row of ten doors that can be swept sideways |
| `/medieval` | A paladin who fights Bad Quality, a map with wagons of data, and a wizard's tower |
| `/cyberpunk` | A flight through a neon city (three.js, loaded only on this page) |
| `/modern` | Fireworks (`src/lib/fireworks`) |
| `/space` | Mission control, with a launch |
| `/arcade` | A side-scroller that can be played |
| `/terminal` | One long terminal session with a scripted agent (`terminal-agent.ts`, no model is called) |
| `/noir` | A detective's office and red string |
| `/steampunk` | An engine room with a working gear train |
| `/deepsea` | One continuous dive, driven by scroll |
| `/ink` | An ink painting that paints itself |

```sh
npm install
npm run dev      # local server
npm run check    # types
npm test         # content, layout and harness tests
npm run build    # what Vercel runs
```

## Changing the content

The skills, example systems and track record are in `src/lib/data/content.ts`, and every flavour reads them from there. How a flavour tells the example systems and the harness run is in `src/lib/voices/<id>.ts`. Its own headings and intro are in its page under `src/routes` and in `src/lib/components/<id>`.

To add a technology, add it to `techs` and give it an icon in `src/lib/data/icons.ts`. Every flavour and the tests pick it up.

## The door without a sign

The dark vortex at the end of the row leads to `/void`, a roast. It isn't in `flavours`, so it has no name on the entrance, and search engines are asked not to index it. Its jokes are in `src/lib/themes/void.ts` and `src/routes/void/+page.svelte`. The jobs in it follow `record`, and a test checks that none is missing.

## Adding a flavour

1. Add it to `flavours` in `content.ts`, and its light to `inside` in `src/routes/+page.svelte`.
2. Write its voice in `src/lib/voices/<id>.ts`.
3. Draw its door in `src/lib/components/doors/<id>.svelte` and list it in `Door.svelte`.
4. Build its page in `src/routes/<id>`. `Desk` runs the example systems, `Trial` runs the harness, and `MapStage` is a base for drawing data on the move.

## Layout

There are no breakpoints. Tailwind's breakpoint scale is cleared in `src/app.css`, and layouts wrap when their content runs out of room. The hero measures its own space and arranges the shells to fit (`src/lib/fireworks/layout.ts`).

With reduced motion turned on, the scenes draw still frames, and doors open without the walk through them.
