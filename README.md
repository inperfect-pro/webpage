# inperfect.pro

Personal site of Jarosław Krzemiński, forward deployed engineer. SvelteKit, Svelte 5, Tailwind CSS 4, three.js and hand-written canvas scenes, prerendered and served by Vercel.

| Page | What it is |
| --- | --- |
| `/` | The entrance: three doors, one for each flavour |
| `/medieval` | A knight who fights Bad Quality (`src/lib/themes/quest.ts`) |
| `/cyberpunk` | A flight through a neon city (`src/lib/themes/city.ts`, loaded only on this page) |
| `/modern` | Fireworks (`src/lib/fireworks`) |

```sh
npm install
npm run dev      # local server
npm run check    # types
npm test         # content, layout and harness tests
npm run build    # what Vercel runs
```

## Changing the content

The skills, example systems and track record are in `src/lib/data/content.ts`, and all three flavours read them from there. Each flavour's own headings and intro are in its page under `src/routes`. Entries with `placeholder: true` have not been confirmed yet. The flag isn't shown on the page. List them with:

```sh
grep -n "placeholder: true" src/lib/data/content.ts
```

To add a technology, add it to `techs` and give it an icon in `src/lib/data/icons.ts`. Every flavour and the tests pick it up.

## Layout

There are no breakpoints. Tailwind's breakpoint scale is cleared in `src/app.css`, and layouts wrap when their content runs out of room. The hero measures its own space and arranges the shells to fit (`src/lib/fireworks/layout.ts`).

With reduced motion turned on, the scenes draw still frames, and doors open without the walk through them.
