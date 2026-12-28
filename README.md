# inperfect.pro

Personal site of Jarosław Krzemiński, forward deployed engineer. SvelteKit, Svelte 5, Tailwind CSS 4 and a hand-written canvas engine, prerendered and served by Vercel.

```sh
npm install
npm run dev      # local server
npm run check    # types
npm test         # content, layout and harness tests
npm run build    # what Vercel runs
```

## Changing the content

Every word and claim is in `src/lib/data/content.ts`. Entries with `placeholder: true` have not been confirmed yet. The flag isn't shown on the page. List them with:

```sh
grep -n "placeholder: true" src/lib/data/content.ts
```

To add a technology, add it to `techs` and give it an icon in `src/lib/data/icons.ts`. The hero, the technology list and the tests pick it up.

## Layout

There are no breakpoints. Tailwind's breakpoint scale is cleared in `src/app.css`, and layouts wrap when their content runs out of room. The hero measures its own space and arranges the shells to fit (`src/lib/fireworks/layout.ts`).

With reduced motion turned on, the hero draws still frames and nothing launches.
